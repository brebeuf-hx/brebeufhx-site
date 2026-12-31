// Langue de la page : celle du navigateur au départ, puis le bouton EN/FR
{
  const root = document.documentElement, btn = document.getElementById('lang');
  const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  const setLang = (lang) => {
    root.lang = lang;
    each('[data-en][data-fr]', (e) => { e.innerHTML = e.dataset[lang]; });
    each('[data-en-label]', (e) => e.setAttribute('aria-label', e.getAttribute(`data-${lang}-label`)));
    each('[data-en-placeholder]', (e) => { e.placeholder = e.getAttribute(`data-${lang}-placeholder`); });
    each('[data-en-src]', (e) => { const src = e.getAttribute(`data-${lang}-src`); if (e.getAttribute('src') !== src) e.src = src; });
    btn.textContent = lang === 'fr' ? 'EN' : 'FR';
    btn.setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer au français');
    // Langue envoyée avec l'infolettre, et version du prospectus
    document.querySelector('[name="entry.854837853"]').value = lang === 'fr' ? 'Français' : 'English';
    document.getElementById('prospectus').href = `/assets/sponsors/prospectus_${lang === 'fr' ? 'french' : 'english'}.pdf`;
    document.dispatchEvent(new CustomEvent('languageChanged'));
  };
  btn.addEventListener('click', () => setLang(root.lang === 'fr' ? 'en' : 'fr'));
  if (navigator.language.startsWith('fr')) setLang('fr');

  // Vider le champ une fois l'infolettre envoyée
  document.getElementById('news').addEventListener('submit', (e) => setTimeout(() => e.target.reset(), 0));
}
