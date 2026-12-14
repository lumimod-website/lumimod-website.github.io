/* Lumimod welcome rail — integrated first screen. Uses the same local product images as the store. */
(function () {
  const P = window.LUMIMOD_PRODUCTS.map(p => Object.assign({}, p, { img: p.img.replace('assets/products', 'assets/rail') })), N = P.length, $ = id => document.getElementById(id);
  const fa = n => Number(n).toLocaleString('fa-IR'), W = $('welcome'), art = $('art');
  let SLOT = 108, OPEN = 90;
  let AW = 1500, CX = 750, hov = -1, open = -1, G = [];
  const HANGER = '<svg class="hang" viewBox="0 0 130 70"><path d="M65 4c-8 0-12 5-12 10 0 4 4 6 7 8" fill="none" stroke="#14213d" stroke-width="3" stroke-linecap="round"/><path d="M62 24 6 58c-3 2-1 8 3 8h112c4 0 6-6 3-8L68 24" fill="none" stroke="#14213d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  function fit() {
    /* fit by HEIGHT, then let the artboard grow sideways so it always fills the whole screen (no side bars) */
    const mob = innerWidth < 720, k = innerHeight / 1000;
    AW = Math.max(innerWidth / k, 320); CX = AW / 2;
    const edge = Math.round(Math.max(24, AW * 0.035));
    const land = mob && innerWidth > innerHeight;
    /* garment scale + turn angle are CSS variables: smaller on phones so neighbours stay distinguishable */
    const gs = mob ? (land ? .74 : .56) : Math.min(1, Math.max(.8, AW / 1500 + .25));
    art.style.setProperty('--gs', gs.toFixed(3)); art.style.setProperty('--ry', mob ? '-58deg' : '-52deg');
    SLOT = Math.max(mob ? 44 : 38, Math.min(mob ? 96 : 165, (AW - 2 * edge - 289 * gs * .55) / (N - 1)));
    OPEN = mob ? 74 : Math.max(70, Math.min(100, AW * 0.06));
    art.style.width = AW + 'px'; $('rack').style.width = AW + 'px';
    art.style.transform = `scale(${k})`; art.style.left = (innerWidth - AW * k) / 2 + 'px'; art.style.top = (innerHeight - 1000 * k) / 2 + 'px';
    art.style.setProperty('--aw', AW + 'px'); art.classList.toggle('narrow', AW < 560);
    $('rail').style.left = $('rail').style.right = edge + 'px';
    $('hint').textContent = '';
    /* desktop: garments take the mouse (rack itself is click-through). phone: rack takes the tap and picks the nearest garment.
       NB: pointer-events is inherited, so garments must be set to 'auto' explicitly - '' would inherit 'none' from the rack and kill hover. */
    G.forEach(g => g.style.pointerEvents = mob ? 'none' : 'auto'); $('rack').style.pointerEvents = mob ? 'auto' : 'none';
    layout();
  }
  document.querySelectorAll('#wband div').forEach(d => d.innerHTML = Array(14).fill('<span>LUMIMOD</span><span>•</span><span>MEN’S WEAR</span><span>•</span>').join(''));

  G = P.map((p, k) => {
    const d = document.createElement('div'); d.className = 'g'; d.setAttribute('role', 'button'); d.setAttribute('aria-label', p.name);
    d.innerHTML = `<div class="sw3"><div class="wind">${HANGER}<img class="cl" src="${p.img}" alt="${p.name}"></div></div>`;
    /* per-garment variation: resting angle, turn toward viewer, wind timing (all CSS-driven, no JS loop) */
    const r = n => { const x = Math.sin((k + 1) * 12.9898 * n) * 43758.5453; return x - Math.floor(x); };
    d.style.setProperty('--tilt', ((r(1) - .5) * 2.4).toFixed(2) + 'deg');
    d.style.setProperty('--yaw', ((r(2) - .5) * 8).toFixed(1) + 'deg');
    d.style.setProperty('--wdur', (6.5 + r(3) * 3.5).toFixed(2) + 's');
    d.style.setProperty('--wdelay', (-r(4) * 9).toFixed(2) + 's');
    d.style.setProperty('--wamp', (.55 + r(5) * .5).toFixed(2) + 'deg');
    $('rack').appendChild(d);
    d.addEventListener('pointerenter', e => { if (open < 0 && e.pointerType === 'mouse') { hov = k; layout(); } });
    d.addEventListener('click', () => { if (open < 0) { if (hov !== k && matchMedia('(hover:none)').matches) { hov = k; layout(); } else openG(k); } });
    return d;
  });
  $('rack').addEventListener('pointerleave', e => { if (open < 0 && e.pointerType === 'mouse') { hov = -1; layout(); } });

  /* phones: neighbours overlap, so a tap picks the nearest garment by position */
  $('rack').addEventListener('click', e => {
    if (innerWidth >= 720 || open >= 0) return;
    const b = art.getBoundingClientRect(), k = b.width / AW, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k;
    if (y < 230 || y > 580) return;
    let best = 0, bd = 1e9; G.forEach((g, i) => { const d = Math.abs(parseFloat(g.style.left) - x); if (d < bd) { bd = d; best = i; } });
    if (hov === best) openG(best); else { hov = best; layout(); }
  });
  function layout() {
    G.forEach((g, k) => { let x = CX + (k - (N - 1) / 2) * SLOT; if (hov >= 0 && k !== hov) x += Math.sign(k - hov) * OPEN; g.style.left = x + 'px'; g.classList.toggle('face', k === hov); });
    const c = $('cap');
    if (hov >= 0) { c.style.left = G[hov].style.left; c.firstChild.textContent = P[hov].name; c.lastChild.textContent = fa(P[hov].price) + ' تومان'; c.classList.add('on'); } else c.classList.remove('on');
  }
  const big = $('big'), big2 = $('big2'), EASE = 'cubic-bezier(.2,.8,.2,1)';
  function fill(k) { const i = $('info'); i.querySelector('.num').textContent = fa(k + 1) + ' / ' + fa(N); i.querySelector('.nm').textContent = P[k].name; i.querySelector('.pr').textContent = fa(P[k].price) + ' تومان'; }
  function openG(k) {
    if (open >= 0) return; open = k; hov = k; layout();
    const gx = parseFloat(G[k].style.left); big.getAnimations().forEach(x => x.cancel()); big.src = P[k].img; fill(k); W.classList.add('open');
    big.animate([{ transform: `translate(${gx - CX}px,-8px) scale(.6)`, opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: EASE, fill: 'forwards' });
    G[k].style.visibility = 'hidden';
  }
  function step(d) {
    if (open < 0) return; const from = open; open = (open + d + N) % N; fill(open);
    G[from].style.visibility = ''; G[open].style.visibility = 'hidden'; hov = open; layout();
    big2.src = P[from].img; big2.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 120}px) scale(.94)`, opacity: 0 }], { duration: 600, easing: EASE });
    big.getAnimations().forEach(x => x.cancel()); big.src = P[open].img;
    big.animate([{ transform: `translateX(${d * 120}px) scale(.94)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: EASE, fill: 'forwards' });
  }
  function closeG() {
    if (open < 0) return; const k = open, gx = parseFloat(G[k].style.left);
    big.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${gx - CX}px,-8px) scale(.6)`, opacity: 1 }], { duration: 650, easing: EASE, fill: 'forwards' });
    W.classList.remove('open');
    setTimeout(() => { G[k].style.visibility = ''; big.getAnimations().forEach(x => x.cancel()); big.style.opacity = 0; open = -1; hov = -1; layout(); }, 650);
  }
  function enter() { W.classList.add('gone'); document.body.classList.remove('lock'); }
  function show() { W.classList.remove('gone'); document.body.classList.add('lock'); }
  $('enterStore').onclick = $('skip').onclick = enter;
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('wclose').onclick = closeG; document.querySelector('#det .hit').onclick = closeG;
  $('wView').onclick = () => { const id = P[open].id; closeG(); enter(); window.LumimodStore.showProduct(id); };
  $('wAdd').onclick = () => window.LumimodStore.addToCart(P[open].id, 'L', 1);
  $('replay').onclick = () => { show(); window.scrollTo({ top: 0 }); };
  addEventListener('resize', fit);
  addEventListener('keydown', e => {
    if (W.classList.contains('gone')) return;
    if (open >= 0) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'Escape') closeG(); }
    else { if (e.key === 'ArrowRight') { hov = Math.min(N - 1, hov + 1); layout(); } if (e.key === 'ArrowLeft') { hov = Math.max(0, hov < 0 ? N - 1 : hov - 1); layout(); } if (e.key === 'Enter' && hov >= 0) openG(hov); }
  });
  /* deep link to a product skips the welcome */
  if (location.hash.startsWith('#product/')) enter();
  fit();
})();
