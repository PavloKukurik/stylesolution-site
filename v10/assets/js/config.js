/* Налаштування сайту: куди йдуть заявки.
   use: '' — онлайн-надсилання вимкнене, форма пропонує SMS або дзвінок;
        'formspree' — заявка йде на адресу з поля formspree (https://formspree.io/f/xxxxxxxx);
        'worker' — заявка йде на адресу з поля worker (Cloudflare Worker, що пересилає її в Telegram, див. workers/telegram).
   Токен бота сюди НЕ вписувати: цей файл бачить кожен відвідувач. Токен живе лише в секретах Cloudflare. */
window.SS_FORMS = { use: '', formspree: '', worker: '' };
window.SS_CONFIG = { formEndpoint: window.SS_FORMS[window.SS_FORMS.use] || '' };

/* Повертає обіцянку з результатом: 'ok' — сервіс прийняв заявку; 'off' — адреси немає;
   'net' — немає звʼязку або сервіс мовчить 15 секунд; 'busy' — забагато спроб; 'fail' — сервіс відмовив. */
window.SS_SEND = function (req, trap) {
  var u = window.SS_CONFIG.formEndpoint;
  if (!u || !req) return Promise.resolve('off');
  var items = (req.items || []).map(function (i) { return i.n + ': ' + (i.q || '?') + ' ' + (i.u || '') + (i.pr ? ' × ' + i.pr + ' грн' + (i.sum ? ' = ' + i.sum + ' грн' : '') : ' (ціна за запитом)'); }).join('; ');
  var body = { type: req.type, name: req.name, phone: req.phone, city: req.city || '', area: req.area || '', needs: (req.needs || []).join(', '),
    message: req.msg || '', items: items, total: req.total ? req.total + ' грн' : '', page: location.origin + location.pathname, _gotcha: trap || '' };
  if (window.SS_FORMS.use === 'formspree') body._subject = 'Сайт: ' + req.type;
  var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 15000);
  return fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body), signal: stop.signal })
    .then(function (r) { return r.ok ? 'ok' : r.status === 429 ? 'busy' : 'fail'; }, function () { return 'net'; })
    .then(function (s) { clearTimeout(t); return s; });
};
window.SS_FAIL = {
  net: 'Немає звʼязку з сервісом заявок. Перевірте інтернет і спробуйте ще раз.',
  busy: 'Забагато спроб поспіль. Зачекайте хвилину й спробуйте ще раз.',
  fail: 'Сервіс заявок не прийняв запит. Спробуйте ще раз або зателефонуйте.'
};
