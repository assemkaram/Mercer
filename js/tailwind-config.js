/* Tailwind design tokens (from the Stitch export) */
/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'success': '#166534',
        'on-success': '#FFFFFF',
        'success-container': '#DCFCE7',
        'on-success-container': '#14532D',
        'warning': '#B45309',
        'on-warning': '#FFFFFF',
        'warning-container': '#FEF3C7',
        'on-warning-container': '#78350F',
        'star': '#D97706',
        'light-primary': '#00355F',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#0F4C81',
        'light-on-primary-container': '#8EBDF9',
        'light-secondary': '#4F6076',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D2E4FF',
        'light-on-secondary-container': '#55667D',
        'light-tertiary': '#532800',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#743B00',
        'light-on-tertiary-container': '#F9A767',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#F9F9FE',
        'light-on-background': '#191C1F',
        'light-surface': '#F9F9FE',
        'light-surface-dim': '#D9DADF',
        'light-surface-bright': '#F9F9FE',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F3F3F8',
        'light-surface-container': '#EDEDF3',
        'light-surface-container-high': '#E7E8ED',
        'light-surface-container-highest': '#E2E2E7',
        'light-on-surface': '#191C1F',
        'light-surface-variant': '#DEE2ED',
        'light-on-surface-variant': '#42474F',
        'light-outline': '#727780',
        'light-outline-variant': '#C2C7D1',
        'light-inverse-surface': '#2E3034',
        'light-inverse-on-surface': '#F0F0F5',
        'light-inverse-primary': '#A0C9FF',
        'light-shadow': '#000000',
        'light-scrim': '#000000',
        'dark-primary': '#A0C9FF',
        'dark-on-primary': '#00325A',
        'dark-primary-container': '#0F4C81',
        'dark-on-primary-container': '#8EBDF9',
        'dark-secondary': '#B6C8E2',
        'dark-on-secondary': '#203146',
        'dark-secondary-container': '#37485E',
        'dark-on-secondary-container': '#A5B6D0',
        'dark-tertiary': '#FFB780',
        'dark-on-tertiary': '#4E2600',
        'dark-tertiary-container': '#743B00',
        'dark-on-tertiary-container': '#F9A767',
        'dark-error': '#FFB4AB',
        'dark-on-error': '#690005',
        'dark-error-container': '#93000A',
        'dark-on-error-container': '#FFDAD6',
        'dark-background': '#111317',
        'dark-on-background': '#E2E2E7',
        'dark-surface': '#111317',
        'dark-surface-dim': '#111317',
        'dark-surface-bright': '#37393D',
        'dark-surface-container-lowest': '#0C0E12',
        'dark-surface-container-low': '#191C1F',
        'dark-surface-container': '#1D2023',
        'dark-surface-container-high': '#282A2E',
        'dark-surface-container-highest': '#333539',
        'dark-on-surface': '#E2E2E7',
        'dark-surface-variant': '#42474F',
        'dark-on-surface-variant': '#C2C7D1',
        'dark-outline': '#8C919A',
        'dark-outline-variant': '#42474F',
        'dark-inverse-surface': '#E2E2E7',
        'dark-inverse-on-surface': '#2E3034',
        'dark-inverse-primary': '#2D6197',
        'dark-shadow': '#000000',
        'dark-scrim': '#000000',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '48px',
        'page-margin': '24px',
      },
      fontFamily: {
        'display': ['"Jost"', 'sans-serif'],
        'headline': ['"Jost"', 'sans-serif'],
        'title': ['"Radio Canada Big"', 'sans-serif'],
        'body': ['"Radio Canada Big"', 'sans-serif'],
        'label': ['"Radio Canada Big"', 'sans-serif'],
        'mono': ['"Spline Sans Mono"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['44px', { lineHeight: '50px', letterSpacing: '-0.75px', fontWeight: '600' }],
        'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-lg': ['32px', { lineHeight: '38px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '30px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-sm': ['20px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '600' }],
        'title-lg': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.2px', fontWeight: '500' }],
        'mono-md': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '220ms',
        'surface-exit': '150ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};

/* Apply shared visual layers and initialize the saved theme on every page. */
(function () {
  if (typeof document === 'undefined') return;
  if (!document.querySelector('link[data-mercer-theme]')) {
    var buttonStyles = document.createElement('link');
    buttonStyles.rel = 'stylesheet';
    buttonStyles.href = new URL('../css/button-ux.css', document.currentScript.src).href;
    buttonStyles.setAttribute('data-mercer-theme', '');
    document.head.appendChild(buttonStyles);
  }
  var theme = 'light';
  try { theme = localStorage.getItem('mercer-theme') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
  if (!document.querySelector('link[data-mercer-dark-mode]')) {
    var darkStyles = document.createElement('link');
    darkStyles.rel = 'stylesheet';
    darkStyles.href = new URL('../css/dark-mode.css', document.currentScript.src).href;
    darkStyles.setAttribute('data-mercer-dark-mode', '');
    document.head.appendChild(darkStyles);
  }
  if (!document.querySelector('script[data-mercer-theme-script]')) {
    var themeScript = document.createElement('script');
    themeScript.src = new URL('theme.js', document.currentScript.src).href;
    themeScript.setAttribute('data-mercer-theme-script', '');
    document.head.appendChild(themeScript);
  }
})();
