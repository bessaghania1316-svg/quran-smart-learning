'use strict';
(() => {
  const area = document.querySelector('#baqara-install-area');
  const button = document.querySelector('#baqara-install-btn');
  const hint = document.querySelector('#baqara-install-hint');
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) {
    area.hidden = true;
  }
  let pendingPrompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    pendingPrompt = undefined;
    area.hidden = true;
  });
  button.addEventListener('click', async () => {
    if (!pendingPrompt) {
      hint.textContent = 'في Chrome، افتحي قائمة ⋮ واختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
      return;
    }
    const prompt = pendingPrompt;
    pendingPrompt = undefined;
    try { await prompt.prompt(); }
    catch { hint.textContent = 'افتحي قائمة ⋮ في Chrome لاختيار التثبيت.'; }
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
  }
})();
