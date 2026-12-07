import lottie from 'lottie-web';
import QRCode from 'qrcode';

function initWidgets() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll<HTMLElement>('[data-cf-lottie]').forEach((el) => {
    const path = el.dataset.cfLottie;
    if (!path || el.dataset.cfInit) return;
    el.dataset.cfInit = '1';
    lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: el.dataset.loop !== '0',
      autoplay: !reduced && el.dataset.autoplay !== '0',
      path,
    });
  });

  document.querySelectorAll<HTMLElement>('[data-cf-qr]').forEach((el) => {
    const text = el.dataset.cfQr;
    if (!text || el.dataset.cfInit) return;
    el.dataset.cfInit = '1';
    const width = Math.max(80, Math.min(512, Number(el.dataset.size || 180)));
    const dark = el.dataset.fg || '#0f172a';
    const light = el.dataset.bg || '#ffffff';
    QRCode.toString(text, { type: 'svg', width, margin: 1, color: { dark, light } })
      .then((svg) => { el.innerHTML = svg; })
      .catch(() => { el.textContent = 'Invalid QR data'; });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWidgets);
} else {
  initWidgets();
}