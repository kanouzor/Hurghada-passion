'use strict';
// Native disclosure keeps navigation usable without JS; enhance dismissal and focus.
(() => {
  const menu = document.getElementById('sectionMenu');
  if (!menu) return;
  const summary = menu.querySelector('summary');
  const links = document.getElementById('sectionLinks');
  const close = ({ restoreFocus = false } = {}) => {
    if (!menu.open) return;
    menu.open = false;
    if (restoreFocus) summary.focus();
  };
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) close();
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      close({ restoreFocus: true });
    }
  });
  links.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const href = link.getAttribute('href');
    close();
    if (href.startsWith('#')) {
      // Preserve the browser's real fragment navigation and scroll offset.
      document.getElementById(href.slice(1))?.focus({ preventScroll: true });
    }
  });
  window.addEventListener('pagehide', () => close());
})();
