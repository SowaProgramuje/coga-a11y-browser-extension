const { test, expect, chromium } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const path = require("node:path");
const dir = path.resolve(process.env.COGA_DIR || ".");
let context, site, panel, url;
test.beforeAll(async () => {
  context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    args: ["--disable-extensions-except=" + dir, "--load-extension=" + dir],
  });
  panel = context.pages()[0];
  await panel.goto("chrome://extensions/");
  const item = panel.locator("extensions-item").filter({ hasText: "COGA" });
  const id = await item.getAttribute("id", { timeout: 5000 });
  url = "chrome-extension://" + id + "/popup/popup.html";
  await context.route("https://*.example/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><title>Schedule</title><style>body{font-family:Georgia}a{text-decoration:none}</style><h1>Meet <em>us</em></h1><a href="/visit">Visit</a><p>Room 42 at 12:30 &lt;img&gt;</p><code>99</code><div contenteditable>23</div><textarea>12</textarea></html>`,
    }),
  );
  site = await context.newPage();
});
test.afterAll(async () => context?.close());
async function open(host = "calendar.example") {
  await site.bringToFront();
  await site.goto("https://" + host + "/");
  await panel.goto(url);
  await expect(panel.locator("#host")).toHaveText(host);
  await expect(panel.locator("#links")).toBeEnabled();
}
const ranges = () =>
  site.evaluate(() =>
    Array.from(CSS.highlights.get("coga-reading-numbers") || [], (r) =>
      r.startContainer.data.slice(r.startOffset, r.endOffset),
    ),
  );
test.beforeEach(async () => {
  await open();
  await panel.evaluate(() => chrome.storage.local.clear());
  await expect(panel.locator("#links")).not.toBeChecked();
});
test("all controls, live updates and lossless reset", async () => {
  const original = await site.locator("body").innerHTML();
  await panel.locator("#all").click();
  await expect(site.locator("h1")).toHaveCSS("zoom", "1.25");
  await expect(site.locator("a")).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
  await expect(site.locator("p")).toHaveCSS("font-family", /Arial/);
  await expect(site.locator("p")).toHaveCSS("text-align", "justify");
  await expect(site.locator("a")).toHaveCSS("cursor", /svg.*pointer/);
  await expect.poll(ranges).toEqual(["42", "12:30"]);
  expect(await site.locator("body").innerHTML()).toBe(original);
  await site.evaluate(() => {
    document.querySelector("p").firstChild.data = "Gate ٤";
    document.body.append(" on 2026-03-01");
  });
  await expect.poll(ranges).toEqual(["٤", "2026-03-01"]);
  await panel.locator("#reset").click();
  await expect.poll(ranges).toEqual([]);
  await expect(site.locator("html")).not.toHaveClass(/coga-reading/);
  await expect(site.locator("p")).toHaveText("Gate ٤");
  expect(await panel.evaluate(() => chrome.storage.local.get())).toEqual({});
});
test("keyboard, persistence, same-site tabs and isolation", async () => {
  await panel.locator("#links").press("Space");
  await panel.locator("#numbers").check();
  await expect.poll(ranges).toHaveLength(2);
  await site.reload();
  await panel.reload();
  await expect(panel.locator("#numbers")).toBeChecked();
  await expect(site.locator("a")).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
  const other = await context.newPage();
  await other.goto(site.url());
  await expect
    .poll(() => other.locator("html").getAttribute("class"))
    .toContain("coga-reading-links");
  await open("other.example");
  await expect(panel.locator("input:checked")).toHaveCount(0);
  await open();
  await panel.locator("#reset").click();
  await expect(other.locator("html")).not.toHaveClass(/coga-reading/);
  await other.close();
});
test("popup accessibility", async () => {
  const report = await new AxeBuilder({ page: panel }).analyze();
  expect(report.violations).toEqual([]);
});
test("restricted page guidance", async () => {
  await site.goto("chrome://version/");
  await panel.reload();
  await expect(panel.getByRole("status")).toContainText(
    "Open a regular website",
  );
  await expect(panel.locator("fieldset")).toBeHidden();
  await panel.getByText("Still unavailable?").click();
  await expect(panel.getByText(/permission to run/)).toBeVisible();
  expect((await new AxeBuilder({ page: panel }).analyze()).violations).toEqual(
    [],
  );
});
test("each preference can be changed independently", async () => {
  for (const id of [
    "headings",
    "cursor",
    "font",
    "numbers",
    "links",
    "justify",
  ]) {
    const option = panel.locator("#" + id);
    await option.check();
    await expect
      .poll(() => panel.evaluate(() => chrome.storage.local.get()))
      .toMatchObject({ "site:https://calendar.example": { [id]: true } });
    await expect(panel.locator("input:checked")).toHaveCount(1);
    await option.uncheck();
    await expect
      .poll(() => panel.evaluate(() => chrome.storage.local.get()))
      .toEqual({});
  }
});
test("popup fits and the page keeps its own storage", async () => {
  await site.evaluate(() => localStorage.setItem("app", "private"));
  await panel.locator("#links").check();
  await panel.locator("#numbers").check();
  await expect.poll(ranges).toHaveLength(2);
  expect(await site.evaluate(() => ({ ...localStorage }))).toEqual({
    app: "private",
  });
  await panel.setViewportSize({ width: 360, height: 600 });
  expect(await panel.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  expect(
    await panel.locator("body").evaluate((el) => el.offsetHeight),
  ).toBeLessThan(600);
  if (process.env.PREVIEW) {
    await panel.mouse.move(1, 1);
    for (const mode of ["light", "dark"]) {
      await panel.emulateMedia({ colorScheme: mode });
      await panel.locator("body").screenshot({
        path: mode === "light" ? "docs/popup.png" : "docs/popup-dark.png",
      });
    }
    await panel.emulateMedia({ colorScheme: "light" });
  }
});
test("numbers follow moved, editable and removed text", async () => {
  await panel.locator("#numbers").check();
  await expect.poll(ranges).toHaveLength(2);
  await site.evaluate(
    () => (document.querySelector("p").contentEditable = "true"),
  );
  await expect.poll(ranges).toEqual([]);
  await site.evaluate(() =>
    document.querySelector("p").removeAttribute("contenteditable"),
  );
  await expect.poll(ranges).toHaveLength(2);
  await site.evaluate(() => document.querySelector("p").remove());
  await expect.poll(ranges).toEqual([]);
});
test("conference demo keeps new sessions highlighted", async () => {
  await site.route("https://calendar.example/demo", (route) =>
    route.fulfill({ path: "docs/demo.html" }),
  );
  await site.goto("https://calendar.example/demo");
  await panel.locator("#numbers").check();
  await expect.poll(ranges).toEqual(["10:30", "12"]);
  await site.getByRole("button", { name: "Next session" }).click();
  await expect.poll(ranges).toEqual(["11:15", "8"]);
  if (process.env.PREVIEW)
    await site.locator("section").screenshot({ path: "docs/schedule.png" });
});
for (const mode of ["dark", "forced-colors"]) {
  test("readable controls with " + mode, async () => {
    try {
      await panel.emulateMedia(
        mode === "dark" ? { colorScheme: "dark" } : { forcedColors: "active" },
      );
      const toggle = panel.getByRole("switch", { name: "Highlight numbers" });
      await toggle.focus();
      await panel.keyboard.press("Space");
      await expect(toggle).toBeChecked();
      await expect.poll(ranges).toHaveLength(2);
      await expect(toggle).toHaveCSS("outline-style", "solid");
      if (mode === "forced-colors")
        await expect(toggle).toHaveCSS("appearance", "auto");
      else
        expect(
          (await new AxeBuilder({ page: panel }).analyze()).violations,
        ).toEqual([]);
    } finally {
      await panel.emulateMedia({ colorScheme: "light", forcedColors: "none" });
    }
  });
}
test("long host names wrap within the popup", async () => {
  await open(
    "a-very-long-hostname-for-testing.portal.international.calendar.example",
  );
  expect(await panel.evaluate(() => document.body.scrollWidth)).toBe(360);
  expect(
    await panel.locator("body").evaluate((el) => el.offsetHeight),
  ).toBeLessThan(600);
});
test("keyboard order, accessible names and changes to switch states", async () => {
  const names = [
    "Larger main headings",
    "Underline links",
    "Use Arial",
    "Justify paragraphs",
    "Larger pointer",
    "Highlight numbers",
  ];
  const group = panel.getByRole("group", { name: "Settings for this site" });
  await expect(panel.getByRole("status")).toBeEmpty();
  const heading = panel.getByRole("heading", { name: "Reading preferences" });
  await expect(heading).toHaveAccessibleDescription("calendar.example");
  await expect(group).toHaveAccessibleDescription("calendar.example");
  expect(await panel.evaluate(() => document.activeElement.tagName)).toBe("H1");
  const switches = group.getByRole("switch");
  await expect(switches).toHaveCount(names.length);
  for (const [index, name] of names.entries()) {
    const control = switches.nth(index);
    await expect(control).toHaveAccessibleName(name);
    await expect(control).not.toBeChecked();
    await panel.keyboard.press("Tab");
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS("outline-style", "solid");
  }
  await panel.keyboard.press("Tab");
  await expect(group.getByRole("button", { name: "Apply all" })).toBeFocused();
  await panel.keyboard.press("Enter");
  await expect(group.getByRole("switch", { checked: true })).toHaveCount(6);
  await expect(panel.getByRole("status")).toContainText(
    "All six settings enabled",
  );
  {
    const cdp = await context.newCDPSession(panel);
    const { nodes } = await cdp.send("Accessibility.getFullAXTree");
    const exposed = nodes.filter(
      (n) => !n.ignored && n.role.value === "switch",
    );
    expect(exposed.map((n) => n.name.value)).toEqual(names);
    for (const n of exposed)
      expect(n.properties.find((p) => p.name === "checked")?.value.value).toBe(
        "true",
      );
    const status = nodes.find((n) => n.role.value === "status");
    expect(status.properties.find((p) => p.name === "live")?.value.value).toBe(
      "polite",
    );
    await cdp.detach();
  }
  await panel.keyboard.press("Tab");
  await expect(group.getByRole("button", { name: "Reset" })).toBeFocused();
  await panel.keyboard.press("Enter");
  await expect(group.getByRole("switch", { checked: false })).toHaveCount(6);
  await expect(panel.getByRole("status")).toContainText("cleared");
  await panel.keyboard.press("Shift+Tab");
  await expect(group.getByRole("button", { name: "Apply all" })).toBeFocused();
});
test("popup reflows at 320 CSS pixels with enlarged text", async () => {
  await panel.setViewportSize({ width: 320, height: 480 });
  await panel.evaluate(
    () => (document.documentElement.style.fontSize = "200%"),
  );
  const widths = await panel.evaluate(() => [
    document.documentElement.scrollWidth,
    getComputedStyle(document.querySelector("label")).fontSize,
  ]);
  expect(widths).toEqual([320, "32px"]);
  await panel.locator("#reset").focus();
  await expect(panel.locator("#reset")).toBeInViewport({ ratio: 1 });
});
test("justification is opt-in, follows new paragraphs and restores site alignment", async () => {
  const toggle = panel.getByRole("switch", { name: "Justify paragraphs" });
  await expect(toggle).not.toBeChecked();
  await site.evaluate(() => {
    document.querySelector("p").style.textAlign = "center";
    for (const tag of ["nav", "form", "pre", "button", "code", "div"]) {
      const parent = document.createElement(tag);
      if (tag === "div") parent.contentEditable = "true";
      parent.append(document.createElement("p"));
      parent.firstChild.textContent = "Original alignment";
      document.body.append(parent);
    }
  });
  const prose = site.locator("body > p").first();
  await expect(prose).toHaveCSS("text-align", "center");
  await toggle.press("Space");
  await expect(prose).toHaveCSS("text-align", "justify");
  await expect(prose).toHaveCSS("text-align-last", "auto");
  for (const e of await site
    .locator("h1,nav p,form p,pre p,button p,code p,div p")
    .all())
    await expect(e).not.toHaveCSS("text-align", "justify");
  await site.evaluate(() =>
    document.body.insertAdjacentHTML(
      "beforeend",
      '<p dir="rtl">مرحبا بالعالم</p>',
    ),
  );
  await expect(site.locator("[dir=rtl]")).toHaveCSS("text-align", "justify");
  await expect(site.locator("[dir=rtl]")).toHaveCSS("direction", "rtl");
  await toggle.uncheck();
  await expect(prose).toHaveCSS("text-align", "center");
  await toggle.check();
  await site.reload();
  await expect(prose).toHaveCSS("text-align", "justify");
  await open("another.example");
  await expect(toggle).not.toBeChecked();
  await open();
  await expect(toggle).toBeChecked();
  await panel.locator("#reset").click();
  await expect(prose).not.toHaveCSS("text-align", "justify");
});
