// COGA Extension - Cognitive Accessibility Browser Extension

// FOCUS on input fields

console.log('COGA extension; content script active');

const cogaCookieName = 'CogaExtenstionSettings';

const defaultSettings = {
    enlargeHeadlines: false,
    underlineLinks: true,
    letterSpacing: false,
    textSize: false,
    dylexiaFontFamily: false,
    easyReading: false,
    disableAnimations: false,
    bigCursor: false,
    enlargeNumbers: false,
    miniumFontSize: false,
    applyAll: false,
    resetAll: false
}

class CogaExtenstion {
    constructor(settings) {
        this.extensionSettings = {
            enlargeNumbers: settings.enlargeHeadlines,
            enlargeHeadlines: settings.enlargeHeadlines,
            underlineLinks: settings.underlineLinks,
            letterSpacing: settings.letterSpacing,
            textSize: settings.textSize,
            dylexiaFontFamily: settings.dylexiaFontFamily,
            easyReading: settings.easyReading,
            disableAnimations: settings.disableAnimations,
            bigCursor: settings.bigCursor,
            enlargeNumbers: settings.enlargeNumbers,
            applyAll: settings.applyAll,
            resetAll: settings.resetAll,
            setMinimumFontSize: settings.miniumFontSize,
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
        // TODO also for h2, h3, h4, h5, h6
        this.extensionSettings.enlargeHeadlines = value;
        this.setCogaSettingsInLocalStorage(this.extensionSettings);
        const headlines = this.getElementsByTag('h1');
        headlines.forEach(el => {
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

    letterSpacingHandler() {
        console.log('adjust spacing');
    }

    textSizeHandler() {
        console.log('adjust text');
    }

    easyReadingHandler() {
        console.log('easyReading');
    }

    animationsHandler() {
        console.log('animations')
    }

    cursorSizeHandler() {
        console.log('cursor')
    }

    numbersSizeHandler() {
        console.log('enlargeNum')
    }

    minimumFontSizeHandler() {
        console.log('min font')
    }

    applyAllHandler() {
        console.log('apply all')
        this.applyAll()
        // todo 
    }

    executeAll() {
        this.headlinesSizeHandler(this.extensionSettings.enlargeHeadlines);
        this.underlineLinksHandler(this.extensionSettings.underlineLinks);
        this.dylexiaFontFamilyHandler(this.extensionSettings.dylexiaFontFamily);
        // TODO other methods
    }

    resetAllHandler() {
        console.log('reset')
    }

    getElementsByTag(tag) {
        // TODO Accept more than one tag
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

function settingsChanged(popupSettings, sender, sendResponse) {
    cogaExtenstion.headlinesSizeHandler(popupSettings.enlargeHeadlines);
    cogaExtenstion.underlineLinksHandler(popupSettings.underlineLinks);
    cogaExtenstion.dylexiaFontFamilyHandler(popupSettings.dylexiaFontFamily);
}
