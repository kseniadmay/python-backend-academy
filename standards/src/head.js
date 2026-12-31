(() => {
  try {
    const root = document.documentElement;
    let theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const raw = localStorage.getItem('academy_state_v1');
    if (raw) {
      const st = JSON.parse(raw);
      if (st && (st.theme === 'light' || st.theme === 'dark')) {
        theme = st.theme;
      }
    }
    root.setAttribute('data-theme', theme);
    root.classList.toggle('theme-light', theme === 'light');
    root.classList.toggle('theme-dark', theme === 'dark');
    const tc = document.querySelector('meta[name="theme-color"]:not([media])');
    if (tc) tc.setAttribute('content', theme === 'light' ? '#faf8f5' : '#0d1016');
    root.classList.add('is-booting');
    const h = (location.hash || '').replace(/^#/, '') || '/';
    if (h.includes('/skill/') || h.includes('/unit/') || h.includes('/lesson/')) {
      root.setAttribute('data-boot-sprint', '1');
    }
    window.__bootRevealFallback = setTimeout(() => {
      root.classList.remove('is-booting');
      root.removeAttribute('data-boot-sprint');
    }, 1200);
  } catch (err) {
    globalThis.console?.warn?.('[head]', err);
  }
})();
