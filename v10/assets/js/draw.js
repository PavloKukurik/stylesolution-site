/* Креслення за розмірами каталогу. Повертає SVG або порожній рядок, якщо розмірів у даних немає.
   Товщини показано в тому самому масштабі, що й ширину. Це схеми, не монтажні креслення. */
(function () {
var D = window.SS_DATA, INK = '#1A1C1A', GOLD = '#7E6024', FS = 15;
var n = function (v) { return Math.round(v * 10) / 10; };
var T = function (x, y, v, a) { return '<text x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (a || 'middle') + '">' + String(v).replace('.', ',') + '</text>'; };
var P = function (d, w) { return '<path d="' + d + '" stroke-width="' + (w || 1.5) + '"/>'; };
/* розмірна лінія з виносками й засічками; точки по осі x або y */
function dimX(xs, y, from) { var d = '', i; for (i = 0; i < xs.length; i++) d += 'M' + n(xs[i]) + ' ' + n(from) + 'V' + n(y + 6) + 'M' + n(xs[i] - 5) + ' ' + n(y + 5) + 'l10-10'; return '<path stroke="' + GOLD + '" stroke-width="1" d="' + d + 'M' + n(xs[0] - 8) + ' ' + n(y) + 'H' + n(xs[xs.length - 1] + 8) + '"/>'; }
function dimY(ys, x, from) { var d = '', i; for (i = 0; i < ys.length; i++) d += 'M' + n(from) + ' ' + n(ys[i]) + 'H' + n(x + 6) + 'M' + n(x - 5) + ' ' + n(ys[i] + 5) + 'l10-10'; return '<path stroke="' + GOLD + '" stroke-width="1" d="' + d + 'M' + n(x) + ' ' + n(ys[0] - 8) + 'V' + n(ys[ys.length - 1] + 8) + '"/>'; }
function svg(w, h, lines, texts, label) { return '<svg viewBox="0 0 ' + n(w) + ' ' + n(h) + '" role="img" aria-label="' + label + '"><g fill="none" stroke="' + INK + '">' + lines + '</g><g fill="#474A45" font-family="Fixel Text, sans-serif" font-size="' + FS + '">' + texts + '</g></svg>'; }

/* рейки різної висоти, відкритим боком угору до траверси */
function rails(hs, w, pitch, s) {
  var x0 = 24, top = 26, px = pitch * s, W = x0 * 2 + px * (hs.length - 1) + w * s, base = top + Math.max.apply(0, hs) * s, L = '', X = '';
  hs.forEach(function (h, i) { var x = x0 + i * px, r = x + w * s, y = top + h * s, f = 5 * s; L += P('M' + n(x + f) + ' ' + top + 'H' + n(x) + 'V' + n(y) + 'H' + n(r) + 'V' + top + 'H' + n(r - f), 1.8); X += T(x + w * s / 2, y + 20, h); });
  var y = base + 46, a = x0, b = x0 + w * s, c = x0 + px;
  return svg(W, y + 28, P('M0 ' + (top - 12) + 'H' + n(W) + 'M0 ' + top + 'H' + n(W), 1) + L + dimX([a, b, c], y, y - 12), X + T((a + b) / 2, y + 22, w) + T((b + c) / 2, y + 22, pitch - w), 'Переріз рейки ' + w + ' мм, висота від ' + hs[0] + ' до ' + hs[hs.length - 1] + ' мм, крок ' + pitch + ' мм');
}
/* плита: вигляд згори й торець у тому самому масштабі */
function panel(w, h, t, round) {
  var s = Math.min(440 / w, 250 / h), a = w * s, b = h * s, x = 30, y = 16, L, X, bot = y + b, yt = bot + 26;
  L = round ? '<circle cx="' + n(x + a / 2) + '" cy="' + n(y + a / 2) + '" r="' + n(a / 2) + '" stroke-width="1.5"/>' : P('M' + x + ' ' + y + 'h' + n(a) + 'v' + n(b) + 'h' + n(-a) + 'z');
  if (t) L += P('M' + x + ' ' + n(yt) + 'h' + n(a) + 'v' + n(t * s) + 'h' + n(-a) + 'z', 1.2); else yt = bot;
  var yd = yt + (t || 0) * s + 24;
  L += dimX([x, x + a], yd, yd - 12); X = T(x + a / 2, yd + 22, (round ? 'Ø ' : '') + w);
  if (!round) { L += dimY([y, y + b], x + a + 26, x + a + 12); X += T(x + a + 38, y + b / 2 + 5, h, 'start'); }
  if (t) X += T(x + a + 14, yt + t * s / 2 + 5, t, 'start');
  return svg(x + a + (round ? 60 : 84), yd + 34, L, X, 'Плита ' + (round ? 'діаметром ' + w : w + ' на ' + h) + ' мм' + (t ? ', товщина ' + t + ' мм' : ''));
}
/* Т-профіль і кутик: поперечний переріз */
function tee(w, h) {
  var s = Math.min(8, 270 / h), a = w * s, b = h * s, x = 70, y = 16, m = x + a / 2, L = P('M' + n(m - 2) + ' ' + y + 'H' + n(m + 2) + 'V' + n(y + b - 4) + 'H' + n(x + a) + 'V' + n(y + b) + 'H' + x + 'V' + n(y + b - 4) + 'H' + n(m - 2) + 'Z', 1.5);
  return svg(x * 2 + a, y + b + 60, L + dimX([x, x + a], y + b + 24, y + b + 10) + dimY([y, y + b], x + a + 24, x + a + 10), T(m, y + b + 46, w) + T(x + a + 36, y + b / 2, h, 'start'), 'Переріз Т-профілю: полиця ' + w + ' мм, висота ' + h + ' мм');
}
function ell(w, h) {
  var s = 9, a = w * s, b = h * s, x = 70, y = 16, L = P('M' + x + ' ' + y + 'h4V' + n(y + b - 4) + 'H' + n(x + a) + 'v4H' + x + 'z', 1.5);
  return svg(x * 2 + a, y + b + 60, L + dimX([x, x + a], y + b + 24, y + b + 10) + dimY([y, y + b], x + a + 24, x + a + 10), T(x + a / 2, y + b + 46, w) + T(x + a + 36, y + b / 2, h, 'start'), 'Переріз кутика ' + w + ' на ' + h + ' мм');
}
function box(w, h) {
  var s = 14, a = w * s, b = h * s, x = 50, y = 30;
  return svg(x * 2 + a + 20, y + b + 62, P('M' + x + ' ' + y + 'h' + a + 'v' + b + 'h' + -a + 'z', 1.8) + dimX([x, x + a], y + b + 24, y + b + 10) + dimY([y, y + b], x + a + 24, x + a + 10), T(x + a / 2, y + b + 46, w) + T(x + a + 36, y + b / 2 + 5, h, 'start'), 'Переріз профілю ' + w + ' на ' + h + ' мм');
}
/* ґратка грильято: осередок і товщина профілю */
function lattice(cell, prof) {
  var s = .82, c = cell * s, p = prof * s, nx = 5, ny = 3, x = 20, y = 14, W = nx * c + p, H = ny * c + p, d = '', i, j;
  for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) d += 'M' + n(x + p + i * c) + ' ' + n(y + p + j * c) + 'h' + n(c - p) + 'v' + n(c - p) + 'h' + n(p - c) + 'z';
  return svg(x * 2 + W + 10, y + H + 58, P('M' + x + ' ' + y + 'h' + n(W) + 'v' + n(H) + 'h' + n(-W) + 'z' + d, 1.4) + dimX([x + p / 2, x + p / 2 + c], y + H + 22, y + H + 8), T(x + p / 2 + c / 2, y + H + 44, cell), 'Ґратка з осередком ' + cell + ' мм, профіль ' + prof + ' мм');
}
var num = function (v) { return parseFloat(String(v).replace(',', '.')); };
var NOTE = 'Схема за розмірами каталогу, не монтажне креслення.';
/* Повертає { svg, cap } для товару або null */
D.draw = function (p) {
  var o = {}, m, t, s = ''; ((D.pd[p.id] || {}).specs || []).forEach(function (r) { o[r[0]] = r[1]; });
  if (o['Ширина рейки'] && (m = String(o['Висота рейки'] || '').match(/\d+/g))) { var w = num(o['Ширина рейки']), one = w > 60; var hs = m.map(Number), few = hs.filter(function (h, i) { return i % 2 === 0 || hs.length < 6; }).slice(0, 4); return { svg: rails(hs, w, one ? 104 : 52, one ? 1.05 : 1.45).replace('<svg', '<svg class="dw"') + rails(few, w, one ? 104 : 52, one ? .8 : 1.45).replace('<svg', '<svg class="dm"'), cap: 'Переріз рейки, мм. ' + NOTE }; }
  if (p.id === 1001) return { svg: lattice(100, 9), cap: 'Ґратка з осередком 100 × 100 мм, профіль 9 мм. ' + NOTE };
  if (p.id === 1017) return { svg: box(24, 8), cap: 'Переріз профілю, мм. ' + NOTE };
  if ((m = /Т-профіль (\d+) × (\d+) мм/.exec(p.k || ''))) return { svg: tee(+m[1], +m[2]), cap: 'Переріз профілю, мм. ' + NOTE };
  if ((m = /L-профіль (\d+) × (\d+) мм/.exec(p.k || ''))) return { svg: ell(+m[1], +m[2]), cap: 'Переріз кутика, мм. ' + NOTE };
  if ([501, 503, 505, 506].indexOf(p.c) < 0 && [620, 621].indexOf(p.s) < 0) return null;
  s = String(o['Розмір'] || o['Формат'] || o['Розміри'] || o['Розміри плит'] || o['Розмір листа'] || o['Модуль'] || o['Касета'] || '');
  t = (m = /^(\d+(?:,\d+)?) мм/.exec(o['Товщина'] || '')) ? num(m[1]) : 0;
  if ((m = /^Ø (\d{3,4}) мм/.exec(s))) return { svg: panel(+m[1], +m[1], t, true), cap: 'Острів: вигляд згори й торець, мм. ' + NOTE };
  m = /^(\d{3,4}) × (\d{3,4})(?: × (\d+))?/.exec(s); if (!m) return null;
  if (!t && m[3]) t = +m[3];
  return { svg: panel(+m[1], +m[2], t), cap: (/,/.test(s) ? 'Формат ' + m[1] + ' × ' + m[2] + ': ' : '') + (/,/.test(s) ? 'вигляд згори' : 'Вигляд згори') + (t ? ' й торець' : '') + ', мм. ' + NOTE };
};
/* Набір розмірів для великих фото: t/ 640, m/ 960 (лише для широких знімків) і повний файл */
var W = {"075edfd3": 743, "0d93bcaf": 700, "16145a68": 1200, "18058561": 794, "2286489f": 1400, "22a71b20": 743, "38d2fa8e": 1173, "41d53373": 772, "53af5da1": 772, "56184e24": 705, "876db602": 1600, "8b34fb36": 1400, "8d10b329": 1155, "8d512f72": 1200, "9464aafb": 1062, "982541ac": 990, "9ab67700": 808, "9af718a0": 1400, "c4ebae38": 739, "d4f88bc5": 877, "da645a03": 1400, "e5e9db56": 705, "e716465c": 772, "e8d58774": 727, "e9167158": 1400, "ef578175": 1057, "f331abfa": 1440, "f722995e": 772};
D.wset = function (src) { var m = /^assets\/img\/([^\/]+)\.webp$/.exec(src || ''); if (!m) return ''; var w = m[1].slice(0, 2) === 'p-' ? 1000 : W[m[1].slice(0, 8)]; return w ? D.thumb(src) + ' 640w, ' + (w >= 1100 ? 'assets/img/m/' + m[1] + '.webp 960w, ' : '') + src + ' ' + w + 'w' : ''; };
/* Характеристики групами: розміри, матеріал, властивості, монтаж і замовлення */
var G = [['Розміри', /^(Розмір|Формат|Товщина|Довжина|Ширина|Висота|Діаметр|Переріз|Модуль|Крок|Комірка|Касета|Перфорація|Обʼєм|Вага|Щільність|Поверхнева|Профіль|Вигин|Прозорість)/], ['Матеріал', /^(Матеріал|Поверхня|Кромка|Кол|Покриття|Склад|Сердечник|Конструкція|Форма|Тип|Основа|Рама|Варіанти)/], ['Властивості', /^(Звук|Зваж|Коеф|Середнє|Клас|На підвісі|Пожеж|Волого|Світл|Вогне|Тепло|Ударо|Зниж|Додаткова|Температура|Робоче|Без руй|Власна|Номін|Гранич|Статич|Коротко|Резон|Ефект|Несна зд|Потуж|Індекс|Кут|Напруга|Ступінь|Термін)/], ['Монтаж і замовлення', /./]];
D.specGroups = function (rows) { var out = G.map(function (g) { return { h: g[0], rows: [] }; }); rows.forEach(function (r) { for (var i = 0; i < G.length; i++) if (G[i][1].test(r[0])) { out[i].rows.push({ k: r[0], v: r[1] }); break; } }); return out.filter(function (g) { return g.rows.length; }); };
})();
