/* The Marketplace: show one kind of business, and switch between paying monthly and for the year. Prices come from plans.js. */
(function () {
  var U = HXU, all = function (s) { return [].slice.call(document.querySelectorAll(s)); }, y = /[?&]pay=year/.test(location.search) ? 1 : 0, sw = all('.pl-sw button'), when = function (n, o) { var d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-US', o || { month: 'long', day: 'numeric' }); };
  function draw() {
    document.body.classList.toggle('pl-yr', !!y); sw.forEach(function (b, i) { b.setAttribute('aria-pressed', i === y); });
    all('[data-price]').forEach(function (e) { U.roll(e, U.mo(e.dataset.price, y)); });
    all('a[data-get]').forEach(function (a) { a.href = 'start.html?' + a.dataset.get + (y ? '&pay=year' : ''); });
    all('a[data-go]').forEach(function (a) { a.href = a.dataset.go + (y ? '?pay=year' : ''); });
    all('[data-today]').forEach(function (e) { var k = e.dataset.today; e.textContent = U.usd(U.due(k, y)) + (y ? ', for 12 months' : ''); });
    all('[data-save]').forEach(function (e) { e.textContent = 'save ' + U.usd(U.save(e.dataset.save)); });
  }
  sw.forEach(function (b, i) { b.addEventListener('click', function () { y = i; draw(); }); });
  all('[data-days]').forEach(function (e) { e.textContent = when(+e.dataset.days); });
  var f = all('.fl button'), rows = all('.li[data-cat]');
  f.forEach(function (b) { b.addEventListener('click', function () { f.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); rows.forEach(function (r) { r.hidden = b.dataset.c !== 'all' && r.dataset.cat !== b.dataset.c; }); }); });
  draw();
})();
