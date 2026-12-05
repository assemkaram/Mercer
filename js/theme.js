/* Shared, persistent light/dark theme control on every Mercer page. */
(function () {
  'use strict';

  var STORAGE_KEY = 'mercer-theme';

  function savedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch (error) {
      return 'light';
    }
  }

  function applyTheme(theme) {
    var selected = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', selected);
    try {
      localStorage.setItem(STORAGE_KEY, selected);
    } catch (error) {
      // Theme still works for the current page when storage is unavailable.
    }

    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) return;

    var isDark = selected === 'dark';
    var icon = toggle.querySelector('.material-symbols-outlined');
    var label = toggle.querySelector('.theme-toggle-label');
    toggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }

  function addToggle() {
    if (document.querySelector('[data-theme-toggle]')) {
      applyTheme(savedTheme());
      return;
    }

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

    // Keep the theme control in the header navigation when the page has one.
    var target = document.querySelector('header nav[aria-label="Primary utility navigation"]');
    if (target) {
      target.insertBefore(button, target.firstChild);
    } else {
      // Focused-flow and auth pages have no utility nav, so use their header row.
      var header = document.querySelector('header');
      var headerRow = header && (header.querySelector(':scope > div.flex') || header);
      if (headerRow) headerRow.appendChild(button);
      else document.body.appendChild(button);
    }

    applyTheme(savedTheme());
  }

  // Apply the saved palette as early as possible to avoid a light-theme flash.
  document.documentElement.setAttribute('data-theme', savedTheme());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addToggle, { once: true });
  } else {
    addToggle();
  }
})();
