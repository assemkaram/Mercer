/* Shared, persistent light/dark theme control for all Mercer pages. */
(function () {
  'use strict';

  function applyTheme(theme) {
    var selected = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', selected);
    try { localStorage.setItem('mercer-theme', selected); } catch (e) {}
    var toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) {
      var dark = selected === 'dark';
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      toggle.querySelector('.material-symbols-outlined').textContent = dark ? 'light_mode' : 'dark_mode';
      toggle.querySelector('.theme-toggle-label').textContent = dark ? 'Light' : 'Dark';
    }
  }

  function addToggle() {
    if (document.querySelector('[data-theme-toggle]')) return;
    var header = document.querySelector('header');
    if (!header) return;

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('data-theme-toggle', '');
    button.setAttribute('aria-label', 'Switch to dark mode');
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">dark_mode</span><span class="theme-toggle-label">Dark</span>';
    button.addEventListener('click', function () {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    var target = header.querySelector('nav');
    if (!target) target = header.querySelector(':scope > div') || header;
    target.appendChild(button);
    applyTheme(document.documentElement.getAttribute('data-theme'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addToggle, { once: true });
  } else {
    addToggle();
  }
})();
