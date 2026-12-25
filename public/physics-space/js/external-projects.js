/* =========================================================
   js/external-projects.js — Cảnh báo rời khỏi PhysicsSpace
   Mọi liên kết có [data-ext-link] sẽ mở modal xác nhận trước khi mở tab mới.
   ========================================================= */
(function initExternalProjects() {
  'use strict';

  const backdrop = document.getElementById('psExtBackdrop');
  const closeBtn = document.getElementById('psExtCloseBtn');
  const cancelBtn = document.getElementById('psExtCancelBtn');
  const goBtn = document.getElementById('psExtGoBtn');
  const nameEl = document.getElementById('psExtTargetName');
  const urlEl = document.getElementById('psExtTargetUrl');

  if (!backdrop || !goBtn) return;

  let pendingUrl = '';

  function openWarning(url, name) {
    if (!url) return;
    pendingUrl = url;
    if (nameEl) nameEl.textContent = name || url;
    if (urlEl) urlEl.textContent = url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    cancelBtn?.focus();
  }

  function closeWarning() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    pendingUrl = '';
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('[data-ext-link]');
    if (!link) return;
    const href = link.getAttribute('href') || link.getAttribute('data-ext-url') || '';
    if (!href) return;
    e.preventDefault();
    const name = link.getAttribute('data-ext-name') || link.textContent.trim();
    openWarning(href, name);
  });

  goBtn.addEventListener('click', () => {
    const target = pendingUrl;
    closeWarning();
    if (target) {
      window.open(target, '_blank', 'noopener,noreferrer');
    }
  });

  closeBtn?.addEventListener('click', closeWarning);
  cancelBtn?.addEventListener('click', closeWarning);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeWarning();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeWarning();
    }
  });
})();
