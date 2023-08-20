function setup() {
    addEventListener("DOMContentLoaded", (event) => {
        console.log('COGA extension; popup script active');

        const enlargeHeadlinesCheckbox = document.getElementById('enlarge-headlines');
        const underlineLinksCheckbox = document.getElementById('underline-links');
        const dylexiaFontFamilyCheckbox = document.getElementById('dyslexia-support-font');
        const enlargeNumbersCheckbox = document.getElementById('enlarge-numbers');
        const bigCursorCheckbox = document.getElementById('big-cursor');
        const applyAllCheckbox = document.getElementById('apply-all');
        const restetButton = document.getElementById('reset');
        let settings = {};

        chrome.tabs.query({active: true, currentWindow: true}, callback);

        // Get data from active tab locale storage
        function callback(tabs) {
            currentTab = tabs[0]
            chrome.scripting.executeScript({
            target: { tabId: tabs[0].id},
                func: getLocalStorage,
            },
            (injectionResults) => {
                // coga cookie name is also hardcoded in content.js
                console.log(JSON.parse(JSON.parse(injectionResults[0].result).CogaExtenstionSettings));
                settings = JSON.parse(JSON.parse(injectionResults[0].result).CogaExtenstionSettings);
                
                // Apply the settings to the popup elements
                enlargeHeadlinesCheckbox.checked = settings.enlargeHeadlines;
                underlineLinksCheckbox.checked = settings.underlineLinks;
                dylexiaFontFamilyCheckbox.checked = settings.dylexiaFontFamily;
                enlargeNumbersCheckbox.checked = settings.enlargeNubers;
                bigCursorCheckbox.checked = settings.bigCursor;
            });
        }

        function getLocalStorage(){
            return  JSON.stringify(localStorage);
        }

        function enlargeHeadlinesHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.enlargeHeadlines = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
            }
        }

        function underlineLinksHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.underlineLinks = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
            }
        }

        function dylexiaFontFamilyHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.dylexiaFontFamily = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
            }
        }

        function enlargeNumbersHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.enlargeNumbers = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
            }
        }

        function bigCursorHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.bigCursor = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
            }
        }

        function applyAllHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.applyAll = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
                enlargeHeadlinesCheckbox.srcElement.checked = true;
                underlineLinksCheckbox.srcElement.checked = true;
                dylexiaFontFamilyCheckbox.srcElement.checked = true;
                enlargeNumbersCheckbox.srcElement.checked = true;
                bigCursorCheckbox.srcElement.checked = true;
            }
        }

        function resetHandler(e) {
            chrome.tabs.query({active: true, currentWindow: true}, passDataToBrowserActiveTab);

            function passDataToBrowserActiveTab(tabs) {
                settings.applyAll = e.srcElement.checked;
                chrome.tabs.sendMessage(tabs[0].id, settings);
                enlargeHeadlinesCheckbox.srcElement.checked = false;
                underlineLinksCheckbox.srcElement.checked = false;
                dylexiaFontFamilyCheckbox.srcElement.checked = false;
                enlargeNumbersCheckbox.srcElement.checked = false;
                bigCursorCheckbox.srcElement.checked = false;
            }
        }

        enlargeHeadlinesCheckbox.addEventListener('change', enlargeHeadlinesHandler);

        underlineLinksCheckbox.addEventListener('change', underlineLinksHandler);

        dylexiaFontFamilyCheckbox.addEventListener('change', dylexiaFontFamilyHandler);

        enlargeNumbersCheckbox.addEventListener('change', enlargeNumbersHandler);

        bigCursorCheckbox.addEventListener('change', bigCursorHandler);

        applyAllCheckbox.addEventListener('change', function() {
            if (this.checked) {
                applyAllHandler;
            } else {
                resetHandler;
            }
        });

        restetButton.addEventListener('click', resetHandler)
    });
}

setup();