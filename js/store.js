/* Lumimod store: filtering, search, product page, cart */
(function () {
  const P = window.LUMIMOD_PRODUCTS, C = window.LUMIMOD_CATEGORIES, SIZES = window.LUMIMOD_SIZES;
  const $ = id => document.getElementById(id);
  const fa = n => Number(n).toLocaleString('fa-IR');
  const money = n => fa(n) + ' تومان';
  const SUBS = window.LUMIMOD_SUBS; const state = { cat: 'all', sub: 'all', q: '', cart: [], pdp: null };
  try { state.cart = JSON.parse(localStorage.getItem('lumimod-cart') || '[]'); } catch (e) {}

  const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1800); };
  const card = p => `<article class="card" data-id="${p.id}"><div class="pic">${p.isNew ? '<span class="tag">جدید</span>' : ''}<img src="${p.img}" alt="${p.name}" loading="lazy"></div>
    <div class="info"><h3>${p.name}</h3><div class="en">${p.en}</div><div class="bar"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}" aria-label="افزودن به سبد"><svg class="ic"><use href="#i-plus"/></svg></button></div></div></article>`;

  function renderChips() {
    const html = C.map(c => `<button class="chip ${state.cat === c.id ? 'on' : ''}" data-cat="${c.id}">${c.label}</button>`).join('');
    $('chips').innerHTML = html;
    $('subchips').innerHTML = state.cat === 'hoodie' ? SUBS.map(c => `<button class="chip ${state.sub === c.id ? 'on' : ''}" data-sub="${c.id}">${c.label}</button>`).join('') : '';
    $('nav').innerHTML = C.map(c => `<button class="${state.cat === c.id ? 'on' : ''}" data-cat="${c.id}">${c.label}</button>`).join('');
  }
  function filtered() {
    const q = state.q.trim().toLowerCase();
    return P.filter(p => (state.cat === 'all' || p.cat === state.cat) && (state.cat !== 'hoodie' || state.sub === 'all' || p.sub === state.sub) && (!q || (p.name + ' ' + p.en + ' ' + p.color).toLowerCase().includes(q)));
  }
  function renderGrid() {
    const list = filtered();
    $('grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty">${(C.find(c => c.id === state.cat) || {}).soon && !state.q ? 'محصولات این دسته به‌زودی اضافه می‌شوند.' : 'محصولی پیدا نشد.'}</div>`;
    $('resultInfo').textContent = fa(list.length) + ' محصول';
    renderChips();
  }
  function renderStatic() {
    $('newGrid').innerHTML = P.filter(p => p.isNew).map(card).join('');
    $('heroImg').src = P[0].img; $('heroImg').alt = P[0].name;
    $('strip').innerHTML = Array(14).fill('<span>LUMIMOD</span><span>•</span><span>MEN’S WEAR</span><span>•</span>').join('');
    $('tiles').innerHTML = C.slice(1).map(c => { const p = P.find(x => x.cat === c.id), n = P.filter(x => x.cat === c.id).length; return `<button class="tile" data-cat="${c.id}">${p ? `<img src="${p.img}" alt="">` : '<i class="ph"></i>'}<div><b>${c.label}</b><span>${n ? fa(n) + ' محصول' : 'به‌زودی'}</span></div></button>`; }).join('');
  }
  function setCat(id, scroll) { state.cat = id; renderGrid(); showHome(); if (scroll) $('products').scrollIntoView({ behavior: 'smooth' }); $('nav').classList.remove('on'); }

  /* views */
  function showHome() { $('viewHome').hidden = false; $('viewProduct').hidden = true; state.pdp = null; }
  function showProduct(id, push) {
    const p = P.find(x => x.id === id); if (!p) return;
    state.pdp = { id, size: 'L', qty: 1 };
    $('viewHome').hidden = true; const v = $('viewProduct'); v.hidden = false;
    v.innerHTML = `<button class="back" id="back"><svg class="ic"><use href="#i-right"/></svg> بازگشت به فروشگاه</button><div class="pdp-grid">
      <div class="pdp-pic"><img src="${p.img}" alt="${p.name}"></div>
      <div><h1>${p.name}</h1><div class="en">${p.en}</div><div class="price">${money(p.price)}</div><p>${p.desc}</p>
        <div class="opt"><b>رنگ: ${p.color}</b><div class="swatches">${P.map(x => `<button class="sw ${x.id === p.id ? 'on' : ''}" data-open="${x.id}" title="${x.color}" style="background:${x.hex}" aria-label="${x.color}"></button>`).join('')}</div></div>
        <div class="opt"><b>سایز</b><div class="sizes">${SIZES.map(s => `<button class="sz ${s === 'L' ? 'on' : ''}" data-size="${s}">${s}</button>`).join('')}</div></div>
        <div class="opt"><b>تعداد</b><div class="qty"><button data-q="-1" aria-label="کم"><svg class="ic"><use href="#i-minus"/></svg></button><span id="qv">۱</span><button data-q="1" aria-label="زیاد"><svg class="ic"><use href="#i-plus"/></svg></button></div></div>
        <div class="buy"><button class="btn" id="pdpAdd">افزودن به سبد خرید</button></div></div></div>`;
    if (push !== false) location.hash = 'product/' + id;
    window.scrollTo({ top: 0 });
  }
  function route() {
    const h = location.hash.slice(1);
    if (h.startsWith('product/')) showProduct(h.slice(8), false);
    else if (!$('viewProduct').hidden) showHome();
  }

  /* cart */
  const save = () => { try { localStorage.setItem('lumimod-cart', JSON.stringify(state.cart)); } catch (e) {} };
  function addToCart(id, size, qty) {
    const k = state.cart.find(i => i.id === id && i.size === size);
    if (k) k.qty += qty; else state.cart.push({ id, size, qty });
    save(); renderCart(); toast('به سبد خرید اضافه شد');
  }
  function renderCart() {
    const n = state.cart.reduce((a, i) => a + i.qty, 0); $('count').textContent = fa(n);
    $('items').innerHTML = state.cart.length ? state.cart.map((i, idx) => { const p = P.find(x => x.id === i.id);
      return `<div class="item"><img src="${p.img}" alt=""><div class="meta"><b>${p.name}</b><br><small>سایز ${i.size} • ${p.color}</small><br>${fa(i.qty)} × ${money(p.price)}</div><button class="rm" data-rm="${idx}" aria-label="حذف"><svg class="ic"><use href="#i-trash"/></svg></button></div>`; }).join('')
      : '<p class="empty" style="padding:40px 0">سبد خرید شما خالی است.</p>';
    $('total').textContent = money(state.cart.reduce((a, i) => a + i.qty * P.find(x => x.id === i.id).price, 0));
  }
  const cartOpen = on => { $('drawer').classList.toggle('on', on); $('overlay').classList.toggle('on', on); };

  /* events */
  document.addEventListener('click', e => {
    const t = e.target.closest('button,.card,a'); if (!t) return;
    if (t.dataset.add) { e.stopPropagation(); addToCart(t.dataset.add, 'L', 1); return; }
    if (t.dataset.sub) { state.sub = t.dataset.sub; renderGrid(); return; }
    if (t.dataset.cat) { state.sub = 'all'; setCat(t.dataset.cat, true); return; }
    if (t.dataset.open) { showProduct(t.dataset.open); return; }
    if (t.classList.contains('card')) { showProduct(t.dataset.id); return; }
    if (t.id === 'back') { history.pushState('', '', location.pathname); showHome(); window.scrollTo({ top: 0 }); return; }
    if (t.dataset.size) { state.pdp.size = t.dataset.size; document.querySelectorAll('.sz').forEach(b => b.classList.toggle('on', b === t)); return; }
    if (t.dataset.q) { state.pdp.qty = Math.max(1, state.pdp.qty + +t.dataset.q); $('qv').textContent = fa(state.pdp.qty); return; }
    if (t.id === 'pdpAdd') { addToCart(state.pdp.id, state.pdp.size, state.pdp.qty); cartOpen(true); return; }
    if (t.dataset.rm) { state.cart.splice(+t.dataset.rm, 1); save(); renderCart(); return; }
    if (t.closest('#cartBtn')) cartOpen(true);
    if (t.id === 'closeCart') cartOpen(false);
    if (t.id === 'checkout') toast('این بخش نمایشی است؛ ثبت سفارش واقعی وجود ندارد');
    if (t.closest('#menuBtn')) $('nav').classList.toggle('on');
    if (t.closest('#searchBtn')) $('searchBox').classList.toggle('on');
    if (t.tagName === 'A' && t.getAttribute('href') && t.getAttribute('href')[0] === '#' && !$('viewProduct').hidden) { showHome(); }
  });
  $('overlay').onclick = () => cartOpen(false);
  $('q').addEventListener('input', e => { state.q = e.target.value; showHome(); renderGrid(); });
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { if (e.key === 'Escape') cartOpen(false); });

  renderStatic(); renderGrid(); renderCart(); route();
  window.LumimodStore = { showProduct, addToCart };
})();
