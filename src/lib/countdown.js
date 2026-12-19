// Compte à rebours sous les boutons de l'accueil
// Coup d'envoi : vendredi 8 janvier 2027, 17 h (heure de Montréal)
const KICKOFF = new Date('2027-01-08T17:00:00-05:00');
const el = document.getElementById('countdown');

function tick() {
    const total = Math.floor((KICKOFF - new Date()) / 1000);
    if (total <= 0) {
        el.textContent = '';
        return;
    }
    const d = Math.floor(total / 86400);
    const h = Math.floor(total / 3600) % 24;
    const m = String(Math.floor(total / 60) % 60).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    const fr = document.documentElement.lang === 'fr';
    const days = fr ? `${d} jour${d > 1 ? 's' : ''}` : `${d} day${d !== 1 ? 's' : ''}`;
    el.textContent = `${fr ? 'Coup d\'envoi dans' : 'Kickoff in'} ${days}, ${h} h ${m} min ${s} s`;
    setTimeout(tick, 1000 - (Date.now() % 1000));
}

if (el) tick();
