# COGA · Reading preferences for Chrome

Make numbers stand out on a busy page, put underlines back on links or switch to Arial. Choose what helps on each site. COGA remembers those choices on your device.

**[Download COGA for desktop Chrome (.zip)](https://github.com/SowaProgramuje/coga-a11y-browser-extension/archive/1b08a15e867a4c46f67bba7cf1231ff85cba9853.zip)** · [Install](#install-in-chrome) · [Privacy](#privacy-and-site-access) · [Contribute](CONTRIBUTING.md) · [ISC license](LICENSE)

<img src="docs/popup.png" width="320" alt="COGA on calendar.example. Underline links and Highlight numbers are on. The other three switches are off."> <img src="docs/popup-dark.png" width="320" alt="The same settings in dark mode.">

## Install in Chrome

This is an unpacked Chrome extension. You only need desktop Chrome and the ZIP above. No terminal, account, build or source edits are required.

1. **Extract the ZIP.** Move the extracted folder somewhere permanent, such as Documents. You can rename it to `COGA`.
2. **Open the extensions page.** Paste `chrome://extensions` into Chrome’s address bar and turn on **Developer mode**.
3. **Choose Load unpacked.** Select the folder that contains `manifest.json`. Chrome should now list **COGA – Reading preferences**.
4. **Try it on a website.** Refresh a tab with a regular web page. Open the puzzle-piece menu in the toolbar and select **COGA**. Pin it if you want to keep it handy.

**Quick check** — Open [Example Domain](https://example.com/), enable **Larger main headings** and watch the title grow. Reload the page to check that the choice sticks. Choose **Reset** to clear it.

<details>
<summary>Installation help, updates and removal</summary>

| What happened? | What to do |
| --- | --- |
| Chrome can’t find the manifest | Open the extracted folder. If it contains a second folder, select the one with `manifest.json` directly inside. |
| The popup says the page is unavailable | Switch away from Chrome settings or the Web Store. Refresh an ordinary website and check COGA’s site access in Chrome’s Extensions menu. |
| Developer mode is missing | A managed browser may restrict unpacked extensions. Check with the administrator. |
| You want to update | Replace the files in the original installation folder, then click **Reload** on COGA’s card at `chrome://extensions`. Refresh open tabs. Version 1.0 users need to choose their preferences again. |
| You want to uninstall | Select **Remove** on COGA’s card, refresh open tabs and delete the folder if you no longer need it. |

</details>

## Five independent settings

All five start off. Use **Apply all** to enable them together or **Reset** to remove the current site’s saved settings. The popup follows your system’s light or dark theme.

| Switch | What changes |
| --- | --- |
| Larger main headings | Scales the main heading to 125%, including level-one ARIA headings. |
| Underline links | Adds an underline to links with a destination. |
| Use Arial | Requests Arial for common reading elements, with a sans-serif fallback. |
| Larger pointer | Replaces the standard arrow and hand with larger cursors. |
| Highlight numbers | Marks numbers, dates and times as the page changes. Skips code blocks and common editing fields. |

Use **Tab** or **Shift + Tab** to move between controls, **Space** to toggle a switch and **Enter** to activate a button.

### Try it on a changing schedule

In the [sample schedule](docs/demo.html), select **Next session**. The highlights follow the new time and room without changing the text. [Run the demo locally](CONTRIBUTING.md#run-the-demo).

![A sample session with 11:15 and room 8 highlighted in yellow.](docs/schedule.png)

## Why highlight numbers?

Olga Stefaniuk built COGA for her 2023 cognitive science thesis at the University of Silesia in Katowice. The four tools she reviewed offered no dedicated support for dyscalculia. That gap prompted a small experiment. Would highlighting numbers help readers locate a price, time or room number?

COGA lets readers try that idea on their own terms. Browser tests check whether the highlights work. Whether they make a task easier for people with dyscalculia remains an open research question.

## Privacy and site access

COGA needs access to ordinary HTTP and HTTPS pages to apply your settings and follow changes on the page. You can restrict that access in Chrome. The only named API permission is `storage`.

- With a preference enabled, COGA saves the site’s origin (scheme, hostname and port) and five switches in local extension storage. Other tabs on the same origin pick up changes.
- Page text is processed locally for highlighting. COGA sends no network requests and stores no page text. Websites may observe styling changes.
- Reset or turn off all switches to delete that site’s record. Removing the extension clears all records.

Chrome internal pages, the Web Store, local files, embedded frames and shadow trees are outside the supported scope. Site styling can interfere with fonts or cursors. Enlarged headings may wrap.

## Contributing and license

[Report an issue](https://github.com/SowaProgramuje/coga-a11y-browser-extension/issues) or see the [contributor guide](CONTRIBUTING.md) for the demo, tests and packaging instructions.

Copyright © 2023–2026 Olga Stefaniuk. The [ISC license](LICENSE) permits use, modification and distribution, including commercial use. Keep the copyright and permission notices in all copies. The software is provided without warranty.
