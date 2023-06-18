function setup() {
    addEventListener("DOMContentLoaded", (event) => {
        const settings = {
            enlargeHeaders: false,
        }
        const enlargeHeaders = document.getElementById('enlarge-headers');

        function changeHandler(e) {
            // fix this to be dynamic
            const params = {
                active: true,
                currentWindow: true
            }

            chrome.tabs.query(params, gotTab);

            function gotTab(tabs) {
                console.log(tabs)
                settings.enlargeHeaders = e.srcElement.checked;
                console.log(settings)
                chrome.tabs.sendMessage(tabs[0].id, settings)
            }

        }

        enlargeHeaders.addEventListener('change', changeHandler);
    });
}

setup();