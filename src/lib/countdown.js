// Compte à rebours jusqu'au coup d'envoi de BrébeufHx 10.0 (vendredi 8 janvier 2027, 17 h, heure de Montréal)
const KICKOFF = new Date('2027-01-08T17:00:00-05:00');

const box = document.getElementById('countdown');
const parts = ['days', 'hours', 'minutes', 'seconds'].map((k) => document.getElementById(`cd-${k}`));

function tick() {
    const ms = KICKOFF - new Date();
    if (ms <= 0) {
        box.remove();
        return;
    }
    const s = Math.floor(ms / 1000);
    const values = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    values.forEach((v, i) => {
        const text = String(v).padStart(2, '0');
        if (parts[i].textContent !== text) {
            parts[i].textContent = text;
            // petit « pop » à chaque changement
            parts[i].style.transform = 'scale(1.12)';
            setTimeout(() => (parts[i].style.transform = ''), 180);
        }
    });
    setTimeout(tick, 1000 - (Date.now() % 1000));
}

if (box) tick();
