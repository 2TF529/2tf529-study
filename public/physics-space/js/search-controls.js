(() => {
  'use strict';
  const si = document.getElementById('searchInput');
  const cb = document.getElementById('searchClearBtn');
  if (!si || !cb) return;
  const sync = () => { cb.hidden = !si.value.length; };
  si.addEventListener('input', sync);
  cb.addEventListener('click', () => {
    si.value = '';
    sync();
    si.dispatchEvent(new Event('input', { bubbles: true }));
    si.focus();
  });
  si.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && si.value) {
      e.stopPropagation();
      si.value = '';
      sync();
      si.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  sync();
})();
