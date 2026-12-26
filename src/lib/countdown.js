// Compte à rebours de l'accueil et du mot de la fin
{
  // Début de l'événement : vendredi 8 janvier 2027, 17 h (heure de Montréal)
  const START = new Date('2027-01-08T17:00:00-05:00');
  const cells = document.querySelectorAll('[data-cd]'), last = [];

  // Countdown digits: seven segments, unlit ones stay faintly visible.
  const SEG = ['M3 0h14l-4 5H7z', 'M20 1v18l-2 1-3-2V7z', 'M20 23v18l-5-6V24l3-2z', 'M3 42h14l-4-5H7z', 'M0 23v18l5-6V24l-3-2z', 'M0 1v18l2 1 3-2V7z', 'M6 18.500h8l3 2.500-3 2.500H6L3 21z'];
  const LIT = ['012345', '12', '01643', '01236', '5612', '05623', '054326', '012', '0123456', '560123'];
  const flip = (e, n) => { e.innerHTML = `<svg viewBox="0 0 ${n.length * 24 - 4} 42" role="img" aria-label="${+n}">${[...n].map((c, i) => `<g transform="translate(${i * 24})">${SEG.map((p, k) => `<path d="${p}"${LIT[c].includes(k) ? ' class="on"' : ''}/>`).join('')}</g>`).join('')}</svg>`; };

  const tick = () => {
    const s = Math.floor((START - Date.now()) / 1000);
    if (s <= 0) { document.querySelector('.w2').remove(); document.getElementById('soon').remove(); return; }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => {
      const n = String(v).padStart(2, '0');
      if (last[i] !== n) { flip(cells[i], n); last[i] = n; }
    });
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  const left = () => {
    const el = document.getElementById('left');
    if (!el) return;
    const d = Math.floor((START - Date.now()) / 864e5), fr = document.documentElement.lang === 'fr';
    el.textContent = d > 0 ? `${d} ${fr ? 'jour' : 'day'}${d > 1 ? 's' : ''}` : (fr ? 'quelques heures' : 'a few hours');
  };
  left(); document.addEventListener('languageChanged', left);
  tick();
}
