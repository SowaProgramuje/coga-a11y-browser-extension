# COGA · Reading preferences for Chrome

Make the session time stand out on a conference schedule, underline links in a guide or change the typeface on a news site. COGA remembers each site's settings on this device. Everything starts off.

<img src="docs/popup.png" width="332" alt="COGA popup with Underline links and Highlight numbers enabled for calendar.example">

## Install

1. Download the source ZIP from **Code → Download ZIP** and extract it, or clone this repository. Keep the folder in a stable location.
2. In Chrome, open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Refresh any tabs that were already open. Open COGA from the Extensions menu on an ordinary website. Pin it for quicker access.

No build or extension ID edits are needed. Use a current desktop Chrome browser. Version 1.1 uses new storage, so select your preferences again if upgrading from 1.0.

## Try it

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root and visit [the example schedule](http://127.0.0.1:8000/demo.html). Enable **Highlight numbers** and select **Next session**. The new time and room should light up immediately.

![Demo showing 11:15 and room 8 highlighted after changing sessions](docs/schedule.png)
| Control | Effect |
| --- | --- |
| Larger main headings | Scales H1 and level-one ARIA headings to 125%. |
| Underline links | Adds an underline to anchors with a destination. |
| Use Arial | Requests Arial for common reading elements, with a sans-serif fallback. |
| Larger pointer | Uses high-contrast arrow and hand cursors. |
| Highlight numbers | Marks digits, including times and decimals, without replacing page text. Skips code blocks and common editing fields. |

Use Tab and Shift+Tab to move, Space to toggle and Enter to activate a button. **Apply all** enables the five options. **Reset** clears them for the current site, including other open tabs on the same origin.

## Why these five?

Olga Stefaniuk built the first version for her 2023 cognitive science thesis at the University of Silesia in Katowice. The five preferences explore ways to make navigation, headings and numeric information easier to locate. Readers choose what works for them. The underlying [eye-tracking research](https://doi.org/10.1080/0144929X.2018.1551933) did not evaluate COGA. The extension cannot repair missing semantics or establish accessibility compliance.

## Privacy and limitations

Chrome requests access to HTTP and HTTPS pages so the content script can apply saved choices and respond to changing content. You can limit site access in Chrome. The only named API permission is storage. COGA stores the origin (scheme, hostname and port) and five switches locally when you enable an option. Reset or uncheck all options to delete that record. Removing the extension clears all records. No analytics, remote code, network requests or page text storage. Sites may observe styling changes.

Chrome internal pages, the Web Store, local files, embedded frames and shadow trees are outside the supported scope. Site styles and browser policies can interfere with cursors or typography. Enlarging headings can cause wrapping. Try one setting at a time. If controls are unavailable, check site access and refresh the page.

## Develop and contribute

Use Node.js 24, npm and the zip utility. Run these commands from the repository root.

```sh
npm ci
npx playwright install chromium --no-shell
npm run check
npm test
npm run package
```

The test suite loads the real extension in a temporary Chrome for Testing profile. It opens the popup document in a separate tab with a fixture site active. It checks per-origin storage, keyboard input, live changes, reset, restricted pages and axe accessibility rules. CI runs against the extracted release archive. The ZIP contains only runtime files and the license.

For a manual pass, open the toolbar popup on the demo, test at 200% page zoom, try keyboard-only navigation and a screen reader, and check a second site. Automated checks cannot assess reading comfort.

Issues and pull requests are welcome. Include browser and OS versions, a minimal public example, expected behavior and steps to reproduce. Remove personal data from screenshots. For behavior changes, add a regression test and run the checks above. Keep runtime code local and explain any new permissions.

[ISC license](LICENSE)
