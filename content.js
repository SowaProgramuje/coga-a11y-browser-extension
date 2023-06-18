console.log('test123')

chrome.runtime.onMessage.addListener(settingsChanged);

function settingsChanged(message, sender, sendResponse) {
    console.log(message);
}