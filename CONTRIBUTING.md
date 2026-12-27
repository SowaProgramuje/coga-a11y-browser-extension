# Contributing to COGA

For a bug report, include your Chrome version, operating system, steps to reproduce and what you expected. A small public example is helpful. Remove identifying information from screenshots. You don’t need to share a diagnosis to suggest a change.

## Run the demo

Load the repository root [as an unpacked extension](README.md#install-in-chrome). From that same folder, run the following command with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the example schedule](http://127.0.0.1:8000/demo.html). Turn on **Highlight numbers**, select **Next session** and check that both the time and room update. Stop the server with Ctrl+C.

## Make a change

- The popup in `popup/` requests the active site's origin from `content.js` and stores preferences locally.
- `content.js` listens for changes, toggles CSS classes and tracks numeric text ranges. `styles.css` provides page styling and cursor artwork.
- Keep runtime code local. Explain any new permissions in the pull request. Add a regression test for behavior changes.
- Reload the extension and refresh the website after editing content scripts or the manifest.

## Test and package

Use Node.js 24 and npm. Packaging also requires the `zip` command. Run from the repository root.

```sh
npm ci
npx playwright install chromium --no-shell
npm run check
npm test
npm run package
```

The tests load COGA into a temporary Chrome for Testing profile. They open the popup document in a separate tab with an active fixture website. Coverage includes origin isolation, live updates, keyboard controls, reset, restricted pages, long hostnames, dark mode and forced colors. Axe checks both themes and the unavailable state. Regression tests also inspect Chrome’s accessibility tree for switch names, checked states and polite status announcements, and exercise a 320 CSS pixel viewport with doubled root text size.

CI tests the extracted archive. The generated `coga-<version>.zip` contains the extension files and the ISC license. Keep the version in the manifest and package metadata in sync. Check the README download link before merging or releasing from another branch.

For a manual pass, open the real toolbar popup and try the demo at 200% page zoom, keyboard-only navigation, a screen reader and a second website. Automated checks cannot assess reading comfort.

## Repeat the VoiceOver check on macOS

Use a test profile with the extension pinned. Note the initial VoiceOver setting so you can restore it. Avoid other speech or window sharing during the check.

1. Enable VoiceOver in System Settings → Accessibility → VoiceOver. Open a regular site and select COGA from the Chrome toolbar.
2. Check that focus starts on Reading preferences. Confirm the site is available as context. The autosave hint should stay readable without interrupting the opening announcement.
3. Tab to each switch. Listen for its name, role and state. Use Space to toggle it, then check it again with VoiceOver. Try Control + Option + Right Arrow and Control + Option + Space as well.
4. Activate Apply all after enabling just one switch. Verify that focus stays on the button, all switches are on and the status confirms all five settings were enabled.
5. Activate Reset. Check for confirmation that settings are off and preferences were cleared. Reopen the popup and verify all switches remain off.
6. Press Escape, verify return to Chrome and restore the initial VoiceOver setting.

Record what you actually hear separately from the states exposed in the accessibility tree. Include browser and macOS versions when reporting discrepancies.
