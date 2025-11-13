# Chrome Word Password Generator Extension

A memorable password generator Chrome extension that creates passwords using random words, numbers, and symbols instead of random character strings.

## Features

- **Word-Based Passwords**: Generates memorable passwords using random words fetched from the Random Word API
- **Real-time Word Fetching**: Integrates with Random Word API for diverse word selection
- **Context Menu Integration**: 
  - Right-click on password input fields
  - Select "Generate Word Password" to open the extension
  - Auto-fill generated passwords directly into web forms
- **Multi-Language Support**: 
  - English (default)
  - Spanish (Español)
  - Italian (Italiano)
  - German (Deutsch)
  - French (Français)
  - Chinese (中文)
  - Auto-detects browser language on first use
- **Local Settings Storage**: 
  - Remembers all your preferences
  - Automatically saves changes to settings
  - Restores settings when extension loads
- **Customizable Options**:
  - Select the number of words (2-8)
  - Select minimum word length (3-10 characters)
  - Choose language for word selection
  - Toggle inclusion of numbers
  - Toggle inclusion of symbols
- **Quick Actions**:
  - Copy generated password to clipboard
  - Auto-fill password directly into form fields
- **Graceful Fallback**: Uses built-in word list if API is unavailable
- **Password Strength Indicator**: Visual feedback on password strength
- **Clean, Modern UI**: Intuitive and user-friendly interface with loading states
- **Extensible Architecture**: Ready for future enhancements

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top-right corner)
3. Click "Load unpacked"
4. Select the folder containing this extension files
5. The extension will now appear in your Chrome extensions

## Files

- **manifest.json** - Extension configuration and metadata
- **popup.html** - User interface markup
- **styles.css** - UI styling with responsive design
- **passwordGenerator.js** - Core password generation logic
- **popup.js** - Event handlers and UI interactions
- **background.js** - Service worker for context menu management
- **content.js** - Content script for password field interaction

## Usage

### Method 1: Extension Popup
1. Click the extension icon in the Chrome toolbar
2. Configure your password settings:
   - Use the slider to select the number of words (2-8)
   - Use the slider to select minimum word length (3-10 characters)
   - Select your desired language from the dropdown
   - Check/uncheck "Include Numbers" and "Include Symbols"
3. Click "Generate Password"
4. Choose an action:
   - **Copy to Clipboard**: Copies the password for pasting elsewhere
   - **Auto-Fill**: Fills the password directly into the current webpage's password field

### Method 2: Context Menu
1. Navigate to a webpage with a password input field
2. Right-click on the password input field
3. Select "Generate Word Password" from the context menu
4. The extension popup will open automatically
5. Configure settings and generate a password
6. Click "Auto-Fill" to fill the password field on the webpage

## Supported Languages

The extension supports the following languages via the Random Word API:

| Language | Code | API Parameter |
|----------|------|---------------|
| English | en | (no parameter) |
| Spanish | es | ?lang=es |
| Italian | it | ?lang=it |
| German | de | ?lang=de |
| French | fr | ?lang=fr |
| Chinese | zh | ?lang=zh |

**Browser Language Detection**: On first use, the extension automatically detects your browser language and selects the corresponding option. If your browser language is not supported, it defaults to English.

## Settings Storage

All extension settings are automatically saved to your browser's local storage:

**Saved Settings:**
- Number of words
- Word length preference
- Selected language
- Include numbers (toggle state)
- Include symbols (toggle state)

**How It Works:**
1. When you adjust any setting (slider, dropdown, checkbox), it's automatically saved
2. When you close and reopen the extension, all settings are restored
3. Settings are stored locally in your browser and never sent to external servers
4. You can reset settings by opening Chrome DevTools and clearing `localStorage`

**Privacy:** All settings are stored only in your browser. No data is transmitted to external servers except the password word request to the Random Word API.

## Password Format

Generated passwords follow this format:
```
word1[separator]word2[separator]word3[suffix][suffix]
```

Where:
- `word1`, `word2`, `word3`, etc. are randomly selected words in your chosen language
- `[separator]` is a random symbol or number (e.g., `!`, `3`, `@`, `7`, etc.)
- `[suffix]` is appended at the end: a random number (if enabled) and/or a random symbol (if enabled)

## Examples

Examples with different language/setting combinations:

**English (2 words with all features):**
- `apple3dragon!42`
- `ocean@beach#88`

**Spanish (3 words):**
- `sol-7luna*2estrella`
- `fuego9agua#viento`

**German (2 words):**
- `wasser5feuer@42`
- `baum-3wald!51`

**No numbers/symbols:**
- `appleDragon`
- `oceanBeach`

## Strength Calculation

The strength indicator rates passwords based on:
- **Weak**: Less than 60 points (default settings with 2-3 words)
- **Moderate**: 60-79 points (4-5 words with numbers or symbols)
- **Strong**: 80+ points (6+ words or combination of all features)

## Future Enhancements

- [ ] Custom word list management
- [ ] Adjustable separator characters (-, _, .)
- [ ] Word filtering options (nouns, adjectives, verbs)
- [ ] Pronunciation guide for generated passwords
- [ ] Dark mode
- [ ] Password history with local storage
- [ ] Advanced strength calculation options
- [ ] Custom API endpoint configuration

## Technical Details

### API Integration
The extension integrates with the **Random Word API** (`https://random-word-api.herokuapp.com/word`) to fetch words dynamically:

**Parameters:**
- `number`: Number of words to fetch (required)
- `length`: Minimum character length of words (optional)
- `lang`: Language code for word selection (optional, default: 'en')

**Example API Call:**
```
https://random-word-api.herokuapp.com/word?number=2&length=5&lang=en
```

### Word List
The extension includes a curated fallback list of 100+ common English words used when:
- The API is unavailable or returns an error
- Network connectivity is lost
- API rate limits are exceeded

This ensures the extension remains fully functional even without internet connectivity.

### Async/Promise-Based Architecture
The password generation process is now asynchronous:
1. User clicks "Generate Password"
2. UI shows "Generating..." state
3. API request is made to fetch words
4. Password is assembled with numbers/symbols
5. Result is displayed and copy button is enabled
6. Button returns to normal state

## Browser Compatibility

- Chrome 88+
- Edge 88+ (Chromium-based)
- Brave Browser

## License

This extension is provided as-is for personal use.

## Support

For issues or feature requests, please check the extension code and documentation.
