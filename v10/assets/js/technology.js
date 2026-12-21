(function(){
/* Технологія: зразок у 3D, акустика кімнати, хвиляста стеля. Сцени підключає src/ui/tech.js, коли до них догортали. */
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); this.state = { aw: 0.8 }; }
componentDidMount() { setTimeout(() => this.acouInit(), 60); }
componentWillUnmount() { if (this.acOff) this.acOff(); }
acouInit() {
/* «Фізика тиші». Розріз кімнати: WebGL2 рахує хвильове рівняння (FDTD) на сітці повітря. Стіни й підлога майже
   все відбивають, а шар панелей під стелею гасить хвилю тим сильніше, чим більший αw. Тобто різниця між бетоном
   і HERADESIGN не намальована, а порахована. Клік у кімнаті запускає звук із цієї точки.
   Графік під розрізом — затухання за Себіном для умовного офісу 10 × 8 × 3,2 м. Без WebGL2 лишається статичний кадр. */
const stage = document.querySelector('.acs'), cv = stage && stage.querySelector('.acv');
if (!cv) return;
if (window.__acOff) window.__acOff();
const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const AWv = () => Math.max(0, Math.min(1, Number(this.state.aw) || 0));
/* фактура в смузі панелей для кожної конструкції; у голому бетоні панелей немає */
const MAT = (aw) => aw < .01 ? '' : aw < .5 ? 'plano' : aw < .7 ? 'macro' : 'fine';
/* розріз у частках полотна (y донизу) */
const G = { slab: 0.075, plen: 0.135, band: 0.2, floor: 0.885, wall: 0.022 };
const lbl = (k) => stage.querySelector('.acl-' + k);
const S = { src: [0.2, 0.7], ear: [0.8, 0.66], t: 0, next: 0, raf: 0, vis: false, last: 0, slow: 0, steps: 8, run: true, shown: -1 };
const place = () => {
  const p = (el, x, y) => { if (el) { el.style.left = (x * 100).toFixed(2) + '%'; el.style.top = (y * 100).toFixed(2) + '%'; } };
  p(lbl('src'), S.src[0], S.src[1]); p(lbl('ear'), S.ear[0], S.ear[1]);
};
place();

/* ---------- велике число відлуння (Себін, умовний офіс 10 × 8 × 3,2 м) плавно перелічується разом зі зміною стелі ---------- */
const room = { V: 10 * 8 * 3.2, Sc: 80, Sf: 80, Sw: 2 * (10 + 8) * 3.2 };
const rt = (aw) => 0.161 * room.V / (room.Sc * Math.max(aw, 0.02) + room.Sf * 0.03 + room.Sw * 0.05);
const f1 = (x) => x.toFixed(1).replace('.', ',');
const gS = { rt: rt(AWv()), raf: 0 };
const big = () => document.querySelector('.acbig');
const animGraph = () => {
  const to = rt(AWv()); if (gS.raf) cancelAnimationFrame(gS.raf);
  if (calm) { gS.rt = to; const el = big(); if (el) el.textContent = f1(to); return; }
  const from = gS.rt, t0 = performance.now();
  const f = (now) => { const k = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - k, 3); gS.rt = from + (to - from) * e; const el = big(); if (el) el.textContent = f1(gS.rt); gS.raf = k < 1 ? requestAnimationFrame(f) : 0; };
  gS.raf = requestAnimationFrame(f);
};

/* ---------- сцена ---------- */
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
const fail = () => { stage.classList.add('acs-still'); };
if (!gl || !gl.getExtension('EXT_color_buffer_float')) { fail(); this.acOff = window.__acOff = () => {}; this.acAw = animGraph; return; }
const FLIN = !!gl.getExtension('OES_texture_float_linear');
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const prog = (fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
/* крок хвилі: r = u(t), g = u(t-1); краї текстури — жорсткі стіни (дзеркальна умова) */
const FS_STEP = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D s; uniform vec2 px; uniform float c2, aw, band, air; uniform vec2 src; uniform float amp;
void main(){
  vec2 st = texture(s, v).rg; float u = st.r, up = st.g;
  float e4 = texture(s, v - vec2(px.x, 0.)).r + texture(s, v + vec2(px.x, 0.)).r + texture(s, v - vec2(0., px.y)).r + texture(s, v + vec2(0., px.y)).r;
  float d4 = texture(s, v + px).r + texture(s, v - px).r + texture(s, v + vec2(px.x, -px.y)).r + texture(s, v + vec2(-px.x, px.y)).r;
  float l = (4. * e4 + d4 - 20. * u) / 6.;                       /* ізотропний лапласіан: фронт круглий, без «квадратів» */
  float d = clamp((v.y - (1. - band)) / band, 0., 1.);          /* 0 під панелями → 1 біля плити */
  float sig = air + aw * aw * .32 * d * d + aw * .05 * d;
  float n = (2. * u - (1. - sig) * up + c2 * l) / (1. + sig);
  vec2 q = (v - src) / px; n += amp * exp(-dot(q, q) / 9.);
  o = vec4(n, u, 0., 1.);
}`;
/* картинка: бетонна плита, простір над стелею з підвісами, панелі з фактурою, повітря з хвилею, підлога, стіни в розрізі */
const FS_DRAW = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D s, tc, ta, tb; uniform float mixb, pan, aw, aspect, gain; uniform vec4 geo; uniform float wall; uniform vec2 ear; uniform float hear;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
const vec3 WARM = vec3(.93, .74, .42);
/* Розріз спокійний: плита й стіни тьмяним бетоном, повітря майже чорне, хвиля — тонкі теплі фронти одного кольору.
   Без бліків, ореолів, зерна й віньєтки: видно лише те, що рахує симуляція. */
void main(){
  vec2 p = vec2(v.x, 1. - v.y);
  float slab = geo.x, plen = geo.y, band = geo.z, fl = geo.w;
  vec3 conc = lin(texture(tc, vec2(p.x * aspect, p.y) * 1.6).rgb);
  vec3 col;
  float inX = step(wall, p.x) * step(p.x, 1. - wall);
  if (p.y < slab || inX < .5 || p.y > fl) {
    float l = dot(conc, vec3(.2126, .7152, .0722));
    col = lin(vec3(.085, .15, .125)) * mix(.82, 1.12, smoothstep(.05, .45, l));
    float edge = inX < .5 ? min(abs(p.x - wall), abs(p.x - (1. - wall))) : (p.y < slab ? abs(p.y - slab) : abs(p.y - fl));
    col *= .75 + .25 * smoothstep(0., .01, edge);
  } else if (p.y < plen) {
    col = vec3(.006, .02, .014);
    float hx = fract(p.x * 7. + .5); col += vec3(.11, .1, .085) * pan * (1. - smoothstep(0., .0022 * 7., abs(hx - .5)));
  } else {
    float sy = 1. - (p.y - plen) / (fl - plen), sx = (p.x - wall) / (1. - 2. * wall);
    float u = texture(s, vec2(sx, sy)).r * gain;
    float a = smoothstep(.1, .8, abs(u) * .9); a *= a;
    col = lin(vec3(.075, .14, .12));
    /* тонкі фронти плюс ледь помітне поле відлуння: у бетоні кімната ще довго «звучить», під панелями поле гасне за мить */
    float f = 1. - exp(-abs(u) * 2.6);
    col += lin(WARM) * (a * (u > 0. ? 1.6 : .22) + .14 * f * f * (1. - smoothstep(.22, .6, abs(u) * .9)));
    if (p.y < band) {
      /* панелі: фактура матеріалу, вузькі шви між плитами, тонка світла кромка знизу */
      vec2 mu = vec2(p.x * aspect, p.y - plen) * 2.4;
      vec3 m = mix(lin(texture(ta, mu).rgb), lin(texture(tb, mu).rgb), mixb);
      float k = fract(p.x * 6.), gap = smoothstep(0., .02, k) * smoothstep(0., .02, 1. - k);
      vec3 pc = m * mix(.4, 1., gap) * .6 + lin(WARM) * smoothstep(band - .005, band, p.y) * .3;
      col = mix(col, pc, pan * (.86 - .3 * a * (1. - aw)));
    } else col *= 1. - .22 * pan * exp(-(p.y - band) * 60.);
  }
  col = col / (1. + col * .5) * 1.2;
  o = vec4(pow(max(col, 0.), vec3(1. / 2.2)), 1.);
}`;
let P1, P2;
try { P1 = prog(FS_STEP); P2 = prog(FS_DRAW); } catch (e) { console.warn(e); fail(); this.acOff = window.__acOff = () => {}; this.acAw = animGraph; return; }
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
for (const P of [P1, P2]) { const l = gl.getAttribLocation(P.p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
const narrow = () => cv.clientWidth < 600;
let SW = 0, SH = 0, tex = [], fbo = [], cur = 0;
const mkSim = () => {
  const r = cv.getBoundingClientRect(); const aspect = (r.width * (1 - 2 * G.wall)) / Math.max(1, r.height * (G.floor - G.plen));
  SW = narrow() ? 170 : 300; SH = Math.max(60, Math.round(SW / aspect));
  tex.forEach((t) => gl.deleteTexture(t)); fbo.forEach((f) => gl.deleteFramebuffer(f)); tex = []; fbo = [];
  for (let i = 0; i < 2; i++) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, SW, SH, 0, gl.RG, gl.FLOAT, null);
    const fl = FLIN ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); tex.push(t); fbo.push(f);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo');
  S.next = 0; S.t = 0;
};
/* фактури: бетон і пять матеріалів панелей */
const TX = {}, base = 'assets/tex/';
const loadTex = (name) => new Promise((res) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([120, 118, 112, 255])); TX[name] = t;
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); res(); if (!S.raf) frame(); };
  im.onerror = () => res(); im.src = base + name + '-s.webp';
});
['concrete', 'plano', 'macro', 'fine'].forEach(loadTex);
/* зміна стелі: фактура й самі панелі плавно перетікають за 0,45 с */
const X = { a: MAT(AWv()), b: MAT(AWv()), t: 0 };
const swap = () => { const to = MAT(AWv()); if (to === X.b) return; X.a = X.b; X.b = to; X.t = calm ? -1e9 : performance.now(); };
const mixNow = () => Math.min(1, Math.max(0, (performance.now() - X.t) / 450));
const resize = () => {
  const r = cv.getBoundingClientRect(), d = Math.min(narrow() ? 1.5 : 2, window.devicePixelRatio || 1);
  const w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width === w && cv.height === h) return false;
  cv.width = w; cv.height = h; mkSim(); return true;
};
const PULSE = 2.9;
const inAir = (x, y) => x > G.wall + .02 && x < 1 - G.wall - .02 && y > G.band + .03 && y < G.floor - .03;
const toSim = (x, y) => [(x - G.wall) / (1 - 2 * G.wall), 1 - (y - G.plen) / (G.floor - G.plen)];
let drive = 0; const DR = 22;
const sim = (n) => {
  gl.useProgram(P1.p); gl.viewport(0, 0, SW, SH);
  const aw = AWv(), bandFrac = (G.band - G.plen) / (G.floor - G.plen);
  gl.uniform2f(P1.u.px, 1 / SW, 1 / SH); gl.uniform1f(P1.u.c2, 0.25); gl.uniform1f(P1.u.aw, aw); gl.uniform1f(P1.u.band, bandFrac); gl.uniform1f(P1.u.air, 0.0024);
  const sp = toSim(S.src[0], S.src[1]); gl.uniform2f(P1.u.src, sp[0], sp[1]); gl.uniform1i(P1.u.s, 0); gl.activeTexture(gl.TEXTURE0);
  for (let i = 0; i < n; i++) {
    /* імпульс Рікера ~14 кроків: чистий короткий «клац» без хвоста */
    let amp = 0; if (drive > 0) { const k = (DR - drive) / DR * 2 - 1, x = k * 2.4; amp = (1 - 2 * x * x) * Math.exp(-x * x) * 0.5; drive--; }
    gl.uniform1f(P1.u.amp, amp);
    gl.bindTexture(gl.TEXTURE_2D, tex[cur]); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - cur]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cur = 1 - cur;
  }
};
/* слухач: коли до нього доходить пряма хвиля і перші відбиття (стіни, підлога, стеля з 1 − αw), кільце спалахує.
   Час приходу рахується з тієї ж швидкості, що й сітка (0,5 клітинки за крок), тож збігається з картинкою. */
let hear = 0, k0 = 0;
const arrivals = () => {
  const sx = (S.src[0] - G.wall) / (1 - 2 * G.wall) * SW, sy = (S.src[1] - G.plen) / (G.floor - G.plen) * SH;
  const ex = (S.ear[0] - G.wall) / (1 - 2 * G.wall) * SW, ey = (S.ear[1] - G.plen) / (G.floor - G.plen) * SH, aw = AWv();
  const top = (G.band - G.plen) / (G.floor - G.plen) * SH;
  const im = [[sx, sy, 1], [-sx, sy, .9], [2 * SW - sx, sy, .9], [sx, 2 * SH - sy, .9], [sx, 2 * top - sy, 1 - aw]];
  return im.map(([x, y, e]) => { const d = Math.hypot(ex - x, ey - y); return [d / 0.5, e / Math.sqrt(1 + d / 40)]; });
};
let ARR = [];
const read = (n) => { const k1 = k0 + n; let h = 0; for (const [at, e] of ARR) if (at >= k0 && at < k1 + 6) h += e; hear = Math.max(hear * 0.88, Math.min(1, h * 1.4)); k0 = k1; };
const draw = () => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P2.p);
  const aw = AWv(), k = mixNow(), e = k * k * (3 - 2 * k), ta = X.a || X.b || 'fine', tb = X.b || X.a || 'fine';
  const bind = (unit, t, name) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P2.u[name], unit); };
  bind(0, tex[cur], 's'); bind(1, TX.concrete, 'tc'); bind(2, TX[ta], 'ta'); bind(3, TX[tb], 'tb'); gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(P2.u.mixb, e); gl.uniform1f(P2.u.pan, (X.a ? 1 - e : 0) + (X.b ? e : 0)); gl.uniform1f(P2.u.aw, aw); gl.uniform1f(P2.u.aspect, cv.width / cv.height); gl.uniform1f(P2.u.gain, 2.0);
  gl.uniform4f(P2.u.geo, G.slab, G.plen, G.band, G.floor); gl.uniform1f(P2.u.wall, G.wall); gl.uniform2f(P2.u.ear, S.ear[0], S.ear[1]); gl.uniform1f(P2.u.hear, hear);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};
const pulse = () => { drive = DR; k0 = 0; ARR = arrivals(); };
try { resize(); } catch (e) { fail(); return; }
let fr = 0;
const frame = (ts) => {
  if (resize()) fr = 0;
  if (!calm && S.run) {
    const dt = S.last ? Math.min(0.05, (ts - S.last) / 1000) : 1 / 60; S.last = ts || 0; S.t += dt;
    if (S.t >= S.next) { pulse(); S.next = S.t + PULSE; }
    const t0 = performance.now(); sim(S.steps); read(S.steps); draw();
    const cost = performance.now() - t0; S.slow = S.slow * 0.92 + cost * 0.08; if (S.slow > 22 && S.steps > 4) { S.steps--; S.slow = 12; }
  } else draw();
  S.raf = S.vis && !calm ? requestAnimationFrame(frame) : 0; if (!S.raf) S.last = 0;
};
/* спокійний режим: один усталений кадр, перераховується, коли змінюють αw */
const still = () => { mkSim(); pulse(); sim(330); hear = 0; draw(); };
if (calm) still();
const io = new IntersectionObserver((en) => { S.vis = en[0].isIntersecting; if (S.vis && !S.raf && !calm) S.raf = requestAnimationFrame(frame); }, { rootMargin: '60% 0px' });
io.observe(stage);
const vis = () => { if (document.hidden && S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; S.last = 0; } else if (!document.hidden && S.vis && !S.raf && !calm) S.raf = requestAnimationFrame(frame); };
document.addEventListener('visibilitychange', vis);
/* клік або дотик: новий звук із цієї точки */
const tap = (e) => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (!inAir(x, y)) return; S.src = [x, y]; place(); pulse(); S.next = S.t + PULSE;
  stage.classList.add('acs-used'); if (calm) still();
};
cv.addEventListener('pointerdown', tap);
const rs = () => { if (!S.raf) { try { resize(); } catch (e) {} if (calm) still(); else draw(); } };
window.addEventListener('resize', rs);
this.acAw = () => { swap(); animGraph(); if (calm) still(); else if (!S.raf) { const t = () => { draw(); if (mixNow() < 1) requestAnimationFrame(t); }; t(); } };
this.acOff = window.__acOff = () => { io.disconnect(); window.removeEventListener('resize', rs); document.removeEventListener('visibilitychange', vis); cv.removeEventListener('pointerdown', tap); if (S.raf) cancelAnimationFrame(S.raf); };
}
renderVals() {
const s = this.state;
const AW = [['c', 'Бетон', 0, 0, 'Стеля без панелей: звук довго відбивається від бетону'],
  ['p', 'Plano', 0.35, 1022, 'HERADESIGN Plano 25 мм · αw 0,35 за паспортом'],
  ['m', 'Macro', 0.65, 1020, 'HERADESIGN Macro 25 мм · αw 0,65 за паспортом'],
  ['f', 'Fine 25', 0.75, 1019, 'HERADESIGN Fine 25 мм, вата 50 мм · αw 0,75 за паспортом'],
  ['F', 'Fine 35', 0.8, 1019, 'HERADESIGN Fine 35 мм, вата 50 мм · αw 0,80 за паспортом']];
const ua = (x) => x.toFixed(2).replace('.', ','), ua1 = (x) => x.toFixed(1).replace('.', ',');
const rtOf = (aw) => 0.161 * 256 / (80 * Math.max(aw, 0.02) + 80 * 0.03 + 115.2 * 0.05);
if (this._aw !== s.aw) { const first = this._aw === undefined; this._aw = s.aw; if (!first && this.acAw) setTimeout(() => this.acAw && this.acAw(), 0); }
const hit = AW.find((a) => Math.abs(a[2] - s.aw) < 0.001) || AW[4];
return {
  aws: AW.map((a) => ({ k: a[0], n: a[1], rt: ua1(rtOf(a[2])), on: hit === a, set: () => this.setState({ aw: a[2] }) })),
  awI: AW.indexOf(hit), awLine: hit[4], awPid: hit[3] || '', rtText: ua1(rtOf(s.aw)),
};
}
}

DC.register("Page",Component);DC.template("Page", `
<div class="pg">
<dc-import name="Header" cur="tech"></dc-import><main id="main" tabindex="-1">
<div class="wrap">
<header class="gr th"><h1>Технологія</h1><p>Три моделі за розмірами з каталогу: зразок, який можна повернути, кімната, де видно звукову хвилю, і стеля на гнучкій траверсі.</p></header>

<section class="lab" id="lab" data-keep aria-labelledby="labh">
<div class="st"><span><b></b>Зразок</span><h2 id="labh">Профілі, комірки й фактури зблизька</h2></div>
<div class="gr labw">
<div class="labs"><canvas class="stage" tabindex="0" role="img" aria-label="Тривимірний зразок. Стрілки обертають, плюс і мінус змінюють масштаб"></canvas><div class="labn"><b></b><b></b></div>
<div class="labz"><button type="button" data-z="out" aria-label="Віддалити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12"></path></svg></button><button type="button" data-z="in" aria-label="Наблизити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M9 3v12"></path></svg></button><button type="button" data-z="re" aria-label="Повернути початковий вигляд"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 6.5A6 6 0 1 1 3 10M4 2.5v4h4"></path></svg></button></div></div>
<div class="labp">
<div class="labt" role="tablist" aria-label="Матеріал"></div>
<div class="labo"></div>
<div class="labi"><ul></ul><button type="button" class="b labq"><span class="rl"><span>Додати в запит</span></span></button><div class="acts"><a class="tl labl" href="product-1005.html">Сторінка товару</a><button type="button" class="tl labc" aria-pressed="false"><span class="rl"><span>Порівняти</span></span></button></div></div>
</div>
<p class="demo">Потягніть зразок, щоб повернути. Модель демонстраційна, колір на екрані орієнтовний.</p>
</div>
</section>

<section class="aco sec" id="acoustics" aria-labelledby="acoh">
<div class="st"><span><b></b>Акустика</span><h2 id="acoh">Як стеля гасить відлуння</h2><a class="lk" href="assets/docs/heradesign-fine-datasheet.pdf" target="_blank" rel="noopener">Паспорт Fine, PDF</a></div>
<div class="gr"><p class="lead">Бетон і скло відбивають звук, тож він довго ходить приміщенням. Панелі на стелі забирають частину енергії кожної хвилі. Цю здатність позначають αw: від 0, коли все відбивається, до 1, коли все поглинається.</p></div>
<figure class="aci">
<div class="acs" data-keep><canvas class="acv" aria-label="Розріз кімнати: звукова хвиля відбивається від стін і гасне в панелях стелі"></canvas>
<div class="acr"><p class="acrk">Відлуння</p><p class="acrv"><span class="num acbig">{{rtText}}</span><small>с</small></p></div></div>
<fieldset class="acsg"><legend class="vh">Стеля в кімнаті</legend>
<div class="acsg-r"><sc-for list="{{aws}}" as="a"><label class="acsg-o"><input type="radio" name="aw" value="{{a.k}}" checked="{{a.on}}" onChange="{{a.set}}"><span class="acsg-n">{{a.n}}</span><span class="acsg-v num">{{a.rt}} с</span></label></sc-for></div>
</fieldset>
<p class="acd" aria-live="polite"><span>{{awLine}}</span><sc-if value="{{awPid}}"><a class="tl" href="product-{{awPid}}.html">Сторінка товару</a></sc-if></p>
<figcaption>Ілюстративна модель за формулою Себіна: приміщення 10 × 8 × 3,2 м, уся стеля в панелях, стіни бетонні (α 0,05), підлога 0,03, без меблів і людей. αw — одне число для всіх частот, тож це наближення; значення взято з паспортів HERADESIGN. Для вашого приміщення потрібен акустичний розрахунок.</figcaption>
</figure>
</section>

<section class="wav sec" data-keep aria-labelledby="wavh">
<div class="st"><span><b></b>Форма</span><h2 id="wavh">Хвиляста стеля з прямих рейок</h2><a class="lk" href="product-1010.html" data-pid="1010">Гнучка траверса</a></div>
<div class="gr"><p class="lead">Траверсу KRAFT вигинають просто на обʼєкті, а прямі рейки повторюють її лінію. Проведіть по стелі курсором або пальцем.</p></div>
<div class="wavs"><canvas class="stage" aria-hidden="true"></canvas></div>
<p class="demo">Демонстраційна модель. Рейка на ній: <a class="lnk" href="product-1005.html" data-pid="1005">KRAFT³</a></p>
</section>
</div>
</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
