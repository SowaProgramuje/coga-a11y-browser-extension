const field = document.querySelector("fieldset");
const statusLine = document.querySelector("[role=status]");
const hint = document.getElementById("hint");
const host = document.querySelector("#host");
const inputs = [...field.querySelectorAll("input")];
function render(values = {}) {
  for (const input of inputs) input.checked = values[input.id] === true;
}
async function setup() {
  let site;
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    site = await chrome.tabs.sendMessage(tab.id, "coga-site", { frameId: 0 });
  } catch {
    host.textContent = "Unavailable on this page";
    field.hidden = true;
    document.querySelector("#help").hidden = false;
    statusLine.textContent =
      "Open a regular website, refresh the tab and select COGA again. Chrome settings and the Web Store block extensions.";
    return;
  }
  const { key } = site;
  host.textContent = site.host;
  if (site.host.length > 32) document.body.classList.add("long-host");
  const storage = chrome.storage.local;
  try {
    render((await storage.get(key))[key]);
    field.disabled = false;
  } catch {
    statusLine.textContent =
      "Could not load preferences. Reopen COGA to try again.";
    return;
  }
  // Keep the passive hint out of the live region on open.
  hint.hidden = false;
  if (document.activeElement === document.body)
    document.querySelector("h1").focus();
  storage.onChanged.addListener((delta) => {
    if (delta[key]) render(delta[key].newValue);
  });
  async function save(action) {
    const values = Object.fromEntries(
      inputs.map((input) => [input.id, input.checked]),
    );
    try {
      if (Object.values(values).some(Boolean))
        await storage.set({ [key]: values });
      else await storage.remove(key);
      hint.hidden = true;
      if (action === "all")
        statusLine.textContent = "All six settings enabled for this site.";
      else if (action === "reset")
        statusLine.textContent = "All settings off. Site preferences cleared.";
      else
        statusLine.textContent = Object.values(values).some(Boolean)
          ? "Saved for this site on this device."
          : "Site preferences cleared.";
    } catch {
      hint.hidden = true;
      field.disabled = true;
      statusLine.textContent = "Could not save. Reopen COGA to try again.";
    }
  }
  field.addEventListener("change", () => save());
  for (const id of ["all", "reset"])
    document.getElementById(id).onclick = () => {
      for (const input of inputs) input.checked = id === "all";
      save(id);
    };
}
setup();
