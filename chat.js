(function () {
  var history = [];
  var box = document.createElement('div');
  box.className = 'chat';
  box.innerHTML = '<div class="chat-panel" hidden><p><strong>Ask Psiforge</strong><br><small>AI assistant. It can make mistakes. Do not share private details.</small></p>' +
    '<div class="chat-log" role="log" aria-live="polite"></div>' +
    '<form><input aria-label="Your question" maxlength="500" placeholder="Type your question" required><button class="btn">Send</button></form></div>' +
    '<button type="button" class="btn chat-open" aria-expanded="false">Ask us</button>';
  document.body.appendChild(box);
  var panel = box.querySelector('.chat-panel'), open = box.querySelector('.chat-open'),
    log = box.querySelector('.chat-log'), form = box.querySelector('form'),
    input = form.querySelector('input'), send = form.querySelector('button');
  open.onclick = function () {
    panel.hidden = !panel.hidden;
    open.setAttribute('aria-expanded', !panel.hidden);
    open.textContent = panel.hidden ? 'Ask us' : 'Close';
    if (!panel.hidden) input.focus();
  };
  function add(text, who) {
    var p = document.createElement('p');
    p.className = who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  form.onsubmit = function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || send.disabled) return;
    add(q, 'you');
    input.value = '';
    send.disabled = true;
    var wait = add('Typing...', 'bot');
    var messages = history.concat({ role: 'user', content: q }).slice(-7);
    fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: messages }) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) {
        if (!d.reply) throw new Error();
        wait.textContent = d.reply;
        history.push({ role: 'user', content: q }, { role: 'assistant', content: d.reply.slice(0, 2000) });
      })
      .catch(function () { wait.textContent = 'The assistant is unavailable. Please WhatsApp +91 9571570903.'; })
      .then(function () { send.disabled = false; log.scrollTop = log.scrollHeight; });
  };
})();
