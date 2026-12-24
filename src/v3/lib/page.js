// Langue, compte à rebours et défilement de l'accueil
{
  // Début de l'événement : vendredi 8 janvier 2027, 17 h (heure de Montréal)
  const start = new Date('2027-01-08T17:00:00-05:00');
  const root = document.documentElement, btn = document.getElementById('lang'), nav = document.querySelector('nav');
  const cells = document.querySelectorAll('[data-cd]');
  const tick = () => {
    const s = Math.floor((start - Date.now()) / 1000);
    if (s <= 0) { document.querySelector('.cd').remove(); document.getElementById('soon').remove(); return; }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { cells[i].textContent = String(v).padStart(2, '0'); });
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  const count = () => {
    const el = document.getElementById('left');
    if (!el) return;
    const d = Math.floor((start - Date.now()) / 864e5), fr = root.lang === 'fr';
    el.textContent = d > 0 ? `${d} ${fr ? 'jour' : 'day'}${d > 1 ? 's' : ''}` : (fr ? 'quelques heures' : 'a few hours');
  };
  const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  const setLang = (lang) => {
    root.lang = lang;
    each('[data-en][data-fr]', (e) => { e.innerHTML = e.dataset[lang]; });
    for (const [key, attr] of [['label', 'aria-label'], ['alt', 'alt'], ['placeholder', 'placeholder']]) {
      each(`[data-en-${key}]`, (e) => e.setAttribute(attr, e.getAttribute(`data-${lang}-${key}`)));
    }
    btn.textContent = lang === 'fr' ? 'EN' : 'FR';
    btn.setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer au français');
    // Langue envoyée avec l'infolettre, et version du prospectus
    document.querySelector('[name="entry.854837853"]').value = lang === 'fr' ? 'Français' : 'English';
    document.getElementById('prospectus').href = `/assets/sponsors/prospectus_${lang === 'fr' ? 'french' : 'english'}.pdf`;
    count();
  };
  btn.addEventListener('click', () => setLang(root.lang === 'fr' ? 'en' : 'fr'));
  if (navigator.language.startsWith('fr')) setLang('fr');
  count(); tick();
  document.getElementById('news').addEventListener('submit', (e) => setTimeout(() => e.target.reset(), 0));

  const stage = document.getElementById('stage'), foot = document.getElementById('foot'), over = document.getElementById('over'), shade = document.getElementById('shade');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  // p goes from 0 to 1 while the hero stays pinned; ice.js reads it too.
  const onScroll = () => {
    const p = clamp(scrollY / (stage.offsetHeight - innerHeight));
    window.heroP = p;
    foot.style.opacity = 1 - clamp(p * 6);
    foot.style.visibility = p > 0.17 ? 'hidden' : '';
    over.style.opacity = shade.style.opacity = clamp((p - 0.52) * 6);
    const past = scrollY > stage.offsetHeight - 90;
    nav.classList.toggle('lit', !past);
    nav.classList.toggle('solid', past);
    dispatchEvent(new Event('hero'));
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}
