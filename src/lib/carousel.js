// Carrousel de photos : flèches, points, clavier, glissement au doigt et défilement automatique
const root = document.getElementById('carousel');

if (root) {
    const slides = [...root.querySelectorAll('.carousel-slide')];
    const dots = [...root.querySelectorAll('.carousel-dot')];
    let current = 0;
    let timer;

    function show(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            const active = i === current;
            slide.classList.toggle('opacity-100', active);
            slide.classList.toggle('scale-100', active);
            slide.classList.toggle('opacity-0', !active);
            slide.classList.toggle('scale-105', !active);
            slide.setAttribute('aria-hidden', String(!active));
        });
        dots.forEach((dot, i) => {
            const active = i === current;
            dot.classList.toggle('w-8', active);
            dot.classList.toggle('bg-white', active);
            dot.classList.toggle('w-2.5', !active);
            dot.classList.toggle('bg-white/40', !active);
        });
    }

    function restart() {
        clearInterval(timer);
        timer = setInterval(() => show(current + 1), 5000);
    }

    root.querySelector('.carousel-prev').addEventListener('click', () => { show(current - 1); restart(); });
    root.querySelector('.carousel-next').addEventListener('click', () => { show(current + 1); restart(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); restart(); }));

    root.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { show(current - 1); restart(); }
        if (e.key === 'ArrowRight') { show(current + 1); restart(); }
    });

    let startX = null;
    root.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    root.addEventListener('pointerup', (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 50) { show(current + (dx < 0 ? 1 : -1)); restart(); }
        startX = null;
    });

    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restart);

    restart();
}
