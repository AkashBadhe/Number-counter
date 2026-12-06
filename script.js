(function () {
  var MAX = 100;
  var reel = document.getElementById('reel');
  var themeSwitch = document.getElementById('theme-switch');
  var settingsBtn = document.getElementById('settings-btn');
  var drawer = document.getElementById('drawer');
  var backdrop = document.getElementById('backdrop');
  var closeBtn = document.getElementById('drawer-close');
  var resetBtn = document.getElementById('reset-btn');
  var root = document.documentElement;

  for (var i = 1; i <= MAX; i++) {
    var s = document.createElement('section');
    s.className = 'slide' + (i >= 10 ? ' long' : '');
    s.textContent = i;
    reel.appendChild(s);
  }

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    themeSwitch.setAttribute('aria-checked', t === 'dark' ? 'true' : 'false');
  }

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  themeSwitch.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  var hideTimer = null;
  function isOpen() { return drawer.classList.contains('open'); }

  function openDrawer() {
    clearTimeout(hideTimer);
    backdrop.hidden = false;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    settingsBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    void drawer.offsetWidth;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    closeBtn.focus();
  }

  function closeDrawer(restoreFocus) {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    settingsBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    hideTimer = setTimeout(function () { backdrop.hidden = true; }, 250);
    if (restoreFocus) settingsBtn.focus(); else reel.focus();
  }

  settingsBtn.addEventListener('click', function () {
    if (isOpen()) closeDrawer(true); else openDrawer();
  });
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  backdrop.addEventListener('click', function () { closeDrawer(true); });

  resetBtn.addEventListener('click', function () {
    closeDrawer(false);
    reel.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function go(delta) {
    var h = reel.clientHeight;
    var idx = Math.round(reel.scrollTop / h) + delta;
    idx = Math.max(0, Math.min(MAX - 1, idx));
    reel.scrollTo({ top: idx * h, behavior: 'smooth' });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { closeDrawer(true); return; }
    if (isOpen()) {
      if (e.key === 'Tab') {
        var f = drawer.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });

  reel.focus();
})();
