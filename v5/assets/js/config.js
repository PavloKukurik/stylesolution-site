/* Налаштування сайту.
   formEndpoint: адреса сервісу, що приймає заявки (наприклад https://formspree.io/f/xxxxxxx або власний бекенд).
   Поки адреса порожня, заявки зберігаються лише в браузері відвідувача й до менеджерів НЕ доходять. */
window.SS_CONFIG = { formEndpoint: '' };
window.SS_SEND = function (req) {
  var u = window.SS_CONFIG && window.SS_CONFIG.formEndpoint;
  if (!u || !req) return Promise.resolve(false); // адреси немає: сторінка запропонує SMS або дзвінок
  try {
    var items = (req.items || []).map(function (i) { return i.n + ': ' + (i.q || '?') + ' ' + (i.u || '') + (i.pr ? ' × ' + i.pr + ' грн' + (i.sum ? ' = ' + i.sum + ' грн' : '') : ' (ціна за запитом)'); }).join('; ');
    return fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ type: req.type, name: req.name, phone: req.phone, city: req.city || '', area: req.area || '',
        needs: (req.needs || []).join(', '), message: req.msg || '', items: items, total: req.total ? req.total + ' грн' : '', page: location.href }) }).then(function (r) { return r.ok; }, function () { return false; });
  } catch (e) { return Promise.resolve(false); }
};
