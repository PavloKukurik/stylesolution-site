(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { pk: 'all', aw: 0.8, tick: 0, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {}, sent: null, busy: false, reached: false };
}
componentDidMount() {
this.sync = () => this.setState({ tick: this.state.tick + 1 });
window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync);
setTimeout(() => this.acouInit(), 60);
}
componentWillUnmount() { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); if (this.acOff) this.acOff(); }
acouInit() {
/* «Фізика тиші». Розріз кімнати: WebGL2 рахує хвильове рівняння (FDTD) на сітці повітря. Стіни й підлога майже
   все відбивають, а шар панелей під стелею гасить хвилю тим сильніше, чим більший αw. Тобто різниця між бетоном
   і HERADESIGN не намальована, а порахована. Клік у кімнаті запускає звук із цієї точки.
   Графік під розрізом — затухання за Себіном для умовного офісу 10 × 8 × 3,2 м. Без WebGL2 лишається статичний кадр. */
const stage = document.querySelector('.acs'), cv = stage && stage.querySelector('.acv'), gcv = document.querySelector('.acgv');
if (!cv || !gcv) return;
if (window.__acOff) window.__acOff();
const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const AWv = () => Math.max(0, Math.min(1, Number(this.state.aw) || 0));
const PRE = [[0, 'concrete'], [0.35, 'micro'], [0.65, 'macro'], [0.75, 'fine'], [0.85, 'fine'], [1, 'superfine']];
/* розріз у частках полотна (y донизу) */
const G = { slab: 0.075, plen: 0.135, band: 0.2, floor: 0.885, wall: 0.022 };
const lbl = (k) => stage.querySelector('.acl-' + k);
const S = { src: [0.2, 0.7], ear: [0.8, 0.66], t: 0, next: 0, raf: 0, vis: false, last: 0, slow: 0, steps: 8, run: true, shown: -1 };
const place = () => {
  const p = (el, x, y) => { if (el) { el.style.left = (x * 100).toFixed(2) + '%'; el.style.top = (y * 100).toFixed(2) + '%'; } };
  p(lbl('src'), S.src[0], S.src[1]); p(lbl('ear'), S.ear[0], S.ear[1]);
};
place();

/* ---------- графік: затухання в дБ (Себін) ---------- */
const room = { V: 10 * 8 * 3.2, Sc: 80, Sf: 80, Sw: 2 * (10 + 8) * 3.2 };
const rt = (aw) => 0.161 * room.V / (room.Sc * Math.max(aw, 0.02) + room.Sf * 0.03 + room.Sw * 0.05);
const gS = { d: 1, w: 0, h: 0, rt: rt(AWv()), raf: 0 };
const drawGraph = () => {
  const r = gcv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width) return;
  if (gS.w !== r.width || gS.h !== r.height || gS.d !== d) { gS.w = r.width; gS.h = r.height; gS.d = d; gcv.width = Math.round(r.width * d); gcv.height = Math.round(r.height * d); }
  const c = gcv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); const W = gS.w, H = gS.h;
  c.clearRect(0, 0, W, H);
  const padL = 40, padB = 26, padT = 10, T = 5, X = (t) => padL + (W - padL - 8) * t / T, Y = (db) => padT + (H - padT - padB) * (-db / 60);
  c.font = '12px "Fixel Text", system-ui, sans-serif'; c.textBaseline = 'middle';
  /* сітка */
  c.strokeStyle = 'rgba(245,244,240,.1)'; c.lineWidth = 1; c.fillStyle = 'rgba(232,226,214,.58)'; c.textAlign = 'right';
  for (const db of [0, -20, -40, -60]) { const y = Math.round(Y(db)) + .5; c.beginPath(); c.moveTo(padL, y); c.lineTo(W - 8, y); c.stroke(); c.fillText(db + ' дБ', padL - 6, y); }
  c.textAlign = 'center'; c.textBaseline = 'top';
  for (let t = 0; t <= T; t++) c.fillText(t + ' с', X(t), H - padB + 8);
  /* еталон: голий бетон */
  const r0 = rt(0);
  c.strokeStyle = 'rgba(232,226,214,.42)'; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(Math.min(T, r0)), Y(-60 * Math.min(T, r0) / r0)); c.stroke(); c.setLineDash([]);
  /* поточна стеля: площа під кривою затухання й сама крива */
  const R = gS.rt, te = Math.min(T, R), grad = c.createLinearGradient(0, Y(0), 0, Y(-60));
  grad.addColorStop(0, 'rgba(195,164,117,.5)'); grad.addColorStop(1, 'rgba(195,164,117,.06)');
  /* що чує слухач: рівень звуку після імпульсу. Ранні відбиття дають піки, далі дифузний хвіст із нерівною
     обвідною, як на виміряній кривій. Шум детермінований за часом, тому під час анімації не мерехтить. */
  const tw = Math.min(T, R * 1.08), span = W - padL - 8, hz = (k) => { const h = Math.sin(k * 12.9898) * 43758.5453; return h - Math.floor(h); };
  c.beginPath(); c.moveTo(X(0), Y(-60));
  for (let px = 0, end = X(tw) - X(0); px <= end; px += 1.5) { const t = px / span * T, k = Math.floor(t * 700), n = hz(k);
    let db = -60 * t / R - n * 8 + (t > .012 && t < .09 && hz(k + 7) > .78 ? 6 : 0); c.lineTo(X(t), Y(Math.max(-60, Math.min(0, db)))); }
  c.lineTo(X(tw), Y(-60)); c.closePath(); c.fillStyle = grad; c.fill();
  c.strokeStyle = '#C3A475'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(te), Y(-60 * te / R)); c.stroke();
  /* позначки RT60 */
  const mark = (t, txt, col, up) => { if (t > T) return; const x = X(t); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(-60)); c.lineTo(x, Y(-60) - 10); c.stroke(); c.fillStyle = col; c.textAlign = up ? 'right' : 'left'; c.textBaseline = 'bottom'; c.fillText(txt, x + (up ? -6 : 6), Y(-60) - 2); };
  mark(R, 'RT60 ' + R.toFixed(1).replace('.', ',') + ' с', '#C3A475', R > 3.4);
  mark(r0, 'бетон ' + r0.toFixed(1).replace('.', ',') + ' с', 'rgba(232,226,214,.7)', true);
};
const animGraph = () => {
  const to = rt(AWv()); if (gS.raf) cancelAnimationFrame(gS.raf);
  if (calm) { gS.rt = to; drawGraph(); return; }
  const from = gS.rt, t0 = performance.now();
  const f = (now) => { const k = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - k, 3); gS.rt = from + (to - from) * e; drawGraph(); gS.raf = k < 1 ? requestAnimationFrame(f) : 0; };
  gS.raf = requestAnimationFrame(f);
};
drawGraph();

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
uniform sampler2D s, tc, ta, tb; uniform float mixb, aw, aspect, gain, time; uniform vec4 geo; uniform float wall; uniform vec2 ear; uniform float hear; uniform vec2 spx;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float h12(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
const vec3 WARM = vec3(.96, .70, .38), COOL = vec3(.42, .55, .62);
void main(){
  vec2 p = vec2(v.x, 1. - v.y);                               /* y донизу, як у CSS */
  float slab = geo.x, plen = geo.y, band = geo.z, fl = geo.w;
  vec2 tu = vec2(p.x * aspect, p.y) * 1.6;
  vec3 conc = lin(texture(tc, tu).rgb) * .82;
  vec3 col;
  float inX = step(wall, p.x) * step(p.x, 1. - wall);
  if (p.y < slab || inX < .5 || p.y > fl) {
    col = mix(conc, vec3(dot(conc, vec3(.33))), .5) * (p.y > fl ? .2 : .23);
    float edge = inX < .5 ? min(abs(p.x - wall), abs(p.x - (1. - wall))) : (p.y < slab ? abs(p.y - slab) : abs(p.y - fl));
    col *= .72 + .28 * smoothstep(0., .012, edge);               /* темніший край зрізу */
  } else if (p.y < plen) {
    col = vec3(.012, .012, .011);                                /* порожнина над стелею */
    float hx = fract(p.x * 7. + .5); col += vec3(.12, .11, .09) * (1. - smoothstep(0., .0025 * 7., abs(hx - .5))) * step(.0, p.y - slab);
    col *= .8 + .2 * smoothstep(slab, plen, p.y);
  } else {
    /* поле хвилі (у текстурі симуляції y вгору, панелі — верхня смуга) */
    float sy = 1. - (p.y - plen) / (fl - plen);
    float sx = (p.x - wall) / (1. - 2. * wall);
    vec2 sv = vec2(sx, sy);
    float u = texture(s, sv).r * gain;
    /* рельєф хвилі: нормаль із градієнта поля, фронт читається як світло на рідкій поверхні */
    float ux = (texture(s, sv + vec2(spx.x, 0.)).r - texture(s, sv - vec2(spx.x, 0.)).r) * gain;
    float uy = (texture(s, sv + vec2(0., spx.y)).r - texture(s, sv - vec2(0., spx.y)).r) * gain;
    vec3 nr = normalize(vec3(-ux * 5., -uy * 5., 1.));
    vec3 L = normalize(vec3(-.35, .55, .76));
    float spec = pow(max(dot(reflect(-L, nr), vec3(0., 0., 1.)), 0.), 40.);
    /* ореол: м'яке розмиття енергії навколо фронту */
    float bl = 0.;
    for (int i = 0; i < 12; i++) { float an = float(i) * 2.39996, rr = 2. + float(i) * .55; bl += abs(texture(s, sv + vec2(cos(an), sin(an)) * spx * rr).r); }
    bl *= gain / 12.;
    float a = 1. - exp(-abs(u) * 2.6); a *= a * smoothstep(.05, .2, abs(u));
    float depth = smoothstep(plen, fl, p.y);
    /* кімната вночі: теплий темний розріз, світло з лінії під панелями стікає вниз */
    col = lin(vec3(.036, .037, .038)) * (1. - .3 * depth);
    col += lin(WARM) * .016 * exp(-(p.y - band) * 7.) * step(band, p.y);
    col += lin(WARM) * .012 * exp(-(fl - p.y) * 40.);          /* відблиск на підлозі */
    col += lin(WARM) * a * step(0., u) * 1.05;
    col += lin(COOL) * a * step(u, 0.) * .32;
    col += lin(WARM) * (1. - exp(-max(bl - .1, 0.) * 2.2)) * .36;
    col += vec3(1., .93, .82) * spec * min(1., abs(u) * 3.) * .55;
    if (p.y < band) {
      /* панелі: фактура матеріалу, проміжки між плитами, світлий нижній торець */
      vec2 mu = vec2(p.x * aspect, (p.y - plen) * 1.) * 2.4;
      vec3 m = mix(lin(texture(ta, mu).rgb), lin(texture(tb, mu).rgb), mixb);
      float bare = 1. - smoothstep(.0, .06, aw);
      vec3 pan = mix(m * .95, conc * .9, bare);
      float k = fract(p.x * 6.), gap = smoothstep(0., .004 * 6., k) * smoothstep(0., .004 * 6., 1. - k);
      float face = smoothstep(band - .006, band, p.y);
      pan *= mix(.45, 1., gap) * .62; pan += lin(WARM) * face * .35;
      float glow = a * (1. - smoothstep(plen, band, p.y) * .3);
      col = mix(pan, col, .16 + .3 * glow * (1. - aw)) + lin(WARM) * glow * aw * .28;
    } else {
      col *= 1. - .25 * exp(-(p.y - band) * 60.);              /* тінь під панелями */
    }
    /* слухач: тонке кільце, яскравіше, коли до нього дійшов звук */
    vec2 e = (p - ear) * vec2(aspect, 1.); float de = length(e);
    col += lin(vec3(.97, .96, .93)) * (1. - smoothstep(.0035, .006, abs(de - .016))) * .7;
    col += lin(vec3(.95, .8, .55)) * (1. - smoothstep(.0, .012, abs(de - .028 - hear * .01))) * hear * .8;
  }
  vec2 vq = (v - .5) * vec2(aspect, 1.) / aspect; col *= 1. - .38 * dot(vq, vq) * 1.6;   /* віньєтка */
  col = col / (1. + col * .55) * 1.25;                          /* м'яке плече, без пересвіту */
  vec3 g = pow(max(col, 0.), vec3(1. / 2.2));
  g += (h12(gl_FragCoord.xy + fract(time * 7.) * 91.) - .5) * .022;   /* плівкове зерно */
  o = vec4(g, 1.);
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
['concrete', 'micro', 'macro', 'fine', 'superfine'].forEach(loadTex);
const mat = (aw) => { let i = 0; while (i < PRE.length - 2 && aw > PRE[i + 1][0]) i++; const a = PRE[i], b = PRE[i + 1]; const k = b[0] > a[0] ? Math.min(1, Math.max(0, (aw - a[0]) / (b[0] - a[0]))) : 0; return [a[1], b[1], k < .5 ? 0 : 1, k]; };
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
  const aw = AWv(), m = mat(aw);
  const bind = (unit, t, name) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P2.u[name], unit); };
  bind(0, tex[cur], 's'); bind(1, TX.concrete, 'tc'); bind(2, TX[m[0]], 'ta'); bind(3, TX[m[1]], 'tb'); gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(P2.u.mixb, m[3]); gl.uniform1f(P2.u.aw, aw); gl.uniform1f(P2.u.aspect, cv.width / cv.height); gl.uniform1f(P2.u.gain, 2.0);
  gl.uniform4f(P2.u.geo, G.slab, G.plen, G.band, G.floor); gl.uniform1f(P2.u.wall, G.wall); gl.uniform2f(P2.u.ear, S.ear[0], S.ear[1]); gl.uniform1f(P2.u.hear, hear); gl.uniform2f(P2.u.spx, 1 / SW, 1 / SH); gl.uniform1f(P2.u.time, performance.now() / 1000);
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
const io = new IntersectionObserver((en) => { S.vis = en[0].isIntersecting; if (S.vis && !S.raf && !calm) S.raf = requestAnimationFrame(frame); }, { rootMargin: '120px 0px' });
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
const rs = () => { drawGraph(); if (!S.raf) { try { resize(); } catch (e) {} if (calm) still(); else draw(); } };
window.addEventListener('resize', rs);
/* відпустили повзунок поруч із пресетом — він прилипає до нього */
const SN = [0.35, 0.65, 0.75, 0.8];
const snap = (e) => { if (!e.target || e.target.id !== 'aw') return; const v = Number(e.target.value); const n = SN.reduce((b, x) => Math.abs(x - v) < Math.abs(b - v) ? x : b, SN[0]); if (Math.abs(n - v) > 0.001 && Math.abs(n - v) <= 0.06) this.setState({ aw: n }); };
document.addEventListener('change', snap);
this.acAw = () => { animGraph(); if (calm) still(); else if (!S.raf) draw(); };
this.acOff = window.__acOff = () => { io.disconnect(); window.removeEventListener('resize', rs); document.removeEventListener('visibilitychange', vis); cv.removeEventListener('pointerdown', tap); document.removeEventListener('change', snap); if (S.raf) cancelAnimationFrame(S.raf); };
}
renderVals() {
const s = this.state, quote = D.quote();
const AW = [['HERADESIGN® Plano', 0.35, 1022, '25 мм, відступ 55 мм'], ['HERADESIGN® Macro', 0.65, 1020, '25 мм, відступ 55 мм'], ['HERADESIGN® Fine', 0.75, 1019, '25 мм, відступ 100 мм, вата 50 мм'], ['HERADESIGN® Fine', 0.8, 1019, '35 мм, відступ 200 мм, вата 50 мм']];
const ua = (x) => x.toFixed(2).replace('.', ','), ua1 = (x) => x.toFixed(1).replace('.', ',');
const rtOf = (aw) => 0.161 * 256 / (80 * Math.max(aw, 0.02) + 80 * 0.03 + 115.2 * 0.05);
if (this._aw !== s.aw) { const first = this._aw === undefined; this._aw = s.aw; if (!first && this.acAw) setTimeout(() => this.acAw && this.acAw(), 0); }
const hit = AW.find((a) => Math.abs(a[1] - s.aw) < 0.001);
const v = {
  qn: quote.length, accent: this.props.accent ?? '#C3A475',
  aw: s.aw, awP: (s.aw * 100).toFixed(0), awText: ua(s.aw), setAw: (e) => this.setState({ aw: Number(e.target.value) }),
  awNote: s.aw < 0.2 ? 'Гучне відлуння' : s.aw < 0.6 ? 'Відлуння тихішає' : 'Майже без відлуння',
  aws: AW.map((a) => ({ n: a[0], d: a[3], v: ua(a[1]), on: hit === a ? 'true' : 'false', pos: (a[1] * 100).toFixed(0), set: () => this.setState({ aw: a[1] }) })),
  rtText: ua1(rtOf(s.aw)), rt0Text: ua1(rtOf(0)), awName: hit ? hit[0] : 'власне значення',
};
const all = D.list(D.get).filter((p) => p.status === 'pub'), byId = {}; all.forEach((p) => { byId[p.id] = p; });
const CATS = D.allCats(D.get), subName = {}; CATS.forEach((c) => (c.subs || []).forEach((x) => { subName[x.id] = x.n; }));
const row = (pid) => { const p = byId[pid]; if (!p) return null; const on = quote.includes(pid);
  return { id: p.id, n: p.n, img: D.thumb(p.img), set: D.thumbSet(p.img), key: p.k || '', sub: subName[p.s] || '', pr: D.priceText(p), u: D.unitText(p), on: on ? 'true' : 'false', cls: on ? 'on' : '', label: D.qLabel(p, on), toggle: () => D.toggle(pid) }; };
/* «Вибрані товари»: швидкі таби за розділами; «Усі» — добірка редакції, розділ — перші чотири товари з фото */
const PK = [['all', 'Усі'], [506, 'Плити'], [501, 'Грильято'], [502, 'Рейкові'], [503, 'Сітчасті'], [505, 'Акустичні панелі'], [508, 'Звукоізоляція']];
const pk = PK.some((t) => t[0] === s.pk) ? s.pk : 'all';
const swap = (id) => { if (id === this.state.pk) return; const c = document.querySelector('.pick .cards'); if (c && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { c.classList.add('sw'); setTimeout(() => { this.setState({ pk: id }); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('sw'))); }, 180); } else this.setState({ pk: id }); };
v.pkt = PK.map((t) => ({ n: t[1], on: t[0] === pk ? 'true' : 'false', set: () => swap(t[0]) }));
v.feat = (pk === 'all' ? [1005, 1028, 1001, 1038, 1011, 1019, 1072, 1017] : all.filter((p) => p.c === pk && p.img).slice(0, 4).map((p) => p.id)).map(row).filter(Boolean);
const pkc = CATS.find((c) => c.id === pk);
v.pkHref = pkc ? 'catalog.html?cat=' + pk : 'catalog.html'; v.pkLink = pkc ? 'Усі товари розділу «' + pkc.n + '»' : 'Відкрити весь каталог'; v.pkCat = pkc ? String(pk) : '';
v.pl = [1027, 1036, 1048, 1070, 1074, 1080, 1088].map(row).filter(Boolean);
const g = (n) => n + ' ' + D.goods(n), m = {};
all.forEach((p) => { m['s' + p.s] = (m['s' + p.s] || 0) + 1; m['c' + p.c] = (m['c' + p.c] || 0) + 1; });
v.n = {}; Object.keys(m).forEach((k) => { v.n[k] = g(m[k]); });
const np = all.filter(D.hasPrice).length;
v.nAll = all.length; v.nAllT = D.form(all.length, ['товар у каталозі', 'товари в каталозі', 'товарів у каталозі']);
v.nPr = np; v.nPrT = D.form(np, ['позиція з ціною', 'позиції з ціною', 'позицій із ціною']);
v.nCat = CATS.length; v.nCatW = D.form(CATS.length, ['розділ', 'розділи', 'розділів']); v.nCatT = D.form(CATS.length, ['розділ', 'розділи', 'розділів']);
v.total = g(all.length); v.priced = np + ' ' + D.form(np, ['позиція', 'позиції', 'позицій']);
v.cats = CATS.filter((c) => m['c' + c.id]).map((c) => ({ id: c.id, n: c.n, img: D.src(D.tile[c.id] || '') || (all.find((p) => p.c === c.id) || {}).img || '', from: D.from(all.filter((p) => p.c === c.id)), cnt: m['c' + c.id], cntT: v.n['c' + c.id], subs: (c.subs || []).map((x) => x.n).join(', ') }));
/* колекція: спершу фото інтерʼєрів, далі три предметні кадри одним рядом */
const ORD = [502, 501, 503, 505, 504, 506, 507, 508], LAY = { 502: 'c-xl', 501: 'c-l' };
v.cats = ORD.map((id) => v.cats.find((c) => c.id === id)).filter(Boolean).concat(v.cats.filter((c) => !ORD.includes(c.id))).map((c) => { const t = D.thumb(c.img), cls = LAY[c.id] || ''; return { ...c, cls, tw: t && t !== c.img ? t + ' 640w, ' + c.img + ' 1000w' : '', sz: cls === 'c-xl' ? '(max-width: 760px) 100vw, 58vw' : cls === 'c-l' ? '(max-width: 760px) 100vw, 42vw' : '(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 33vw', w: 1000, h: 750 }; });
const noEp = !(window.SS_CONFIG && window.SS_CONFIG.formEndpoint);
const f = s.f, set = (k) => (e) => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: false } });
Object.assign(v, {
  fName: f.name, fPhone: f.phone, fArea: f.area, fMsg: f.msg,
  setName: set('name'), setPhone: set('phone'), setArea: set('area'), setMsg: set('msg'),
  eName: s.err.name ? 'err' : '', eNameA: s.err.name ? 'true' : 'false', eNameT: !!s.err.name,
  ePhone: s.err.phone ? 'err' : '', ePhoneA: s.err.phone ? 'true' : 'false', ePhoneT: !!s.err.phone,
  needs: ['Плити для стелі', 'Підвісна система', 'Грильято', 'Рейкова стеля', 'Сітчаста стеля', 'Акустичні панелі', 'Звукоізоляція', 'Освітлення'].map((n) => ({ n, on: f.needs.includes(n) ? 'true' : 'false', toggle: () => { const cur = this.state.f.needs; this.setState({ f: { ...this.state.f, needs: cur.includes(n) ? cur.filter((x) => x !== n) : cur.concat(n) } }); } })),
  sentOk: !!s.sent && s.reached, sentLocal: !!s.sent && !s.reached, notSent: !s.sent, sentPhone: s.sent ? s.sent.phone : '', sms: s.sent ? s.sent.sms : '',
  busyCls: s.busy ? 'busy' : '', busy: s.busy, busyT: s.busy ? 'Надсилаємо' : (noEp ? 'Сформувати заявку' : 'Надіслати заявку'), noEp,
  again: () => this.setState({ sent: null }),
  submit: (e) => {
    e.preventDefault(); if (this.state.busy) return;
    const err = { name: !f.name.trim(), phone: f.phone.replace(/\D/g, '').length < 9 };
    if (err.name || err.phone) { this.setState({ err }); setTimeout(() => { const b = document.querySelector('#request .err'); if (b) b.focus(); }, 60); return; }
    const req = D.get('ss8_req', []);
    req.unshift({ id: 'r' + Date.now(), at: Date.now(), type: 'Прорахунок обʼєкта', name: f.name.trim(), phone: f.phone.trim(), area: f.area, needs: f.needs, msg: f.msg, items: [], status: 'new' });
    D.set('ss8_req', req);
    const text = ['Заявка з сайту: ' + f.name.trim() + ', ' + f.phone.trim(), f.area && 'площа ' + f.area + ' м²', f.needs.join(', '), f.msg].filter(Boolean).join('. ');
    const sent = { phone: f.phone.trim(), sms: 'sms:+380962756011?&body=' + encodeURIComponent(text) };
    this.setState({ busy: true });
    Promise.resolve(window.SS_SEND ? window.SS_SEND(req[0]) : false).catch(() => false).then((ok) => {
      this.setState({ busy: false, reached: !!ok, sent, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {} });
      setTimeout(() => { const b = document.querySelector('#request .okp'); if (b) b.focus(); }, 80);
    });
  }
});
return v;
}
}

/* Шматки розмітки, що повторюються */
const AR = '<svg class="ar" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9h11M10 4.5 14.5 9 10 13.5" fill="none" stroke="currentColor" stroke-width="1.6"></path></svg>';
const btn = (href, t, cls, at) => '<a href="' + href + '" class="b ' + cls + '" data-mag ' + (at || '') + '><span class="rl" data-t="' + t + '"><span>' + t + '</span></span>' + (cls.includes('b1') ? AR : '') + '</a>';
const PLUS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const SYS = [
  ['Рейкові стелі', '.57', '.675', 'Кубоподібну рейку KRAFT³ шириною 35 або 88 мм кріплять на універсальну траверсу. Крок кратний 52 мм, а висоту рейок можна чергувати.', 502, [[604, 'Кубоподібна рейка'], [605, 'Пластинчаста рейка'], [606, 'Траверси']]],
  ['Грильято', '.695', '.757', 'Ґратка з профілів 9 або 15 мм збирається в модулі 600 × 600 мм. Понад 60% площі лишається відкритою, тому вона не заважає вентиляції й видаленню диму.', 501, [[601, 'Класичне грильято'], [602, 'Грильято GLK'], [603, 'Грильято «жалюзі»']]],
  ['Сітчасті стелі', '.775', '.837', 'Плити KRAFT Mesh із просічно-витяжної сітки лягають у профілі Fortis 15 або 24 мм. Від комірки залежить, наскільки видно простір над стелею.', 503, [[607, 'Сітчасті плити'], [608, 'Акустичне полотно SOUNDTEX®']]],
  ['Акустичні панелі', '.855', '.912', 'Панелі HERADESIGN із деревної вовни кладуть на стелю й кріплять на стіни. За паспортом Fine дає αw до 0,80: 35 мм на відступі 200 мм із ватою 50 мм.', 505, [[610, 'Панелі з деревної вовни'], [611, 'Негорючі панелі A2'], [612, 'Бафли та Creative']]],
  ['Освітлення', '.93', '1.01', 'Профіль KRAFT LED перерізом 24 × 8 мм вбудовується прямо в стелю: 3217 лм при 29,3 Вт, кут розсіювання 120°.', 504, [[609, 'Світлодіодні профілі']]],
];
const sysCap = (s) => '<article class="cap cap-s" data-from="' + s[1] + '" data-to="' + s[2] + '"><h3>' + s[0] + '</h3><p>' + s[3] + '</p><ul>' + s[5].map((x) => '<li><a href="catalog.html?cat=' + s[4] + '&amp;sub=' + x[0] + '" data-cat="' + s[4] + '" data-sub="' + x[0] + '"><span>' + x[1] + '</span><span class="num">{{n.s' + x[0] + '}}</span>' + AR + '</a></li>').join('') + '</ul></article>';
const tag = (k, b, t) => '<div class="tag" data-tag="' + k + '"><i></i><span><b>' + b + '</b><small>' + t + '</small></span></div>';
const GAL = [['9ab67700a7cd0ce780002a72d8608214', 'Ресторан', 'Кубоподібна рейка KRAFT³', 1005, 'g-t'], ['9464aafbaab5a4a1ce6e8880a9f79dc0', 'Басейн', 'Грильято KRAFT', 1001, 'g-w'], ['18058561fa0c375999f54fb0cca6ec3e', 'Спортзал', 'HERADESIGN® Fine', 1019, 'g-t'], ['8d512f720546374bea1014916619936f', 'Лобі', 'KRAFT Mesh', 1011, 'g-w'], ['53af5da15a26b4482be241ce7316c25e', 'Переговорна', 'Грильято «жалюзі»', 1004, 'g-w'], ['225e652f6366eb803a495670ac52d274', 'Торговий зал', 'Гнучка траверса KRAFT', 1010, 'g-t'], ['9af718a011caf23a6732528021158fc2', 'Переговорна', 'KRAFT LED', 1017, 'g-w']];

DC.register("Page",Component);DC.template("Page", `
<div class="pg">
<dc-import name="Header" tone="dark"></dc-import><main id="main" tabindex="-1">

<section class="story" aria-label="Стеля зсередини" data-keep>
<div class="pin">
<div class="sheet" aria-hidden="true"></div><div class="sheetl" aria-hidden="true"></div><div class="ledg" aria-hidden="true"></div>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="ldr" aria-hidden="true"><i></i><span class="num">0</span></div>
<div class="cap hero" data-from="-1" data-to=".062">
<h1><span class="ln"><span>Архітектурні стелі</span></span> <span class="ln"><span>для тихих приміщень</span></span></h1>
<button type="button" class="sw" aria-pressed="false" data-light><i aria-hidden="true"></i><span>Світло</span></button>
<div class="hero-b">
<p class="hero-k num"><span>01</span>Простір</p>
<p class="hero-p">Рейка й грильято KRAFT, панелі HERADESIGN, плити Armstrong та Ecophon, профілі KRAFT LED. Рахуємо матеріали за планом приміщення й називаємо ціну з прайсу.</p>
<div class="acts">` + btn('#request', 'Надіслати план', 'b1 b-inv') + `<a href="catalog.html" class="tl">Відкрити каталог` + AR + `</a></div>
</div>
</div>
<article class="cap" data-from=".095" data-to=".19"><p class="ck num"><span>02</span>Стеля</p><h2>Лишається тільки стеля</h2><p>Рейки KRAFT³ ідуть із кроком 104 мм, а в проміжках між ними три лінії світла KRAFT LED.</p></article>
<article class="cap" data-from=".2" data-to=".4"><p class="ck num"><span>03</span>Конструкція</p><h2>З чого складається рейкова стеля</h2><p>Підвіси тримають траверсу, траверса тримає рейки. Світлодіодний профіль стає в проміжок між рейками.</p></article>
<article class="cap" data-from=".435" data-to=".535"><p class="ck num"><span>04</span>Монтаж</p><h2>Рейка сідає на замок</h2><p>Замки на траверсі йдуть через кожні 52 мм. Рейку заводять знизу, тому крок стелі завжди кратний 52 мм. На моделі він 104 мм.</p></article>
` + SYS.map(sysCap).join('\n') + `
<nav class="sysn" aria-label="Системи стель">` + SYS.map((s, i) => '<button type="button" data-sys="' + i + '"><span>' + s[0] + '</span></button>').join('') + `</nav>
<div class="tags" aria-hidden="true">` + tag('slab', 'Перекриття', 'основа') + tag('hanger', 'Підвіс', 'тримає траверсу') + tag('traverse', '<i class="lg">Універсальна </i>траверса', 'висота 28 мм, довжина 3900 мм') + tag('rail', 'Рейка KRAFT³', '35 × 75 мм, оцинкована сталь') + tag('led', 'KRAFT LED', '24 × 8 мм, 3217 лм') + `
<div class="dim" data-dim="step"><div class="dl"></div><b class="num">52 мм</b></div><div class="dim" data-dim="two"><div class="dl"></div><b class="num">104 мм</b></div></div>
<p class="demo">Демонстраційна модель за розмірами з каталогу, не монтажне креслення</p>
<div class="cue" aria-hidden="true"><i></i><span>Гортайте, щоб розібрати стелю</span></div>
</div>
</section>

<section class="lab" data-keep aria-labelledby="labh">
<div class="wrap labw">
<div class="sh"><span class="num">06</span><span>Зразок</span><span class="sh-m">Модель за розмірами з каталогу</span></div>
<div class="labh"><h2 id="labh" data-lines>Зразок у руках</h2><p>Профілі, комірки, фактури й кольори з каталогу. Потягніть зразок, щоб повернути, наблизьте його або поставте два поруч.</p></div>
<div class="labt" role="tablist" aria-label="Матеріал"></div>
<div class="labs"><canvas class="stage" tabindex="0" role="img" aria-label="Тривимірний зразок. Стрілки обертають, плюс і мінус змінюють масштаб"></canvas><div class="labn"><b></b><b></b></div>
<div class="labz"><button type="button" data-z="out" aria-label="Віддалити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12"></path></svg></button><button type="button" data-z="in" aria-label="Наблизити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M9 3v12"></path></svg></button><button type="button" data-z="re" aria-label="Повернути початковий вигляд"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 6.5A6 6 0 1 1 3 10M4 2.5v4h4"></path></svg></button></div></div>
<div class="labp">
<div class="labo"></div>
<div class="labi"><ul></ul><div class="acts"><button type="button" class="b b1 b-inv labq" data-mag><span class="rl"><span></span></span></button><a class="tl labl" href="product-1005.html">Сторінка товару` + AR + `</a><button type="button" class="tl labc" aria-pressed="false"><span class="rl"><span>Порівняти</span></span></button></div><p class="demo">Модель демонстраційна, колір на екрані орієнтовний</p></div>
</div>
</div>
</section>

<section class="aco" id="acoustics" aria-labelledby="acoh">
<div class="wrap acow">
<div class="sh"><span class="num">07</span><span>Акустика</span><span class="sh-m">Ілюстративна модель</span></div>
<div class="acoh"><h2 id="acoh" data-lines>Як стеля гасить відлуння</h2>
<p>Бетон і скло відбивають звук, і він довго ходить приміщенням. Панелі на стелі забирають частину енергії кожної хвилі, тому відлуння стихає швидше. Цю здатність матеріалу позначають αw: від 0, коли все відбивається, до 1, коли все поглинається.</p></div>
<figure class="acs" data-keep><canvas class="acv" aria-label="Розріз кімнати: звукова хвиля відбивається від стін і гасне в панелях стелі"></canvas><span class="acl acl-src" aria-hidden="true">Джерело</span><span class="acl acl-ear" aria-hidden="true">Слухач</span><figcaption class="acs-hint">Торкніться кімнати, щоб звук пішов із цієї точки</figcaption></figure>
<div class="acob">
<div class="acon">
<p class="acok">Час відлуння, RT60</p>
<div class="acvs"><div><span class="num acbig">{{rt0Text}}<small>с</small></span><span class="acvl">Голий бетон</span></div><svg class="acarr" width="40" height="12" viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h37M33 1.5 37.5 6 33 10.5" fill="none" stroke="currentColor" stroke-width="1.2"></path></svg><div><span class="num acbig acg-on">{{rtText}}<small>с</small></span><span class="acvl">З панелями, αw <output for="aw" class="num">{{awText}}</output></span></div></div>
<p class="acnote">{{awNote}}</p>
</div>
<div class="acg" data-keep><p class="acgh">Як швидко стихає звук, дБ</p><canvas class="acgv" role="img" aria-label="Графік затухання звуку в децибелах: суцільна лінія для вибраної стелі, пунктир для голого бетону"></canvas></div>
<div class="acos">
<p class="acok"><label for="aw">Панель на стелі</label></p>
<div class="acop" role="group" aria-label="Панелі HERADESIGN за паспортом"><sc-for list="{{aws}}" as="a"><button type="button" aria-pressed="{{a.on}}" onClick="{{a.set}}"><span>{{a.n}}<small>{{a.d}}</small></span><b class="num">{{a.v}}</b></button></sc-for></div>
<div class="acsl" style="--p: {{awP}}%"><input id="aw" class="rng" type="range" min="0" max="1" step="0.05" value="{{aw}}" onChange="{{setAw}}" aria-valuetext="αw {{awText}}, {{awName}}"><span class="acsl-t" aria-hidden="true"><sc-for list="{{aws}}" as="a"><i style="left: {{a.pos}}%" data-on="{{a.on}}"></i></sc-for></span></div>
</div>
</div>
<div class="acx"><p><b>Ілюстративна модель.</b> Час відлуння пораховано за формулою Себіна для приміщення 10 × 8 × 3,2 м: уся стеля в панелях, стіни бетонні (α 0,05), підлога 0,03, без меблів і людей. αw — одне число для всіх частот, тож це наближення. Значення αw взято з паспортів HERADESIGN. Для вашого приміщення потрібен акустичний розрахунок.</p><a class="tl" href="assets/docs/heradesign-fine-datasheet.pdf" target="_blank" rel="noopener">Паспорт HERADESIGN Fine, PDF` + AR + `</a></div>
</div>
</section>

<section class="wav" aria-labelledby="wavh" data-keep>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="wrap wavt">
<div class="sh"><span class="num">08</span><span>Форма</span><span class="sh-m">Гнучка траверса KRAFT</span></div>
<h2 id="wavh" data-lines>Хвиляста стеля з прямих рейок</h2>
<div class="wavb"><p>Траверсу KRAFT вигинають просто на обʼєкті, а прямі рейки повторюють її лінію. Проведіть по стелі курсором або пальцем.</p>
<div class="acts">` + btn('product-1010.html', 'Гнучка траверса', 'b1 b-inv', 'data-pid="1010"') + `<a href="product-1005.html" class="tl" data-pid="1005">Рейка KRAFT³` + AR + `</a></div></div></div>
</section>

<section class="idx" id="catalog" data-keep aria-labelledby="idxh">
<div class="wrap">
<div class="sh"><span class="num">09</span><span>Колекція</span><span class="sh-m num">{{total}}, {{nCat}} {{nCatW}}</span></div>
<div class="idxh"><h2 id="idxh" data-lines>Колекція матеріалів</h2><div><p>Від мінеральних плит і підвісних систем до рейки, акустичних панелей і світла. Ціни з прайсу; позиції без ціни менеджер порахує під ваш обʼєкт.</p><div class="acts"><a href="catalog.html" class="tl">Увесь каталог` + AR + `</a><a href="catalog.html?view=list" data-view="list" class="tl">Прайс-лист` + AR + `</a></div></div></div>
<ul class="col"><sc-for list="{{cats}}" as="c"><li class="{{c.cls}}"><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}"><span class="ci"><img src="{{c.img}}" srcset="{{c.tw}}" sizes="{{c.sz}}" width="{{c.w}}" height="{{c.h}}" alt="" loading="lazy" decoding="async"></span><span class="cm"><span class="cn">{{c.n}}</span><span class="cs">{{c.subs}}</span><span class="cp num"><span>{{c.cntT}}</span><span>{{c.from}}</span></span></span></a></li></sc-for></ul>
</div>
</section>

<section class="rq" id="request" aria-labelledby="rqh">
<div class="wrap rqw">
<div class="sh"><span class="num">10</span><span>Розрахунок</span><span class="sh-m">Відповідаємо в робочий день</span></div>
<div class="rql"><h2 id="rqh" data-lines>Розрахунок за планом</h2>
<ol><li><b class="num">1</b>Ви надсилаєте план або площу й тип приміщення.</li><li><b class="num">2</b>Менеджер телефонує й уточнює висоту, комунікації та світло.</li><li><b class="num">3</b>Отримуєте розрахунок матеріалів і ціну.</li></ol>
<p class="rqc"><span>Або телефонуйте</span><a href="tel:+380962756011" class="num">+38 096 275 60 11</a></p></div>
<div class="rqr">
<sc-if value="{{sentOk}}"><div class="okp" role="status" tabindex="-1"><h3>Заявку надіслано</h3><p>Менеджер зателефонує на номер {{sentPhone}}, щоб уточнити деталі.</p><button type="button" class="tl" onClick="{{again}}">Надіслати ще одну</button></div></sc-if>
<sc-if value="{{sentLocal}}"><div class="okp" role="status" tabindex="-1"><h3>Лишився один крок</h3><p>Заявку сформовано, але сайт поки не передає її менеджеру сам. Надішліть її повідомленням або зателефонуйте, і менеджер одразу візьме її в роботу.</p><div class="acts"><a class="b b1 b-inv" href="{{sms}}"><span class="rl"><span>Надіслати SMS</span></span></a><a class="tl num" href="tel:+380962756011">+38 096 275 60 11</a></div><button type="button" class="tl" onClick="{{again}}">Заповнити ще одну заявку</button></div></sc-if>
<sc-if value="{{notSent}}"><form onSubmit="{{submit}}" novalidate>
<div class="f2"><label class="ff"><span>Імʼя</span><input class="{{eName}}" name="name" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}"><small class="errt">Вкажіть, як до вас звертатися</small></sc-if></label>
<label class="ff"><span>Телефон</span><input class="{{ePhone}} num" name="phone" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}"><small class="errt">Вкажіть номер, щоб менеджер міг передзвонити</small></sc-if></label></div>
<fieldset><legend>Тип стелі <small>необовʼязково</small></legend><div class="chs"><sc-for list="{{needs}}" as="n"><button type="button" class="ch" aria-pressed="{{n.on}}" onClick="{{n.toggle}}">{{n.n}}</button></sc-for></div></fieldset>
<div class="f2"><label class="ff"><span>Площа, м² <small>необовʼязково</small></span><input class="num" name="area" inputmode="numeric" value="{{fArea}}" onChange="{{setArea}}"></label>
<label class="ff"><span>Коментар <small>необовʼязково</small></span><input name="msg" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Тип приміщення, висота, терміни"></label></div>
<div class="fsub"><button type="submit" class="b b1 b-inv {{busyCls}}" data-mag disabled="{{busy}}"><span class="rl"><span>{{busyT}}</span></span>` + AR + `</button><sc-if value="{{noEp}}"><p class="fnote">Онлайн-надсилання ще не підключене: після натискання підготуємо SMS із заявкою на наш номер.</p></sc-if></div>
</form></sc-if>
</div>
</div>
</section>

</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
