/**
 * Background Service Worker
 * Handles context menu creation and click events
 */

// Create context menu when extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'generatePassword',
        title: 'Generate Word Password',
        contexts: ['editable'],
        documentUrlPatterns: ['<all_urls>']
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'generatePassword') {
        handleGeneratePasswordClick(info, tab);
    }
});

/**
 * Handle the "Generate Word Password" context menu click
 * @param {object} info - Context menu info
 * @param {object} tab - Current tab info
 */
function handleGeneratePasswordClick(info, tab) {
    // Check if the element is a password input
    chrome.tabs.sendMessage(tab.id, { action: 'checkPasswordInput' }, (response) => {
        try {
            if (chrome.runtime.lastError) {
                console.error('Error sending message:', chrome.runtime.lastError);
                // Open extension popup if content script communication fails
                openExtensionPopup();
            } else if (response && response.isPasswordInput) {
                // Open the extension popup
                chrome.action.openPopup();
            } else {
                // Show user feedback that they need to select a password input
                chrome.tabs.sendMessage(tab.id, {
                    action: 'showMessage',
                    message: 'Please right-click on a password input field'
                });
            }
        } catch (error) {
            console.error('Exception in message handling:', error);
            openExtensionPopup();
        }
    });
}

/**
 * Open the extension popup
 */
function openExtensionPopup() {
    chrome.action.openPopup();
}
