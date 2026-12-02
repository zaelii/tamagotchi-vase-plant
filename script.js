(() => {
const slides = [...document.querySelectorAll('.slide')];
const stage = document.getElementById('stage');
const dotsEl = document.getElementById('dots');
let cur = 0, timers = [];

/* ---------- escala 16:9 ---------- */
function fit() {
  const s = Math.min(innerWidth / 1280, (innerHeight - 10) / 720);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

/* ---------- rosto (SVG) ---------- */
const MOODS = {
  sede:   { color:'#ef4444', label:'Com sede!' },
  neutro: { color:'#facc15', label:'Tudo bem' },
  feliz:  { color:'#4ade80', label:'Feliz!' },
  agua:   { color:'#3b82f6', label:'Água demais!' },
  bebendo:{ color:'#22d3ee', label:'Bebendo...' },
  semagua:{ color:'#a855f7', label:'Sem água?' }
};
function mouth(m) {
  switch (m) {
    case 'feliz':   return '<path d="M82 148 Q120 188 158 148" fill="none" stroke="#e8fff1" stroke-width="7" stroke-linecap="round"/>';
    case 'neutro':  return '<path d="M92 160 H148" stroke="#e8fff1" stroke-width="7" stroke-linecap="round"/>';
    case 'sede':    return '<path d="M88 170 Q120 140 152 170" fill="none" stroke="#e8fff1" stroke-width="7" stroke-linecap="round"/><path class="tear" d="M170 135 q8 14 0 20 q-8 -6 0 -20z" fill="#22d3ee"/>';
    case 'bebendo': return '<ellipse cx="120" cy="158" rx="10" ry="13" fill="#e8fff1"><animate attributeName="ry" values="13;7;13" dur=".7s" repeatCount="indefinite"/></ellipse>';
    case 'agua':    return '<ellipse cx="120" cy="165" rx="8" ry="9" fill="#e8fff1"/><path d="M72 115 q8 16 0 22 q-8 -6 0 -22z M168 115 q8 16 0 22 q-8 -6 0 -22z" fill="#60a5fa"><animateTransform attributeName="transform" type="translate" values="0 0;0 14;0 0" dur="1.2s" repeatCount="indefinite"/></path>';
    default:        return '<path d="M92 165 Q120 150 148 165" fill="none" stroke="#e8fff1" stroke-width="7" stroke-linecap="round"/>';
  }
}
function eyes(m) {
  if (m === 'bebendo') return '<path d="M80 100 q14 -16 28 0 M132 100 q14 -16 28 0" fill="none" stroke="#e8fff1" stroke-width="7" stroke-linecap="round"/>';
  const ry = m === 'sede' ? 5 : 14;
  return `<g class="eyes"><ellipse cx="94" cy="100" rx="14" ry="${ry}" fill="#e8fff1"/><ellipse cx="146" cy="100" rx="14" ry="${ry}" fill="#e8fff1"/></g>`;
}
function faceSVG(m, pct) {
  const c = MOODS[m].color, C = 2 * Math.PI * 112;
  const dash = C * (pct / 100) * .75;
  return `<svg viewBox="0 0 240 240">
    <circle cx="120" cy="120" r="118" fill="#050b08" stroke="#1d3b2d" stroke-width="3"/>
    <circle cx="120" cy="120" r="112" fill="none" stroke="#17332a" stroke-width="10" stroke-dasharray="${C*.75} ${C}" transform="rotate(135 120 120)" stroke-linecap="round"/>
    <circle class="ring" cx="120" cy="120" r="112" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${dash} ${C}" transform="rotate(135 120 120)" stroke-linecap="round" style="transition:stroke-dasharray .6s,stroke .4s"/>
    <text x="120" y="48" text-anchor="middle" fill="${c}" font-size="16" font-weight="700" font-family="monospace">${MOODS[m].label}</text>
    ${eyes(m)}${mouth(m)}
    <text x="120" y="208" text-anchor="middle" fill="#e8fff1" font-size="22" font-weight="800" font-family="monospace">${Math.round(pct)}%</text>
  </svg>`;
}
function blinkLoop(host) {
  const tick = () => {
    const e = host.querySelector('.eyes');
    if (e) { e.style.transformOrigin = '120px 100px'; e.style.transition = 'transform .08s'; e.style.transform = 'scaleY(.1)';
      setTimeout(() => { e.style.transform = 'scaleY(1)'; }, 130); }
    setTimeout(tick, 1500 + Math.random() * 3000);
  };
  setTimeout(tick, 1200);
}
const coverFace = document.getElementById('coverFace');
const endFace = document.getElementById('endFace');
coverFace.innerHTML = faceSVG('feliz', 77); blinkLoop(coverFace);
endFace.innerHTML = faceSVG('feliz', 80); blinkLoop(endFace);
const thanksFace = document.getElementById('thanksFace');
thanksFace.innerHTML = faceSVG('feliz', 80); blinkLoop(thanksFace);

/* ---------- demo do humor ---------- */
const demoFace = document.getElementById('demoFace');
const range = document.getElementById('humRange');
const humVal = document.getElementById('humVal');
const simBtn = document.getElementById('simWater');
let simming = false;
function moodOf(p) { return p < 30 ? 'sede' : p < 60 ? 'neutro' : p <= 80 ? 'feliz' : 'agua'; }
function renderDemo(p, forced) {
  const m = forced || moodOf(p);
  demoFace.innerHTML = faceSVG(m, p);
  humVal.textContent = Math.round(p);
  document.querySelectorAll('.states li').forEach(li => li.classList.toggle('cur', li.dataset.s === (m === 'semagua' ? '' : m)));
}
range.addEventListener('input', () => { if (!simming) renderDemo(+range.value); });
simBtn.addEventListener('click', () => {
  if (simming) return;
  simming = true; simBtn.disabled = true;
  let p = 0; range.value = 0; renderDemo(0);
  const id = setInterval(() => {
    p += 2; range.value = p;
    if (p >= 80) { clearInterval(id); renderDemo(80, 'feliz'); simming = false; simBtn.disabled = false; }
    else renderDemo(p, 'bebendo');
  }, 90);
  timers.push(id);
});
function initFace() { simming = false; simBtn.disabled = false; range.value = 20; renderDemo(20); }

/* ---------- gráfico do ciclo de rega ---------- */
function initCycle() {
  const svg = document.getElementById('cycleChart');
  const W = 520, H = 320, L = 50, B = 40, T = 20, R = 20;
  const pts = [[0,0],[1,26],[2,80],[3,77],[4,75]];
  const X = i => L + i * (W - L - R) / 4, Y = v => H - B - v * (H - B - T) / 100;
  let g = '';
  [0,30,60,80,100].forEach(v => {
    g += `<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===80?'#4ade80':'#25523e'}" stroke-dasharray="${v===80?'6 4':'0'}"/><text x="8" y="${Y(v)+4}">${v}%</text>`;
  });
  ['Seco','Regando','Alvo','Estável','Estável'].forEach((t,i)=> g += `<text x="${X(i)-16}" y="${H-14}">${t}</text>`);
  const d = pts.map((p,i) => `${i?'L':'M'}${X(p[0])} ${Y(p[1])}`).join(' ');
  g += `<path id="cyLine" d="${d}" fill="none" stroke="#4ade80" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  pts.forEach((p,i)=> g += `<circle class="cyDot" cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${i===2?'#facc15':'#4ade80'}" opacity="0"/>`);
  g += `<text x="${X(2)-60}" y="${Y(80)-16}" style="fill:#facc15;font-size:13px">Bomba desliga</text>`;
  svg.innerHTML = g;
  const run = () => {
    const line = document.getElementById('cyLine'), len = line.getTotalLength();
    line.style.transition = 'none'; line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
    svg.querySelectorAll('.cyDot').forEach(c => c.setAttribute('opacity', 0));
    line.getBoundingClientRect();
    line.style.transition = 'stroke-dashoffset 3s ease-in-out'; line.style.strokeDashoffset = 0;
    svg.querySelectorAll('.cyDot').forEach((c,i) => timers.push(setTimeout(() => c.setAttribute('opacity', 1), 600 + i * 600)));
  };
  document.getElementById('replayCycle').onclick = run;
  run();
}

/* ---------- osciloscópio conceitual ---------- */
let scopeRAF = 0, capOn = 0;
document.querySelectorAll('#capToggle button').forEach(b => b.onclick = () => {
  capOn = +b.dataset.cap;
  document.querySelectorAll('#capToggle button').forEach(x => x.classList.toggle('on', x === b));
});
function initScope() {
  cancelAnimationFrame(scopeRAF);
  const cv = document.getElementById('scope'), ctx = cv.getContext('2d');
  const disp = document.getElementById('miniDisp'), st = document.getElementById('mdStatus');
  const W = cv.width, H = cv.height, VMIN = 2.5, VMAX = 5.5, THR = 4.2, PERIOD = 4;
  const y = v => H - (v - VMIN) / (VMAX - VMIN) * H;
  const buf = new Array(W).fill(5);
  let t0 = performance.now(), last = 0;
  const loop = now => {
    const t = (now - t0) / 1000, ph = t % PERIOD;
    let v = 5;
    const depth = capOn ? 0.35 : 1.1, tau = capOn ? .08 : .25;
    if (ph > 1) { const dt = ph - 1; v = 5 - depth * Math.exp(-dt / tau) * (dt < .02 ? dt / .02 : 1); v += (Math.random() - .5) * (capOn ? .03 : .12) * Math.exp(-dt / 1); }
    else v += (Math.random() - .5) * .02;
    buf.push(v); buf.shift();
    ctx.fillStyle = '#06110c'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#123325'; ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 6); ctx.lineTo(W, i * H / 6); ctx.stroke(); }
    ctx.strokeStyle = '#ef4444'; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(0, y(THR)); ctx.lineTo(W, y(THR)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ef4444'; ctx.font = '12px monospace'; ctx.fillText('limite de falha do display (ilustrativo)', 8, y(THR) - 6);
    ctx.fillStyle = '#9fc7b3'; ctx.fillText('5 V', 8, y(5) - 5);
    ctx.strokeStyle = capOn ? '#4ade80' : '#facc15'; ctx.lineWidth = 3; ctx.beginPath();
    buf.forEach((b, i) => i ? ctx.lineTo(i, y(b)) : ctx.moveTo(i, y(b))); ctx.stroke();
    if (ph > 1 && ph < 1.4) { ctx.fillStyle = '#22d3ee'; ctx.fillText('⚡ bomba liga', 10, 20); }
    const fail = Math.min(...buf.slice(-120)) < THR && ph < 2.5;
    disp.classList.toggle('glitch', fail); st.textContent = fail ? 'FALHA' : 'OK';
    scopeRAF = requestAnimationFrame(loop);
  };
  scopeRAF = requestAnimationFrame(loop);
}

/* ---------- equação ---------- */
function setCap(c) {
  const dv = 0.5 * 0.001 / (c * 1e-6);
  document.getElementById('dv').textContent = dv.toFixed(2).replace('.', ',');
  document.getElementById('gFill').style.width = Math.min(100, dv / 2.5 * 100) + '%';
  document.querySelectorAll('#capChips button').forEach(b => b.classList.toggle('on', +b.dataset.c === c));
}
document.querySelectorAll('#capChips button').forEach(b => b.onclick = () => setCap(+b.dataset.c));
function initEq() { document.getElementById('gFill').style.width = '0'; setTimeout(() => setCap(1000), 700); }

/* ---------- barras e contadores ---------- */
function runCounters(sl) {
  sl.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', start = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - start - 500) / dur);
      if (k < 0) return requestAnimationFrame(step);
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = pre + '0' + suf; requestAnimationFrame(step);
  });
}
function initBars(sl) {
  sl.querySelectorAll('.fill').forEach(f => { f.style.transition = 'none'; f.style.width = '0'; f.getBoundingClientRect(); f.style.transition = ''; setTimeout(() => f.style.width = f.dataset.w + '%', 30); });
}

/* ---------- confete ---------- */
let confRAF = 0;
function stopConfetti() { cancelAnimationFrame(confRAF); const c = document.getElementById('confetti'); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
function startConfetti() {
  const c = document.getElementById('confetti'), x = c.getContext('2d');
  const cols = ['#4ade80', '#22d3ee', '#facc15', '#bef264', '#f472b6'];
  const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * 1280, y: -Math.random() * 700, r: 5 + Math.random() * 7, vy: 1.5 + Math.random() * 3, vx: Math.random() * 2 - 1, a: Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
  const t0 = performance.now();
  const f = now => {
    x.clearRect(0, 0, 1280, 720);
    ps.forEach(p => { p.y += p.vy; p.x += p.vx + Math.sin(p.a += .05); if (p.y > 740) { if (now - t0 > 6000) return; p.y = -10; }
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    confRAF = requestAnimationFrame(f);
  };
  confRAF = requestAnimationFrame(f);
}

/* numeração automática dos títulos */
slides.forEach((s, i) => { const n = s.querySelector('.num'); if (n) n.textContent = String(i).padStart(2, '0'); });

/* ---------- navegação ---------- */
slides.forEach((_, i) => { const d = document.createElement('i'); d.onclick = () => go(i); dotsEl.appendChild(d); });
function go(n) {
  n = Math.max(0, Math.min(slides.length - 1, n));
  const dir = n >= cur ? 'next' : 'prev';
  timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
  cancelAnimationFrame(scopeRAF);
  slides[cur].classList.remove('active');
  cur = n;
  const sl = slides[cur];
  // reinicia animações de entrada
  sl.querySelectorAll('.a').forEach(e => { e.style.animation = 'none'; e.getBoundingClientRect(); e.style.animation = ''; });
  sl.classList.remove('enter-next','enter-prev'); sl.getBoundingClientRect();
  sl.classList.add('active','enter-' + dir);
  stopConfetti(); if (sl.classList.contains('thanks-slide')) startConfetti();
  runCounters(sl);
  const init = sl.dataset.init;
  if (init === 'face') initFace();
  if (init === 'cycle') initCycle();
  if (init === 'scope') initScope();
  if (init === 'eq') initEq();
  if (init === 'bars') initBars(sl);
  [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === cur));
  document.querySelector('#progress div').style.width = (cur + 1) / slides.length * 100 + '%';
  history.replaceState(null, '', '#' + (cur + 1));
}
document.getElementById('next').onclick = () => go(cur + 1);
document.getElementById('prev').onclick = () => go(cur - 1);
document.getElementById('fs').onclick = toggleFS;
function toggleFS() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) e.target.blur();
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length - 1);
  else if (e.key.toLowerCase() === 'f') toggleFS();
});
let tx = 0;
addEventListener('touchstart', e => tx = e.touches[0].clientX);
addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); });

go((parseInt(location.hash.slice(1)) || 1) - 1);
})();

