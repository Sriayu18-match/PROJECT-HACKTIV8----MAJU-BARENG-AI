// c:\Users\ACER\Downloads\HACTIV8\gemini-chatbot-api\script.js

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

/**
 * Stores the ongoing conversation history to send to the backend.
 * This allows Gemini to have context of the previous messages.
 */
let conversationHistory = [];

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    // 1. Clear the input field immediately
    userInput.value = '';

    // 2. Add user message to the UI and history
    appendMessage('user', message);
    conversationHistory.push({ role: 'user', text: message });

    // 3. Show temporary "Thinking..." message from bot
    const botMessageElement = appendMessage('model', 'Thinking...');

    try {
        // 4. Send the POST request to the backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                conversation: conversationHistory
            }),
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        // 5. Check if we received a result
        if (data && data.result) {
            const botReply = data.result;
            
            // Replace "Thinking..." with actual reply
            botMessageElement.textContent = botReply;
            
            // Add reply to history so next request has context
            conversationHistory.push({ role: 'model', text: botReply });
        } else {
            botMessageElement.textContent = 'Sorry, no response received.';
        }

    } catch (error) {
        console.error('Chat Error:', error);
        botMessageElement.textContent = 'Failed to get response from server.';
        botMessageElement.style.color = 'red'; // Optional: highlight errors
    } finally {
        // Ensure the chat box scrolls to the bottom
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});

/**
 * Helper function to create and append message elements to the chat box.
 * @param {string} role - 'user' or 'model'
 * @param {string} text - The content of the message
 * @returns {HTMLElement} - The created message element
 */
function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;
    
    // Using textContent for security (prevents XSS)
    messageDiv.textContent = text;
    
    chatBox.appendChild(messageDiv);
    
    // Auto-scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return messageDiv;
}
