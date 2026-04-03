// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== CONTACT FORM =====
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  const data = Object.fromEntries(new FormData(e.target));

  btn.textContent = 'Sending...';
  btn.disabled = true;

  try {
    const res = await fetch('/.netlify/functions/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      success.style.display = 'block';
      e.target.reset();
    } else {
      throw new Error();
    }
  } catch {
    alert('Something went wrong. Please email us directly at sales@makebox.ai');
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
});

// ===== CHAT WIDGET =====
const chatToggle = document.getElementById('chatToggle');
const chatBox = document.getElementById('chatBox');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatMessages = document.getElementById('chatMessages');
const iconOpen = chatToggle.querySelector('.chat-icon-open');
const iconClose = chatToggle.querySelector('.chat-icon-close');

let chatOpen = false;

chatToggle.addEventListener('click', () => {
  chatOpen = !chatOpen;
  chatBox.style.display = chatOpen ? 'block' : 'none';
  iconOpen.style.display = chatOpen ? 'none' : 'inline';
  iconClose.style.display = chatOpen ? 'inline' : 'none';
  if (chatOpen) chatInput.focus();
});

chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMessage();
});

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  chatInput.value = '';

  const typingEl = appendMessage('Typing...', 'bot typing');

  try {
    const res = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const { reply } = await res.json();
    typingEl.remove();
    appendMessage(reply, 'bot');
  } catch {
    typingEl.remove();
    appendMessage("I'm having trouble connecting right now. Please email us at sales@makebox.ai", 'bot');
  }
}

function appendMessage(text, type) {
  const el = document.createElement('div');
  el.className = `chat-msg ${type}`;
  el.textContent = text;
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}
