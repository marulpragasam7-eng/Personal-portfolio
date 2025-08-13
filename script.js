(function () {
  const THEME_STORAGE_KEY = 'theme';
  const FORM_ENDPOINT = 'https://formspree.io/f/your-id'; // Replace with your Formspree endpoint

  function getStoredTheme() {
    try { return localStorage.getItem(THEME_STORAGE_KEY); } catch (_) { return null; }
  }

  function storeTheme(theme) {
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch (_) {}
  }

  function getPreferredTheme() {
    const stored = getStoredTheme();
    if (stored === 'dark' || stored === 'light') return stored;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    const iconSun = document.getElementById('icon-sun');
    const iconMoon = document.getElementById('icon-moon');
    if (iconSun && iconMoon) {
      if (theme === 'dark') { iconSun.classList.remove('hidden'); iconMoon.classList.add('hidden'); }
      else { iconSun.classList.add('hidden'); iconMoon.classList.remove('hidden'); }
    }
  }

  function initTheme() {
    applyTheme(getPreferredTheme());
  }

  function toggleTheme() {
    const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storeTheme(next);
  }

  function initThemeToggle() {
    const button = document.getElementById('theme-toggle');
    if (button) button.addEventListener('click', toggleTheme);
  }

  function initMobileMenu() {
    const button = document.getElementById('mobile-menu-button');
    const menu = document.getElementById('mobile-menu');
    if (!button || !menu) return;
    button.addEventListener('click', function () {
      const isHidden = menu.classList.contains('hidden');
      if (isHidden) menu.classList.remove('hidden'); else menu.classList.add('hidden');
    });
  }

  function initRevealOnScroll() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || items.length === 0) {
      items.forEach(function (el) { el.classList.add('show'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initYear() {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function handleContactSubmit(event) {
    var form = event.target;

    // If using FormSubmit, let the browser submit normally
    if (form && form.getAttribute('data-service') === 'formsubmit') {
      return; // do not preventDefault
    }

    event.preventDefault();
    var status = document.getElementById('form-status');
    if (status) { status.textContent = ''; status.className = 'text-sm'; }

    // Mailto fallback if no Formspree endpoint configured
    if (!FORM_ENDPOINT || FORM_ENDPOINT.indexOf('your-id') !== -1) {
      var name = (form.querySelector('#name') || {}).value || '';
      var email = (form.querySelector('#email') || {}).value || '';
      var message = (form.querySelector('#message') || {}).value || '';
      var mailtoAnchor = document.querySelector('footer a[href^="mailto:"]');
      var toEmail = mailtoAnchor ? mailtoAnchor.getAttribute('href').replace(/^mailto:/i, '') : 'your.email@example.com';
      var subject = encodeURIComponent('Portfolio contact from ' + (name || 'visitor'));
      var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
      var mailtoUrl = 'mailto:' + toEmail + '?subject=' + subject + '&body=' + body;
      window.location.href = mailtoUrl;
      if (status) {
        status.textContent = 'Opening your email client… If it did not open, email me at ' + toEmail + '.';
        status.classList.add('text-amber-600');
      }
      return;
    }

    var data = new FormData(form);
    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: data
    })
      .then(function (response) {
        if (response.ok) {
          if (status) {
            status.textContent = 'Thanks! Your message has been sent.';
            status.classList.add('text-emerald-600');
          }
          form.reset();
        } else {
          return response.json().then(function (data) { throw new Error((data && data.error) || 'Submission failed'); });
        }
      })
      .catch(function () {
        if (status) {
          status.textContent = 'Something went wrong. Please try again later or email me directly.';
          status.classList.add('text-rose-600');
        }
      });
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', handleContactSubmit);
  }

  // Chatbot
  function appendMessage(role, text) {
    var list = document.getElementById('chatbot-messages');
    if (!list) return;
    var bubble = document.createElement('div');
    var alignment = role === 'user' ? 'items-end' : 'items-start';
    bubble.className = 'flex ' + alignment;
    var inner = document.createElement('div');
    inner.className = 'max-w-[80%] rounded-lg px-3 py-2 ' + (role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800');
    inner.textContent = text;
    bubble.appendChild(inner);
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
  }

  function initChatbot() {
    var toggle = document.getElementById('chatbot-toggle');
    var panel = document.getElementById('chatbot-panel');
    var closeBtn = document.getElementById('chatbot-close');
    var form = document.getElementById('chatbot-form');
    var input = document.getElementById('chatbot-input');

    if (!toggle || !panel || !form || !input) return;

    toggle.addEventListener('click', function () { panel.classList.add('open'); input.focus(); });
    if (closeBtn) closeBtn.addEventListener('click', function () { panel.classList.remove('open'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      appendMessage('user', text);
      appendMessage('assistant', 'Thinking…');

      fetch('/.netlify/functions/chatgpt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: 'You are a helpful assistant for a personal portfolio website.' }, { role: 'user', content: text }] })
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          var list = document.getElementById('chatbot-messages');
          if (!list) return;
          // replace last assistant placeholder
          var last = list.lastElementChild;
          if (last) last.remove();
          appendMessage('assistant', data.content || 'Sorry, I could not respond.');
        })
        .catch(function () {
          var list = document.getElementById('chatbot-messages');
          if (!list) return;
          var last = list.lastElementChild;
          if (last) last.remove();
          appendMessage('assistant', 'Error contacting the server.');
        });
    });
  }

  // Initialize
  initTheme();
  initThemeToggle();
  initMobileMenu();
  initRevealOnScroll();
  initYear();
  initContactForm();
  initChatbot();
})(); 