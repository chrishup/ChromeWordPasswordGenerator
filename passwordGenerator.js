/**
 * Password Generator Module
 * Generates memorable passwords using random words, numbers, and symbols
 * Uses the Random Word API to fetch words
 */

class PasswordGenerator {
    constructor() {
        // API endpoint for random words
        this.apiEndpoint = 'https://random-word-api.herokuapp.com/word';

        // Fallback word list in case API is unavailable
        this.fallbackWordList = [
            'apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'guitar', 'harmony',
            'island', 'jungle', 'kitchen', 'library', 'mountain', 'nebula', 'ocean', 'palace',
            'quantum', 'rainbow', 'silver', 'thunder', 'umbrella', 'victory', 'whisper', 'xenial',
            'yellow', 'zephyr', 'anchor', 'beacon', 'castle', 'diamond', 'element', 'fountain',
            'garden', 'harbor', 'igloo', 'journey', 'kingdom', 'lighthouse', 'meadow', 'nautical',
            'origin', 'platform', 'quartz', 'raven', 'storm', 'temple', 'uniform', 'venture',
            'waltz', 'xylophone', 'yacht', 'zenith', 'album', 'bridge', 'crater', 'decent',
            'eclipse', 'fabric', 'glacier', 'harbor', 'impulse', 'jetty', 'karma', 'legacy',
            'marvel', 'noodle', 'octave', 'puzzle', 'quiver', 'rustic', 'summit', 'twilight',
            'urgent', 'vortex', 'wealth', 'x-ray', 'yonder', 'zodiac', 'academy', 'battle',
            'canvas', 'device', 'empire', 'forest', 'gesture', 'honest', 'iconic', 'jovial',
            'knight', 'legacy', 'mortal', 'normal', 'oracle', 'picnic', 'quirky', 'ritual',
            'sacred', 'throne', 'unique', 'virtus', 'wizard', 'ximple', 'yarrow', 'zealot'
        ];

        // Symbols for password variation
        this.symbols = ['!', '@', '#', '$', '%', '^', '&', '*', '-', '+', '=', '_'];
    }

    /**
     * Generate a random password based on user settings
     * Fetches words from the Random Word API
     * @param {number} wordCount - Number of words to include
     * @param {number} wordLength - Minimum word length
     * @param {boolean} includeNumbers - Whether to include numbers
     * @param {boolean} includeSymbols - Whether to include symbols
     * @param {string} language - Language code (default: 'en')
     * @returns {Promise<string>} Generated password
     */
    async generate(wordCount = 2, wordLength = 5, includeNumbers = true, includeSymbols = true, language = 'en') {
        try {
            const words = await this._fetchRandomWords(wordCount, wordLength, language);
            let password = this._joinWordsWithRandomSeparators(words);

            if (includeNumbers) {
                password += this._getRandomNumber();
            }

            if (includeSymbols) {
                password += this._getRandomSymbol();
            }

            return password;
        } catch (error) {
            console.error('Error generating password:', error);
            // Fallback to local word list if API fails
            return this._generateFromFallback(wordCount, wordLength, includeNumbers, includeSymbols);
        }
    }

    /**
     * Fetch random words from the API
     * @param {number} count - Number of words to fetch
     * @param {number} wordLength - Minimum word length
     * @param {string} language - Language code
     * @returns {Promise<string[]>} Array of random words
     * @private
     */
    async _fetchRandomWords(count, wordLength = 5, language = 'en') {
        try {
            // Build query parameters
            const params = new URLSearchParams();
            params.append('number', count);
            
            if (wordLength > 0) {
                params.append('length', wordLength);
            }
            
            if (language && language !== 'en') {
                params.append('lang', language);
            }

            const url = `${this.apiEndpoint}?${params.toString()}`;
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const words = await response.json();
            
            // API returns array of words
            if (!Array.isArray(words)) {
                throw new Error('Unexpected API response format');
            }

            return words;
        } catch (error) {
            console.error('Error fetching words from API:', error);
            throw error;
        }
    }

    /**
     * Generate password using fallback word list
     * Used when API is unavailable
     * @param {number} wordCount - Number of words
     * @param {number} wordLength - Minimum word length
     * @param {boolean} includeNumbers - Whether to include numbers
     * @param {boolean} includeSymbols - Whether to include symbols
     * @returns {string} Generated password
     * @private
     */
    _generateFromFallback(wordCount, wordLength, includeNumbers, includeSymbols) {
        const words = this._selectRandomWords(wordCount);
        let password = this._joinWordsWithRandomSeparators(words);

        if (includeNumbers) {
            password += this._getRandomNumber();
        }

        if (includeSymbols) {
            password += this._getRandomSymbol();
        }

        return password;
    }

    /**
     * Select random words from the fallback word list
     * @param {number} count - Number of words to select
     * @returns {string[]} Array of random words
     * @private
     */
    _selectRandomWords(count) {
        const words = [];
        for (let i = 0; i < count; i++) {
            const randomIndex = Math.floor(Math.random() * this.fallbackWordList.length);
            words.push(this.fallbackWordList[randomIndex]);
        }
        return words;
    }

    /**
     * Get a random number between 0 and 99
     * @returns {string} Random number
     * @private
     */
    _getRandomNumber() {
        return String(Math.floor(Math.random() * 100));
    }

    /**
     * Get a random symbol
     * @returns {string} Random symbol
     * @private
     */
    _getRandomSymbol() {
        const randomIndex = Math.floor(Math.random() * this.symbols.length);
        return this.symbols[randomIndex];
    }

    /**
     * Join words with random separators (symbols or numbers)
     * @param {string[]} words - Array of words to join
     * @returns {string} Words joined with random separators
     * @private
     */
    _joinWordsWithRandomSeparators(words) {
        if (!Array.isArray(words) || words.length === 0) {
            return '';
        }

        let result = words[0];
        
        // Join remaining words with random separators
        for (let i = 1; i < words.length; i++) {
            // Randomly choose between a symbol or a number as separator
            const useSymbol = Math.random() > 0.5;
            const separator = useSymbol ? this._getRandomSymbol() : this._getRandomNumber();
            result += separator + words[i];
        }

        return result;
    }

    /**
     * Calculate password strength
     * @param {string} password - Password to evaluate
     * @param {number} wordCount - Number of words in password
     * @param {boolean} includeNumbers - Whether numbers are included
     * @param {boolean} includeSymbols - Whether symbols are included
     * @returns {object} Strength assessment { level, score, message }
     */
    calculateStrength(password, wordCount, includeNumbers, includeSymbols) {
        let score = 0;

        // Base score on word count
        score += wordCount * 15;

        // Add points for numbers and symbols
        if (includeNumbers) score += 20;
        if (includeSymbols) score += 20;

        // Determine strength level
        let level = 'weak';
        let message = 'Weak password';

        if (score >= 60 && score < 80) {
            level = 'moderate';
            message = 'Moderate strength';
        } else if (score >= 80) {
            level = 'strong';
            message = 'Strong password';
        }

        return {
            level,
            score,
            message
        };
    }

    /**
     * Get extended word list (for future language support)
     * @param {string} language - Language code (e.g., 'en', 'es', 'fr')
     * @returns {string[]} Word list for the specified language
     */
    getWordListByLanguage(language = 'en') {
        // Currently returns fallback list
        // The API supports multiple languages via the 'lang' parameter
        // Supported languages may include: en, es, fr, de, it, pt, etc.
        return this.fallbackWordList;
    }

    /**
     * Add custom words to the fallback word list
     * @param {string[]} customWords - Array of custom words
     */
    addCustomWords(customWords) {
        if (Array.isArray(customWords)) {
            this.fallbackWordList = [...this.fallbackWordList, ...customWords];
        }
    }
}

// Export for use in popup
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PasswordGenerator;
}
