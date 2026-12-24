import * as T from './three.module.min.js';
import { mergeVertices, toCreasedNormals } from './geom.js';

const canvas = document.getElementById('gl');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
r.toneMapping = T.NoToneMapping;
r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 1.75));
const scene = new T.Scene();
scene.background = new T.Color('#24398f');
const cam = new T.PerspectiveCamera(28, 1, 0.1, 60);
cam.position.z = 14;

// The ice gets its colour from what it reflects: a white room with an orange lamp, a blue one and dark flags.
{
  const env = new T.Scene();
  env.background = new T.Color('#8f9aa8');
  const panel = (c, k, w, h, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  panel('#ffffff', 5, 6, 3, 0, 8, 3);
  panel('#ff9ec0', 2.6, 2.2, 9, -8, 0, 3);
  panel('#1f6bff', 2.6, 2.4, 9, 8, 1, 1);
  panel('#0a1626', 1, 1.6, 12, -4.5, 0, 8);
  panel('#0a1626', 1, 1.4, 12, 5.5, 0, 7);
  panel('#0a1626', 1, 14, 2, 0, -8, 2);
  panel('#ffffff', 4, 1, 8, 2, 0, 9);
  const g = new T.PMREMGenerator(r);
  scene.environment = g.fromScene(env, 0.015).texture;
}

// Soft bumps so the surface looks cut from a block, not moulded.
const bump = (() => {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++) {
    const R = 14 + rnd() * 46, px = rnd() * n, py = rnd() * n, v = rnd() > 0.5 ? 255 : 0;
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) {
      const g = x.createRadialGradient(px + dx, py + dy, 0, px + dx, py + dy, R);
      g.addColorStop(0, `rgba(${v},${v},${v},.16)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      x.fillStyle = g; x.fillRect(px + dx - R, py + dy - R, 2 * R, 2 * R);
    }
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.32, 0.32); return t;
})();

const ice = new T.MeshPhysicalMaterial({
  color: '#ffffff', roughness: 0.035, transmission: 1, thickness: 1.25, ior: 1.46, dispersion: 5,
  attenuationColor: new T.Color('#cfe6ff'), attenuationDistance: 6, envMapIntensity: 1.7,
  bumpMap: bump, bumpScale: 1.6, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02,
});
const cut = (shape) => {
  const g = new T.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.34, bevelSize: 0.3, bevelOffset: -0.3, bevelSegments: 14, curveSegments: 72 });
  g.center();
  return g;
};
const smooth = (g) => { const u = g.clone(); u.deleteAttribute('normal'); const m = mergeVertices(u, 1e-4); return toCreasedNormals(m, 0.7); };
const one = new T.Shape();
one.moveTo(0.05, -2.2); one.lineTo(1.35, -2.2); one.lineTo(1.35, 2.2); one.lineTo(0.3, 2.2);
one.quadraticCurveTo(-0.1, 1.45, -1.05, 1.3); one.lineTo(-1.05, 0.28); one.quadraticCurveTo(-0.4, 0.34, 0.05, 0.62); one.closePath();
const oval = (P, a, b, k) => {
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / k;
    const x = a * Math.sign(c) * Math.abs(c) ** e, y = b * Math.sign(s) * Math.abs(s) ** e;
    i ? P.lineTo(x, y) : P.moveTo(x, y);
  }
  return P;
};
const zero = oval(new T.Shape(), 1.85, 2.28, 2.35);
zero.holes.push(oval(new T.Path(), 0.6, 1.08, 2.3));
const g1 = new T.Mesh(smooth(cut(one)), ice), g0 = new T.Mesh(smooth(cut(zero)), ice);
g1.position.x = -1.95; g0.position.x = 1.2;
const ten = new T.Group(); ten.add(g1, g0); scene.add(ten);

// Trapped air.
{
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const N = 90, m = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), N), M = new T.Matrix4();
  for (let i = 0; i < N; i++) {
    let x, y;
    if (i % 3) { const a = rnd() * 6.28, k = 0.62 + rnd() * 0.2; x = 1.2 + Math.cos(a) * 1.85 * k; y = Math.sin(a) * 2.28 * k; } else { x = -1.95 + 0.15 + rnd() * 0.85; y = -1.8 + rnd() * 3.5; }
    const q = 0.01 + rnd() ** 4 * 0.05;
    M.makeScale(q, q * (1 + rnd()), q).setPosition(x, y, (rnd() - 0.5) * 0.7); m.setMatrixAt(i, M);
  }
  ten.add(m);
}

// A winter dusk over Mount Royal, painted in layers. The ice bends whatever is behind it.
const layer = (z, cut) => {
  const t = new T.CanvasTexture(document.createElement('canvas')); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, ...(cut ? { alphaTest: 0.35, alphaToCoverage: true } : {}) }));
  m.position.z = z; scene.add(m); return m;
};
const sky = layer(-7), hill = layer(-3.4, true), snow = layer(1.7);
snow.material.transparent = true;
const photo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#ffffff' }));
photo.position.z = -2.2; photo.visible = false; scene.add(photo);
new T.TextureLoader().load('assets/photos/3479.webp', (t) => {
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; photo.material.map = t; photo.material.color.set('#c9ced6'); photo.material.needsUpdate = true; photo.visible = true; size();
});
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Every layer is a bit larger than the screen so it can drift without showing an edge.
const OVER = 1.12;
const paint = (m, fn) => {
  const [w, h] = plane(m.position.z); m.scale.set(w * OVER, h * OVER, 1); m.userData = { w, h };
  const k = Math.min(2, 4096 / (Math.max(W, H) * OVER)), c = m.material.map.image; c.width = W * OVER * k; c.height = H * OVER * k;
  const x = c.getContext('2d'); x.scale(k, k); x.translate(W * (OVER - 1) / 2, H * (OVER - 1) / 2); fn(x);
  m.material.map.dispose(); m.material.map.needsUpdate = true;
};
const flakes = (() => {
  const n = 840, q = new Float32Array(n * 3), rnd = seeded(5);
  for (let i = 0; i < n; i++) { q[i * 3] = (rnd() - 0.5) * 18; q[i * 3 + 1] = i < 420 ? (rnd() - 0.5) * 9 : q[(i - 420) * 3 + 1] + 9; if (i >= 420) q[i * 3] = q[(i - 420) * 3]; q[i * 3 + 2] = i < 420 ? -1.8 + rnd() * 7 : q[(i - 420) * 3 + 2]; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(q, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 2, 16, 16, 16);
  gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const p = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: 0.075, transparent: true, opacity: 0.9, depthWrite: false }));
  scene.add(p); return p;
})();

let W = 1, H = 1, tall = false, base = 1, ground = 0.7;
const plane = (z) => { const h = 2 * Math.tan((cam.fov * Math.PI) / 360) * (cam.position.z - z); return [h * cam.aspect, h]; };
function size() {
  W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
  r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); tall = W / H < 0.95;
  const foot = document.getElementById('foot').offsetHeight + (tall ? 60 : 90);
  ground = Math.max(0.5, 1 - foot / H);
  const G = ground * H, L = -W * 0.06, R = W * 1.06, u = Math.max(W, 700) / 1440, mid = W / 2;
  paint(sky, (x) => {
    const g = x.createLinearGradient(0, 0, 0, G);
    [[0, '#0a1343'], [0.28, '#1c2f8c'], [0.52, '#4a68cf'], [0.72, '#98aeea'], [0.86, '#efc0d6'], [1, '#ffdcc4']].forEach((s) => g.addColorStop(...s));
    x.fillStyle = g; x.fillRect(L, -H * 0.1, W * 1.12, H * 1.2);
    const rnd = seeded(21);
    for (let i = 0; i < 170; i++) { x.globalAlpha = 0.25 + rnd() * 0.7; x.fillStyle = '#fff'; x.beginPath(); x.arc(L + rnd() * W * 1.12, rnd() ** 1.5 * G * 0.6, 0.5 + rnd() ** 4 * 1.7, 0, 7); x.fill(); }
    x.filter = `blur(${22 * u}px)`;
    for (let i = 0; i < 16; i++) { x.globalAlpha = 0.16 + rnd() * 0.24; x.fillStyle = ['#ffd3dc', '#f7a9c8', '#fff0e4', '#7f92e6'][i % 4]; x.beginPath(); x.ellipse(L + rnd() * W * 1.12, G * (0.5 + rnd() * 0.42), (150 + rnd() * 330) * u, (7 + rnd() * 17) * u, -0.05, 0, 7); x.fill(); }
    x.filter = 'none'; x.globalAlpha = 1;
    const pad = Math.max(20, Math.min(52, W * 0.034)), lines = tall ? ['Brébeuf', 'Hx'] : ['BrébeufHx'];
    x.fillStyle = '#fff'; x.font = '600 100px Host'; x.letterSpacing = '-6.5px';
    const fs = (100 * (W - pad * 2 + 6)) / x.measureText(lines[0]).width;
    x.font = `600 ${fs}px Host`; x.letterSpacing = `${-0.065 * fs}px`;
    const y = tall ? 90 + fs * 0.95 : Math.min(G * 0.76, 84 + fs * 0.96);
    lines.forEach((l, i) => x.fillText(l, pad - fs * 0.05, y + i * fs * 0.84));
  });
  paint(hill, (x) => {
    const ridge = (col, base, amp, seed, trees) => {
      const f = (px) => { const v = (px - mid) / (720 * u); return base * u * 0 + G - u * (base + amp * Math.exp(-((v - seed) ** 2) * 2.2) + amp * 0.4 * Math.exp(-((v + seed * 1.9) ** 2) * 5) + 7 * Math.sin(v * 9 + seed * 7)); };
      x.fillStyle = col; x.beginPath(); x.moveTo(L, H * 1.1); for (let p = L; p <= R; p += 4) x.lineTo(p, f(p)); x.lineTo(R, H * 1.1); x.fill();
      const rnd = seeded(trees); for (let p = L; p < R; p += (4 + rnd() * 9) * u) { const h = (9 + rnd() * 17) * u, y = f(p) + 5 * u; x.beginPath(); x.moveTo(p, y - h); x.lineTo(p + h * 0.27, y); x.lineTo(p - h * 0.27, y); x.fill(); }
      return f;
    };
    const far = ridge('#7c8edb', 62, 92, -0.52, 31);
    { // the cross on Mount Royal
      const cx = mid - 372 * u, cy = far(cx); x.fillStyle = '#fff6e0'; x.fillRect(cx - 2 * u, cy - 48 * u, 4 * u, 46 * u); x.fillRect(cx - 13 * u, cy - 37 * u, 26 * u, 4 * u);
    }
    ridge('#4456b4', 28, 66, 0.72, 77);
    { // Saint Joseph's Oratory, a few streets from the college
      const o = mid + (tall ? 150 : 505) * u, y = G - 74 * u, q = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(o + X * u, y + Y * u, w * u, h * u); };
      q(-78, -34, 156, 90, '#33439a'); q(-56, -56, 112, 30, '#33439a'); q(-34, -78, 68, 30, '#3c4da8');
      x.fillStyle = '#5fa3b8'; x.beginPath(); x.ellipse(o, y - 78 * u, 37 * u, 50 * u, 0, Math.PI, 0); x.fill();
      q(-6, -140, 12, 16, '#5fa3b8'); q(-1.5, -160, 3, 22, '#5fa3b8'); q(-6, -154, 12, 3, '#5fa3b8');
      for (let i = 0; i < 7; i++) q(-66 + i * 20, -18, 8, 26, '#ffdf9e'); for (let i = 0; i < 5; i++) q(-26 + i * 11.5, -68, 5, 13, '#ffdf9e');
    }
    ridge('#2a3988', 12, 18, 0.15, 113);
    const rnd = seeded(9);
    for (let p = L; p < R; p += (26 + rnd() * 30) * u) { const w = (22 + rnd() * 34) * u, h = (12 + rnd() * 24) * u; x.fillStyle = '#1b2768'; x.fillRect(p, G - h, w, h + 40); x.fillStyle = '#ffdf9e'; for (let a = 5 * u; a < w - 5 * u; a += 8 * u) if (rnd() > 0.45) x.fillRect(p + a, G - h + 5 * u, 3 * u, 4 * u); }
    const g = x.createLinearGradient(0, G - 6, 0, H); g.addColorStop(0, '#f6e6f1'); g.addColorStop(0.25, '#e3ebff'); g.addColorStop(1, '#c4d5fb');
    x.fillStyle = g; x.beginPath(); x.moveTo(L, H * 1.1); for (let p = L; p <= R; p += 6) x.lineTo(p, G - 4 * u + 9 * u * Math.sin((p - mid) / (190 * u))); x.lineTo(R, H * 1.1); x.fill();
  });
  paint(snow, (x) => { // the drift the numerals stand in
    const y = G + (tall ? 14 : 22) * Math.min(1, u * 1.2), g = x.createLinearGradient(0, y - 30 * u, 0, H); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#eaf1ff'); g.addColorStop(1, '#d3e0ff');
    x.shadowColor = '#ffffff'; x.shadowBlur = 16; x.fillStyle = g; x.beginPath(); x.moveTo(L, H * 1.1); for (let p = L; p <= R; p += 6) x.lineTo(p, y - 12 * u * Math.sin((p - mid) / (240 * u) + 1.3) - 5 * u * Math.sin(p / (67 * u))); x.lineTo(R, H * 1.1); x.fill();
  });
  const [pw, ph] = plane(-2.2), im = photo.material.map?.image, a = im ? im.width / im.height : 1.5;
  const s = Math.max(pw / a, ph) * 1.04; photo.scale.set(s * a, s, 1); photo.userData.h = ph;
  const [iw, ih] = plane(0); base = Math.min((ih * (ground - (tall ? 0.3 : 0.17))) / 4.5, (iw * (tall ? 0.86 : 0.8)) / 6.3);
  draw();
}
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
let sp = window.heroP || 0;
function draw(t = 0) {
  const p = sp, up = ss(0.08, 0.52, p), out = ss(0.6, 0.95, p), wob = calm.matches ? 0 : Math.sin(t * 0.45);
  photo.position.y = -(photo.userData.h * 0.52 + photo.scale.y / 2) * (1 - up);
  [[sky, 0.004], [hill, 0.014], [snow, -0.02]].forEach(([m, k]) => { m.position.x = mouse.x * k * (m.userData.w || 1) * -2; });
  sky.position.y = up * sky.userData.h * 0.055; flakes.material.opacity = 0.9 * (1 - ss(0.1, 0.45, p)); flakes.visible = p < 0.45;
  snow.position.y = -ss(0.04, 0.4, p) * snow.userData.h * 0.7; snow.visible = p < 0.42;
  if (!calm.matches) { flakes.position.y = -((t * 0.32) % 9); flakes.position.x = Math.sin(t * 0.2) * 0.3; }
  ten.scale.setScalar(base * (1 + 0.12 * up));
  ten.position.y = plane(0)[1] * (0.5 - ground + (2.12 * base) / plane(0)[1] + out * 0.95) + (calm.matches ? 0 : Math.sin(t * 0.7) * 0.05 * up);
  ten.rotation.set(0.04 + mouse.y * 0.16 + up * 0.12, -0.42 + wob * 0.12 + mouse.x * 0.7 + up * 0.85, -0.05 + out * 0.2);
  r.render(scene, cam);
}
let on = true, raf = 0;
const loop = (ms) => {
  raf = 0;
  mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06; sp += ((window.heroP || 0) - sp) * 0.14;
  draw(ms / 1000); go();
};
const go = () => { if (on && !calm.matches && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
addEventListener('hero', () => { if (calm.matches) { sp = window.heroP; draw(); } });
document.addEventListener('visibilitychange', go); calm.addEventListener('change', () => { draw(); go(); });
new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }).observe(canvas);
await document.fonts.load('600 100px Host', 'Brébeuf');
new ResizeObserver(size).observe(canvas);
size(); document.documentElement.classList.add('live'); go();
window.iceReady = true;
