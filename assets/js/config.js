/* Налаштування сайту.
   formEndpoint: адреса сервісу, що приймає заявки (наприклад https://formspree.io/f/xxxxxxx або власний бекенд).
   Поки адреса порожня, заявки зберігаються лише в браузері відвідувача й до менеджерів НЕ доходять. */
window.SS_CONFIG = { formEndpoint: '' };
window.SS_SEND = function (req) {
  var u = window.SS_CONFIG && window.SS_CONFIG.formEndpoint;
  if (!u || !req) return;
  try {
    var items = (req.items || []).map(function (i) { return i.n + ' — ' + (i.q || '?') + ' ' + (i.u || ''); }).join('; ');
    fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ type: req.type, name: req.name, phone: req.phone, city: req.city || '', area: req.area || '',
        needs: (req.needs || []).join(', '), message: req.msg || '', items: items, page: location.href }) });
  } catch (e) {}
};
