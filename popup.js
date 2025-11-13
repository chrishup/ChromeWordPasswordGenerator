/**
 * Popup Script
 * Handles user interactions and UI updates
 */

let generator = new PasswordGenerator();
let currentPassword = '';

// Supported languages and their API codes
const SUPPORTED_LANGUAGES = {
    'en': 'en',
    'es': 'es',
    'it': 'it',
    'de': 'de',
    'fr': 'fr',
    'zh': 'zh',
    'zh-CN': 'zh',
    'zh-TW': 'zh'
};

/**
 * Get browser language or default to English
 * @returns {string} Language code
 */
function getBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    const baseLang = browserLang.split('-')[0];
    
    // Check if browser language is supported
    if (SUPPORTED_LANGUAGES[baseLang]) {
        return SUPPORTED_LANGUAGES[baseLang];
    }
    
    // Check full language tag
    if (SUPPORTED_LANGUAGES[browserLang]) {
        return SUPPORTED_LANGUAGES[browserLang];
    }
    
    // Default to English
    return 'en';
}

/**
 * Load settings from local storage
 * @returns {object} Settings object with defaults
 */
function loadSettings() {
    const defaultSettings = {
        wordCount: 2,
        wordLength: 5,
        language: getBrowserLanguage(),
        includeNumbers: true,
        includeSymbols: true
    };

    try {
        const savedSettings = localStorage.getItem('passwordGeneratorSettings');
        if (savedSettings) {
            return { ...defaultSettings, ...JSON.parse(savedSettings) };
        }
    } catch (error) {
        console.error('Error loading settings from storage:', error);
    }

    return defaultSettings;
}

/**
 * Save settings to local storage
 * @param {object} settings - Settings object to save
 */
function saveSettings(settings) {
    try {
        localStorage.setItem('passwordGeneratorSettings', JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving settings to storage:', error);
    }
}

/**
 * Get current settings from UI
 * @returns {object} Current settings
 */
function getCurrentSettings() {
    return {
        wordCount: parseInt(document.getElementById('wordCount').value),
        wordLength: parseInt(document.getElementById('wordLength').value),
        language: document.getElementById('language').value,
        includeNumbers: document.getElementById('includeNumbers').checked,
        includeSymbols: document.getElementById('includeSymbols').checked
    };
}

document.addEventListener('DOMContentLoaded', () => {
    // Cache DOM elements
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const wordCountSlider = document.getElementById('wordCount');
    const wordCountDisplay = document.getElementById('wordCountDisplay');
    const wordLengthSlider = document.getElementById('wordLength');
    const wordLengthDisplay = document.getElementById('wordLengthDisplay');
    const languageSelect = document.getElementById('language');
    const includeNumbersCheckbox = document.getElementById('includeNumbers');
    const includeSymbolsCheckbox = document.getElementById('includeSymbols');
    const passwordText = document.getElementById('passwordText');
    const passwordDisplay = document.getElementById('passwordDisplay');
    const strengthIndicator = document.getElementById('strengthIndicator');
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    // Load saved settings
    const settings = loadSettings();
    wordCountSlider.value = settings.wordCount;
    wordCountDisplay.textContent = settings.wordCount;
    wordLengthSlider.value = settings.wordLength;
    wordLengthDisplay.textContent = settings.wordLength;
    languageSelect.value = settings.language;
    includeNumbersCheckbox.checked = settings.includeNumbers;
    includeSymbolsCheckbox.checked = settings.includeSymbols;

    // Event listeners
    generateBtn.addEventListener('click', handleGeneratePassword);
    copyBtn.addEventListener('click', handleCopyToClipboard);
    const autofillBtn = document.getElementById('autofillBtn');
    if (autofillBtn) {
        autofillBtn.addEventListener('click', handleAutofill);
    }
    wordCountSlider.addEventListener('input', handleWordCountChange);
    wordLengthSlider.addEventListener('input', handleWordLengthChange);
    languageSelect.addEventListener('change', handleLanguageChange);
    includeNumbersCheckbox.addEventListener('change', handleSettingChange);
    includeSymbolsCheckbox.addEventListener('change', handleSettingChange);

    /**
     * Handle generate password button click
     */
    function handleGeneratePassword() {
        const wordCount = parseInt(wordCountSlider.value);
        const wordLength = parseInt(wordLengthSlider.value);
        const includeNumbers = document.getElementById('includeNumbers').checked;
        const includeSymbols = document.getElementById('includeSymbols').checked;
        const language = languageSelect.value;

        // Show loading state
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';
        passwordText.textContent = 'Generating password...';

        // Generate the password (now async)
        generator.generate(wordCount, wordLength, includeNumbers, includeSymbols, language)
            .then(password => {
                currentPassword = password;

                // Update display
                passwordText.textContent = currentPassword;
                passwordDisplay.classList.add('has-password');

                // Enable copy and autofill buttons
                copyBtn.disabled = false;
                if (autofillBtn) {
                    autofillBtn.disabled = false;
                }

                // Update strength indicator
                updateStrengthIndicator(wordCount, includeNumbers, includeSymbols);

                // Add animation effect
                animatePasswordDisplay();

                // Reset button state
                generateBtn.disabled = false;
                generateBtn.textContent = 'Generate Password';
            })
            .catch(error => {
                console.error('Error generating password:', error);
                passwordText.textContent = 'Error generating password. Please try again.';
                generateBtn.disabled = false;
                generateBtn.textContent = 'Generate Password';
            });
    }

    /**
     * Handle copy to clipboard button click
     */
    function handleCopyToClipboard() {
        navigator.clipboard.writeText(currentPassword).then(() => {
            // Visual feedback
            const originalText = copyBtn.textContent;
            copyBtn.classList.add('copied');
            copyBtn.textContent = '✓ Copied!';

            setTimeout(() => {
                copyBtn.classList.remove('copied');
                copyBtn.textContent = originalText;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy password:', err);
            alert('Failed to copy password to clipboard');
        });
    }

    /**
     * Handle autofill button click
     */
    function handleAutofill() {
        if (!currentPassword) {
            alert('Please generate a password first');
            return;
        }

        // Get the current active tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length === 0) {
                alert('Could not find active tab');
                return;
            }

            const tabId = tabs[0].id;

            // Send message to content script to fill the password
            chrome.tabs.sendMessage(tabId, {
                action: 'fillPassword',
                password: currentPassword
            }, (response) => {
                if (chrome.runtime.lastError) {
                    console.error('Error:', chrome.runtime.lastError);
                    alert('Could not fill password. Make sure you have a password field selected.');
                } else if (response && response.success) {
                    // Visual feedback
                    const originalText = autofillBtn.textContent;
                    autofillBtn.classList.add('filled');
                    autofillBtn.textContent = '✓ Filled!';

                    setTimeout(() => {
                        autofillBtn.classList.remove('filled');
                        autofillBtn.textContent = originalText;
                    }, 2000);
                } else {
                    alert(response?.message || 'Failed to fill password');
                }
            });
        });
    }

    /**
     * Handle word count slider change
     */
    function handleWordCountChange(e) {
        wordCountDisplay.textContent = e.target.value;
        saveSettings(getCurrentSettings());
    }

    /**
     * Handle word length slider change
     */
    function handleWordLengthChange(e) {
        wordLengthDisplay.textContent = e.target.value;
        saveSettings(getCurrentSettings());
    }

    /**
     * Handle language selection change
     */
    function handleLanguageChange(e) {
        // Language change handler - the language will be used in the next password generation
        console.log('Language changed to:', e.target.value);
        saveSettings(getCurrentSettings());
    }

    /**
     * Handle checkbox changes (numbers/symbols)
     */
    function handleSettingChange(e) {
        saveSettings(getCurrentSettings());
    }

    /**
     * Update strength indicator display
     */
    function updateStrengthIndicator(wordCount, includeNumbers, includeSymbols) {
        const strength = generator.calculateStrength(
            currentPassword,
            wordCount,
            includeNumbers,
            includeSymbols
        );

        strengthIndicator.style.display = 'block';

        // Update strength bar
        strengthFill.className = `strength-fill ${strength.level}`;

        // Update strength text
        strengthText.textContent = strength.message;
    }

    /**
     * Add animation effect to password display
     */
    function animatePasswordDisplay() {
        passwordDisplay.style.animation = 'none';
        // Trigger reflow to restart animation
        void passwordDisplay.offsetWidth;
        passwordDisplay.style.animation = 'fadeIn 0.3s ease-in-out';
    }
});

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0.7;
            transform: scale(0.98);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);
