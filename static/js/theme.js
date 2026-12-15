// The light/dark switch in the top bar. The inline script in base.html has
// already set <html data-theme> before first paint; this shows the button
// (hidden without JS, where the page stays dark) and keeps the choice.
// Dark is the default whatever the system setting; light is opt-in.
(() => {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!btn) return;

  const apply = theme => {
    root.dataset.theme = theme;
    meta.content = theme === 'light' ? '#eff1f5' : '#1e1e2e';
    const label = `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`;
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };

  apply(root.dataset.theme === 'light' ? 'light' : 'dark');
  btn.hidden = false;

  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();
