
(function(){
  try {
    var root = document.documentElement;
    var theme = 'dark';
    var raw = localStorage.getItem('academy_state_v1');
    if (raw) {
      var st = JSON.parse(raw);
      if (st && (st.theme === 'light' || st.theme === 'dark')) {
        theme = st.theme;
      }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      theme = 'light';
    }
    root.setAttribute('data-theme', theme);
    root.classList.toggle('theme-light', theme === 'light');
    root.classList.toggle('theme-dark', theme === 'dark');
    root.classList.add('is-booting');
    var h = (location.hash || '').replace(/^#/, '') || '/';
    if (h.indexOf('/skill/') !== -1 || h.indexOf('/lesson/') === 0) {
      root.setAttribute('data-boot-sprint', '1');
    }
    window.__bootRevealFallback = setTimeout(function(){
      root.classList.remove('is-booting');
      root.removeAttribute('data-boot-sprint');
    }, 2200);
  } catch (_e) {}
})();
