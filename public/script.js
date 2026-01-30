// Immediately-invoked function to set the theme on initial load
(function () {
  const theme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (theme === 'dark' || (!theme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();

document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const themeToggle = document.getElementById('theme-toggle');

    // --- Theme Toggler ---
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    // Set initial toggle icon
    const currentTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(currentTheme);
    
    themeToggle.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    // --- Chat Logic ---
    chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const userMessage = userInput.value.trim();

        if (!userMessage) return;

        addMessage('user', userMessage);
        userInput.value = '';

        const botMessageElement = addMessage('bot', 'Thinking...');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }], // Correctly use 'content'
                }),
            });

            if (!response.ok) {
                updateMessage(botMessageElement, 'Failed to get response from server.');
                return;
            }

            const data = await response.json();

            if (data && data.result) {
                updateMessage(botMessageElement, data.result);
            } else {
                updateMessage(botMessageElement, 'Sorry, no response received.');
            }
        } catch (error) {
            console.error('Error fetching chat response:', error);
            updateMessage(botMessageElement, 'Failed to get response from server.');
        }
    });

    function addMessage(role, content) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${role}-message`);

        if (role === 'bot' && content === 'Thinking...') {
            messageElement.classList.add('thinking');
            // Animated typing indicator
            messageElement.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
        } else {
            messageElement.textContent = content;
        }

        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }

    function updateMessage(element, newContent) {
        element.classList.remove('thinking');
        // Convert markdown (bold & newlines) to HTML
        const formattedContent = newContent
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        element.innerHTML = formattedContent;
    }
});
