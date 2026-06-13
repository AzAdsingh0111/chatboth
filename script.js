const messages = document.getElementById('messages');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const messageTemplate = document.getElementById('messageTemplate');
const clearChatBtn = document.getElementById('clearChatBtn');
const promptButtons = document.querySelectorAll('.prompt-chip');
const senderButtons = document.querySelectorAll('.sender-option');
let socket = null;
let socketClientLoading = null;

let activeSender = 'you';

const oneMinute = 60 * 1000;

function formatTime(date) {
  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function createMessage({ text, author, incoming = false }) {
  const fragment = messageTemplate.content.cloneNode(true);
  const message = fragment.querySelector('.message');
  const bubble = fragment.querySelector('.message-bubble');
  const authorNode = fragment.querySelector('.message-author');
  const timeNode = fragment.querySelector('.message-time');

  message.classList.toggle('incoming', incoming);
  bubble.textContent = text;
  authorNode.textContent = author;
  timeNode.textContent = formatTime(new Date());

  const removeTimer = window.setTimeout(() => fadeAndRemove(message), oneMinute);
  message.dataset.removeTimer = String(removeTimer);

  messages.appendChild(fragment);
  messages.scrollTop = messages.scrollHeight;
}

function loadSocketClient() {
  if (socketClientLoading) {
    return socketClientLoading;
  }

  socketClientLoading = new Promise((resolve) => {
    if (window.io) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = '/socket.io/socket.io.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return socketClientLoading;
}

async function initializeRealtime() {
  const loaded = await loadSocketClient();

  if (!loaded || !window.io) {
    return;
  }

  socket = window.io();

  socket.on('chat:message', (message) => {
    createMessage(message);
  });

  socket.on('chat:clear', () => {
    document.querySelectorAll('.message').forEach((message) => {
      const timer = Number(message.dataset.removeTimer);
      if (timer) {
        window.clearTimeout(timer);
      }
      message.remove();
    });
  });
}

function emitMessage(text) {
  const incoming = activeSender === 'partner';
  const payload = {
    text,
    author: incoming ? 'Partner' : 'You',
    incoming,
    timestamp: Date.now(),
  };

  if (socket && socket.connected) {
    socket.emit('chat:message', payload);
  } else {
    createMessage(payload);
  }
}

function setActiveSender(sender) {
  activeSender = sender;
  senderButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.sender === sender);
  });
}

function fadeAndRemove(message) {
  if (!message || !message.isConnected) {
    return;
  }

  message.classList.add('fading');
  window.setTimeout(() => {
    if (message.isConnected) {
      message.remove();
    }
  }, 300);
}

function clearChat() {
  if (socket && socket.connected) {
    socket.emit('chat:clear');
    return;
  }

  document.querySelectorAll('.message').forEach((message) => {
    const timer = Number(message.dataset.removeTimer);
    if (timer) {
      window.clearTimeout(timer);
    }
    message.remove();
  });
}

initializeRealtime();

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();

  if (!text) {
    return;
  }

  emitMessage(text);
  messageInput.value = '';
  messageInput.focus();
});

promptButtons.forEach((button) => {
  button.addEventListener('click', () => {
    messageInput.value = button.dataset.message || '';
    messageInput.focus();
  });
});

senderButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveSender(button.dataset.sender || 'you');
  });
});

clearChatBtn.addEventListener('click', clearChat);

setActiveSender('you');
