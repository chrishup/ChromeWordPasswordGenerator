/**
 * Content Script
 * Injects into web pages to handle password input detection and auto-fill
 */

// Store the currently focused password input element
let currentPasswordInput = null;

// Track which input element is right-clicked
document.addEventListener('contextmenu', (event) => {
    if (event.target.type === 'password' || event.target.tagName === 'INPUT' && event.target.type === 'password') {
        currentPasswordInput = event.target;
    } else {
        currentPasswordInput = null;
    }
}, true);

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'checkPasswordInput') {
        // Check if current focused/right-clicked element is a password input
        const isPasswordInput = currentPasswordInput && currentPasswordInput.type === 'password';
        sendResponse({ isPasswordInput: isPasswordInput });
    } else if (request.action === 'fillPassword') {
        // Fill the password input with the generated password
        if (currentPasswordInput && currentPasswordInput.type === 'password') {
            currentPasswordInput.value = request.password;
            
            // Trigger change event to notify any listeners
            const event = new Event('change', { bubbles: true });
            currentPasswordInput.dispatchEvent(event);
            
            // Also trigger input event
            const inputEvent = new Event('input', { bubbles: true });
            currentPasswordInput.dispatchEvent(inputEvent);
            
            sendResponse({ success: true, message: 'Password filled successfully' });
        } else {
            sendResponse({ success: false, message: 'No password input found' });
        }
    } else if (request.action === 'showMessage') {
        // Show a temporary message to the user
        showNotification(request.message);
        sendResponse({ success: true });
    }
});

/**
 * Show a temporary notification to the user
 * @param {string} message - Message to display
 */
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 16px 24px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        z-index: 999999;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Add animation styles if not already present
    if (!document.querySelector('style[data-notification-styles]')) {
        const style = document.createElement('style');
        style.setAttribute('data-notification-styles', 'true');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}
