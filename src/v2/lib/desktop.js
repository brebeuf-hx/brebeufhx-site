// Fenêtres, photos et horloge du bureau
{
  const desk = document.getElementById('desk');

  // Windows: collapse anywhere, drag on the desktop.
  document.querySelectorAll('.min').forEach((b) => b.addEventListener('click', () => { const shut = b.closest('.win').classList.toggle('shut'); b.setAttribute('aria-expanded', !shut); }));
  let top = 5;
  desk.querySelectorAll('.win').forEach((w) => {
    let dx = 0, dy = 0;
    w.addEventListener('pointerdown', () => { w.style.zIndex = ++top > 28 ? (top = 28) : top; });
    const bar = w.querySelector('header');
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || innerWidth < 760) return;
      const box = w.getBoundingClientRect(), d = desk.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = dx, oy = dy;
      bar.setPointerCapture(e.pointerId); w.classList.add('drag'); e.preventDefault();
      const move = (m) => {
        dx = ox + Math.min(d.right - 80 - box.left, Math.max(d.left + 80 - box.right, m.clientX - sx));
        dy = oy + Math.min(d.bottom - 100 - box.top, Math.max(d.top - box.top, m.clientY - sy));
        w.style.transform = `translate(${dx}px,${dy}px)`;
      };
      const end = () => { bar.removeEventListener('pointermove', move); w.classList.remove('drag'); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', end, { once: true }); bar.addEventListener('pointercancel', end, { once: true });
    });
  });
  document.querySelectorAll('.ph').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

  const clock = document.getElementById('clock');
  const time = () => { clock.textContent = new Intl.DateTimeFormat('fr-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Toronto' }).format(new Date()); };
  time(); setInterval(time, 5000);
}
