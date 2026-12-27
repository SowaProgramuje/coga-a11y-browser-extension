import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
const { version, icons } = JSON.parse(readFileSync("manifest.json"));
const file = "coga-" + version + ".zip";
rmSync(file, { force: true });
execFileSync(
  "zip",
  [
    "-X",
    file,
    "manifest.json",
    "content.js",
    "styles.css",
    "popup/popup.html",
    "popup/popup.js",
    "popup/popup.css",
    ...Object.values(icons),
    "LICENSE",
  ],
  { stdio: "inherit" },
);
