// ===== PARTICLES =====
function createParticles() {
  const container = document.getElementById('particles');
  const count = 35;
  const colors = ['rgba(124,92,252,', 'rgba(79,195,247,', 'rgba(244,114,182,'];

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const opacity = Math.random() * 0.5 + 0.2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${color}${opacity});
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * -20}s;
      box-shadow: 0 0 ${size * 2}px ${color}0.8);
    `;
    container.appendChild(p);
  }
}
createParticles();

// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 6) * 80}ms`;
  revealObserver.observe(el);
});

// ===== COUNTER ANIMATION =====
function animateCounter(el, target, suffix = '') {
  const duration = 2000;
  const start = performance.now();
  const isPlus = suffix.includes('+');

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(ease * target);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const text = el.dataset.count;
      const num = parseInt(text.replace(/\D/g, ''));
      const suffix = text.replace(/[\d,]/g, '');
      animateCounter(el, num, suffix);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

// ===== TYPEWRITER HERO =====
const typewriterEl = document.getElementById('typewriter');
if (typewriterEl) {
  const words = ['Claude Cowork', 'Your Business', 'Your AI Team'];
  let wordIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const word = words[wordIdx];
    if (!deleting) {
      typewriterEl.textContent = word.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === word.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
    } else {
      typewriterEl.textContent = word.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % words.length;
      }
    }
    setTimeout(type, deleting ? 60 : 100);
  }
  setTimeout(type, 800);
}

// ===== CARD TILT EFFECT =====
document.querySelectorAll('.card, .pricing-card, .role-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = (x - cx) / cx;
    const dy = (y - cy) / cy;
    card.style.transform = `translateY(-6px) perspective(800px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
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
    } else throw new Error();
  } catch {
    alert('Something went wrong. Please email us at sales@makebox.ai');
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
});

// ===== AI CHAT WIDGET =====
const chatToggle = document.getElementById('chatToggle');
const chatBox = document.getElementById('chatBox');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatMessages = document.getElementById('chatMessages');

let chatOpen = false;

chatToggle.addEventListener('click', () => {
  chatOpen = !chatOpen;
  if (chatOpen) {
    chatBox.style.display = 'block';
    chatToggle.innerHTML = '✕';
    chatInput.focus();
  } else {
    chatBox.style.display = 'none';
    chatToggle.innerHTML = '💬';
  }
});

chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  appendMessage(text, 'user');
  chatInput.value = '';
  const typingEl = appendMessage('...', 'bot typing');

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
    appendMessage("I'm having trouble right now. Email us at sales@makebox.ai", 'bot');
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

// ===== SMOOTH HOVER ON INTEGRATIONS =====
document.querySelectorAll('.integration-item').forEach((item, i) => {
  item.style.transitionDelay = `${(i % 5) * 20}ms`;
});
