// Wire quick-access grade cards & Ctrl+K search focus
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const si = document.getElementById('searchInput');
      if (si) {
        document.getElementById('sidebar')?.classList.add('open');
        document.getElementById('backdrop')?.classList.add('open');
        si.focus(); si.select();
      }
    }
  });
  document.querySelectorAll('.ref-qcard[data-grade-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = btn.dataset.gradeJump;
      const gBtn = document.querySelector(`.grade-pill[data-grade="${g}"], .pill[data-grade="${g}"]`);
      if (gBtn) gBtn.click();
    });
  });

