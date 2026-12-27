const field = document.querySelector("fieldset");
const statusLine = document.querySelector("[role=status]");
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
  const storage = chrome.storage.local;
  try {
    render((await storage.get(key))[key]);
    field.disabled = false;
  } catch {
    statusLine.textContent =
      "Could not load preferences. Reopen COGA to try again.";
    return;
  }
  statusLine.textContent = "Changes save automatically on this device.";
  storage.onChanged.addListener((delta) => {
    if (delta[key]) render(delta[key].newValue);
  });
  async function save() {
    const values = Object.fromEntries(
      inputs.map((input) => [input.id, input.checked]),
    );
    try {
      if (Object.values(values).some(Boolean))
        await storage.set({ [key]: values });
      else await storage.remove(key);
      statusLine.textContent = Object.values(values).some(Boolean)
        ? "Saved for this site on this device."
        : "Site preferences cleared.";
    } catch {
      field.disabled = true;
      statusLine.textContent = "Could not save. Reopen COGA to try again.";
    }
  }
  field.addEventListener("change", save);
  for (const id of ["all", "reset"])
    document.getElementById(id).onclick = () => {
      for (const input of inputs) input.checked = id === "all";
      save();
    };
}
setup();
