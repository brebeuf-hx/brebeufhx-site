// Jeu du serpent
{
  const cv = document.getElementById('game'), g = cv.getContext('2d'), pts = document.getElementById('pts'), play = document.getElementById('play');
  const C = 16, NX = 15, NY = 11; let body, dir, next, food, timer = 0;
  const box = (c, a, b, p = 0) => { g.fillStyle = c; g.fillRect(a * C + p, b * C + p, C - p * 2, C - p * 2); };
  const draw = () => {
    for (let b = 0; b < NY; b++) for (let a = 0; a < NX; a++) box((a + b) % 2 ? '#c4cdb0' : '#bcc6a7', a, b);
    body.forEach(([a, b], i) => { box('#e3e8d6', a, b); box(i ? '#2f3a2c' : '#2f3a2c', a, b, 2); });
    const [a, b] = body[0]; g.fillStyle = '#e3e8d6'; g.fillRect(a * C + 4, b * C + 5, 3, 3); g.fillRect(a * C + 9, b * C + 5, 3, 3);
    g.fillStyle = '#c9281c'; const [p, q] = [food[0] * C, food[1] * C]; g.fillRect(p + 7, q + 2, 2, 12); g.fillRect(p + 2, q + 7, 12, 2); [[4, 4], [10, 4], [4, 10], [10, 10]].forEach(([m, n]) => g.fillRect(p + m, q + n, 2, 2));
  };
  const drop = () => { do food = [Math.floor(Math.random() * NX), Math.floor(Math.random() * NY)]; while (body.some(([a, b]) => a === food[0] && b === food[1])); };
  const reset = () => { body = [[6, 5], [5, 5], [4, 5], [3, 5]]; dir = [1, 0]; next = []; food = [11, 5]; };
  const stop = () => { clearInterval(timer); timer = 0; };
  const step = () => {
    if (next.length) dir = next.shift();
    const h = [body[0][0] + dir[0], body[0][1] + dir[1]], eat = h[0] === food[0] && h[1] === food[1];
    if (h[0] < 0 || h[1] < 0 || h[0] >= NX || h[1] >= NY || body.slice(0, eat ? undefined : -1).some(([a, b]) => a === h[0] && b === h[1])) return stop();
    body.unshift(h); if (eat) { pts.textContent = +pts.textContent + 1; drop(); } else body.pop();
    draw();
  };
  const start = () => { stop(); reset(); pts.textContent = 0; draw(); timer = setInterval(step, 135); cv.focus({ preventScroll: true }); };
  const turn = (a, b) => { const l = next[next.length - 1] || dir; if (next.length < 2 && l[0] !== -a && l[1] !== -b && !(l[0] === a && l[1] === b)) next.push([a, b]); };
  play.addEventListener('click', start);
  cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && timer) { e.preventDefault(); turn(...d); } else if (e.key === 'Enter') start(); });
  document.querySelectorAll('.pad button').forEach((b) => b.addEventListener('click', () => { if (timer) turn(...b.dataset.d.split(',').map(Number)); }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reset(); draw();
}
