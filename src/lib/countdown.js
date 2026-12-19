// Compte à rebours sous les boutons de l'accueil
// Début de l'événement : vendredi 8 janvier 2027, 17 h (heure de Montréal)
const START = new Date('2027-01-08T17:00:00-05:00');
const box = document.getElementById('countdown');
const fields = ['days', 'hours', 'minutes', 'seconds'].map((k) => document.getElementById(`cd-${k}`));

function tick() {
    const total = Math.floor((START - new Date()) / 1000);
    if (total <= 0) {
        box.remove();
        return;
    }
    const values = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
    values.forEach((v, i) => (fields[i].textContent = String(v).padStart(2, '0')));
    setTimeout(tick, 1000 - (Date.now() % 1000));
}

if (box) tick();
