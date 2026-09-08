(() => {
  let theme = 'dark';
  try { if (localStorage.getItem('iq-editorial-theme') === 'light') theme = 'light'; } catch {}
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
