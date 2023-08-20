// COGA Extension - Cognitive Accessibility Browser Extension

console.log('COGA extension; content script active');

const cogaCookieName = 'CogaExtenstionSettings';

const defaultSettings = {
    enlargeHeadlines: false,
    underlineLinks: false,
    dylexiaFontFamily: false,
    bigCursor: false,
    enlargeNumbers: false,
    applyAll: false,
    resetAll: false
}

class CogaExtenstion {
    constructor(settings) {
        this.extensionSettings = {
            enlargeHeadlines: settings.enlargeHeadlines,
            underlineLinks: settings.underlineLinks,
            dylexiaFontFamily: settings.dylexiaFontFamily,
            bigCursor: settings.bigCursor,
            enlargeNumbers: settings.enlargeNumbers,
            applyAll: settings.applyAll,
            resetAll: settings.resetAll,
        }

        this.userSettingsHandler();
        this.executeAll();
    }

    userSettingsHandler() {
        const userSettings = this.getCogaSettingsFromLocalStorage();
        if (userSettings) {
            Object.keys(this.extensionSettings).forEach((key) => {
                this.extensionSettings[key] = userSettings[key];
            });
        } else {
            this.setCogaSettingsInLocalStorage(this.extensionSettings);
        }
    }

    headlinesSizeHandler(value) {
        this.extensionSettings.enlargeHeadlines = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        const h1 = this.getElementsByTag('h1');
        h1.forEach(el => {
            if (value) {
                el.classList.add('coga_enlargeH1');
                if (el.children.length) {
                    el.childNodes.forEach(child =>
                        child.classList.add('coga_enlargeH1')
                    )
                }
            } else {
                el.classList.remove('coga_enlargeH1');
                if (el.children.length) {
                    el.childNodes.forEach(child => 
                        child.classList.remove('coga_enlargeH1')
                    )
                }
            }
        })
    }

    underlineLinksHandler(value) {
        this.extensionSettings.underlineLinks = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        const links = this.getElementsByTag('a');
        links.forEach(el => {
            if (value) {
                el.classList.add('coga_underline');
            } else {
                el.classList.remove('coga_underline');
            }
        })
    }

    dylexiaFontFamilyHandler(value) {
        this.extensionSettings.dylexiaFontFamily = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        if (value) {
            document.body.classList.add('coga_open-dyslexic');
        } else {
            document.body.classList.remove('coga_open-dyslexic');
        }
    }

    cursorSizeHandler(value) {
        this.extensionSettings.bigCursor = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        if (value) {
            document.body.classList.add('coga_custom-cursor');
        } else {
            document.body.classList.remove('coga_custom-cursor');
        }

        const links = this.getElementsByTag('a');
        const buttons = this.getElementsByTag('button');
        const labels = this.getElementsByTag('label');
        const elements = [...links, ...labels, ...buttons]
        elements.forEach(el => {
            if (value) {
                el.classList.add('coga-custom-grab-cursor');
            } else {
                el.classList.remove('coga-custom-grab-cursor');
            }
        })
    }

    numbersSizeHandler(value) {
        this.extensionSettings.enlargeNumbers = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        if (value) {
            const spans = this.getElementsByTag('span');
            const labels = this.getElementsByTag('label');
            const divs = this.getElementsByTag('div');
            const paragrafs = this.getElementsByTag('p');
            const h1 = this.getElementsByTag('h1');
            const elements = [...divs, ...labels, ...spans, ...paragrafs, ...h1];
            elements.forEach(el => {
                if (el.childElementCount === 0) {
                    let textWitnBoldNumbers = el.innerText.replace(/\d+/g, this.addBoldElement);
                    el.innerHTML = textWitnBoldNumbers;
                }
            })
        } else {
            console.log('numbersideHandler')
        }
    }

    addBoldElement(match) {
        return `<b style="color: blue">${match}</b>`;
    }

    applyAllHandler() {
        this.headlinesSizeHandler(true);
        this.underlineLinksHandler(true);
        this.dylexiaFontFamilyHandler(true);
        this.numbersSizeHandler(true);
        this.cursorSizeHandler(true);
    }

    resetAllHandler() {
        this.headlinesSizeHandler(false);
        this.underlineLinksHandler(false);
        this.dylexiaFontFamilyHandler(false);
        this.numbersSizeHandler(false);
        this.cursorSizeHandler(false);
    }

    executeAll() {
        this.headlinesSizeHandler(this.extensionSettings.enlargeHeadlines);
        this.underlineLinksHandler(this.extensionSettings.underlineLinks);
        this.dylexiaFontFamilyHandler(this.extensionSettings.dylexiaFontFamily);
        this.numbersSizeHandler(this.extensionSettings.enlargeNumbers);
        this.cursorSizeHandler(this.extensionSettings.bigCursor);
    }

    getElementsByTag(tag) {
        let elements = [].slice.call(document.body.getElementsByTagName(tag));
        return elements;
    }

    getCogaSettingsFromLocalStorage() {
        const cookieSettings = localStorage.getItem(cogaCookieName);
        return JSON.parse(cookieSettings);
    }

    setCogaSettingsInLocalStorage(updatedSettings) {
        localStorage.setItem(cogaCookieName, JSON.stringify(updatedSettings));
        return updatedSettings;
    }
}
  
const cogaExtenstion = new CogaExtenstion(defaultSettings);

chrome.runtime.onMessage.addListener(settingsChanged);

function settingsChanged(popupSettings) {
    // cogaExtenstion.applyAllHandler(popupSettings.applyAll);
    // cogaExtenstion.resetAllHandler(popupSettings.resetAll);
    cogaExtenstion.headlinesSizeHandler(popupSettings.enlargeHeadlines);
    cogaExtenstion.underlineLinksHandler(popupSettings.underlineLinks);
    cogaExtenstion.dylexiaFontFamilyHandler(popupSettings.dylexiaFontFamily);
    cogaExtenstion.numbersSizeHandler(popupSettings.enlargeNumbers);
    cogaExtenstion.cursorSizeHandler(popupSettings.bigCursor);
}
