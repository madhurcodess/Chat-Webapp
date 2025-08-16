class ChatApp {
    constructor() {
        this.socket = io();
        this.currentRoom = 'Friend 1';
        this.username = 'User' + Math.floor(Math.random() * 1000);
        this.initializeElements();
        this.bindEvents();
        this.joinRoom(this.currentRoom);
    }

    initializeElements() {
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-btn');
        this.messagesContainer = document.getElementById('messages-container');
        this.currentChatName = document.getElementById('current-chat');
        this.friendItems = document.querySelectorAll('.friend-item');
    }

    bindEvents() {
        // Send message on button click
        this.sendBtn.addEventListener('click', () => this.sendMessage());

        // Send message on Enter key
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Friend selection
        this.friendItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const friendName = e.currentTarget.dataset.friend;
                this.switchRoom(friendName);
            });
        });

        // Socket events
        this.socket.on('message', (data) => {
            this.displayMessage(data.message, data.username, false);
        });

        this.socket.on('user-joined', (data) => {
            this.displaySystemMessage(`${data.username} joined the chat`);
        });

        this.socket.on('user-left', (data) => {
            this.displaySystemMessage(`${data.username} left the chat`);
        });
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (message) {
            // Display message locally
            this.displayMessage(message, this.username, true);
            
            // Send to server
            this.socket.emit('send-message', {
                message: message,
                username: this.username,
                room: this.currentRoom
            });

            // Clear input
            this.messageInput.value = '';
        }
    }

    displayMessage(message, username, isSent) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message');
        messageElement.classList.add(isSent ? 'sent' : 'received');
        
        if (!isSent) {
            messageElement.innerHTML = `<strong>${username}:</strong> ${message}`;
        } else {
            messageElement.textContent = message;
        }

        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    displaySystemMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.style.textAlign = 'center';
        messageElement.style.color = '#888';
        messageElement.style.fontSize = '12px';
        messageElement.style.margin = '10px 0';
        messageElement.textContent = message;

        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    switchRoom(roomName) {
        // Leave current room
        this.socket.emit('leave-room', this.currentRoom);

        // Update UI
        this.friendItems.forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-friend="${roomName}"]`).classList.add('active');
        
        this.currentRoom = roomName;
        this.currentChatName.textContent = roomName;

        // Clear messages
        this.messagesContainer.innerHTML = '';

        // Join new room
        this.joinRoom(roomName);
    }

    joinRoom(roomName) {
        this.socket.emit('join-room', {
            room: roomName,
            username: this.username
        });
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
}

// Initialize the chat app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});