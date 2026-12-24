const TIERS = { 1: 'Instant Buy', 2: 'My Top Pick', 3: 'Best Value', 4: 'Honorable Mention', 5: 'Overpriced' };
const TIER_SAY = {
  1: 'Spek dan harganya udah pas. Nggak usah kelamaan mikir.',
  2: 'Pilihan pribadi gw kalau budgetnya masuk.',
  3: 'Paling banyak dapetnya buat harga segini.',
  4: 'Layak dilirik, tapi ada kompromi yang harus kamu terima.',
  5: 'Laptopnya oke, harganya yang belum. Tunggu diskon.'
};
const RANGES = {
  all: ['Semua harga', () => true],
  low: ['Di bawah 10 jt', l => l.price < 10e6],
  mid: ['10–14 jt', l => l.price >= 10e6 && l.price < 14e6],
  high: ['14 jt ke atas', l => l.price >= 14e6]
};
const SORTS = {
  tier: (a, b) => a.tier - b.tier || a.price - b.price,
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  rating: (a, b) => b.kuliah - a.kuliah || a.tier - b.tier,
  battery: (a, b) => b.bat[1] - a.bat[1] || a.price - b.price,
  weight: (a, b) => a.weight - b.weight,
  gaming: (a, b) => b.gaming - a.gaming || a.tier - b.tier
};
const EASE = 'cubic-bezier(.22, 1, .36, 1)';

const $ = id => document.getElementById(id);
const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const cutout = l => `images/cut/${l.id}.webp`;
// Laptop baru yang belum punya foto potongan memakai foto biasa
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.src.includes('/images/cut/')) e.target.src = e.target.src.replace('/cut/', '/');
}, true);
const byId = id => LAPTOPS.find(l => l.id === id);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const jt = n => 'Rp' + (n / 1e6).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' jt';
const tgl = d => new Date(d + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const shopUrl = s => 'https://shopee.co.id/product/' + s;
const heavy = l => Math.max(1.5, Math.round(l.bat[0] * 4.5) / 10);
const dec = n => n.toLocaleString('id-ID');
// Selisih dengan harga sebelumnya, misalnya "Naik 2,1 jt"
const moved = l => {
  const d = l.was ? l.price - l.was[0] : 0;
  return d && !l.habis ? `${d > 0 ? 'Naik' : 'Turun'} ${(Math.abs(d) / 1e6).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} jt` : '';
};
const dropped = l => l.was && l.price < l.was[0];
const waMe = t => 'https://wa.me/6285770038502?text=' + encodeURIComponent(t);
const brand = l => /intel/i.test(l.cpu) ? 'intel' : 'amd';

const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

const state = { range: 'all', tier: 0, brand: '', max: null, q: '', sort: 'tier', onlyWish: false, ready: false, wish: new Set(store.get('wl', []).filter(byId)), cmp: [] };

/* Suara: disintesis langsung, mati sampai pengunjung menyalakannya */
const snd = {
  on: store.get('sound', false), ctx: null,
  play(fn) {
    if (!this.on) return;
    this.ctx ??= new AudioContext();
    this.ctx.resume();
    fn(this.ctx, this.ctx.currentTime);
  },
  tone(type, f, len, vol) {
    this.play((c, t) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + len);
    });
  },
  tick(k) { this.tone('square', 900 + k * 700, .018, .035); if (this.on) navigator.vibrate?.(4); },
  pop() { this.tone('sine', 520, .09, .12); },
  // Akor dengan delay, tiap injakan ganti akor
  chord() {
    this.play((c, t) => {
      const roots = [[110, 164.8, 220, 277.2, 329.6], [92.5, 138.6, 185, 277.2, 329.6], [73.4, 146.8, 220, 277.2, 370]];
      const notes = roots[this.n = ((this.n ?? -1) + 1) % 3];
      const lp = c.createBiquadFilter(), out = c.createGain(), dl = c.createDelay(1), fb = c.createGain();
      lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1500, t + .25); lp.frequency.exponentialRampToValueAtTime(300, t + 1.8);
      out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(.045, t + .06); out.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
      dl.delayTime.value = .27; fb.gain.value = .42;
      lp.connect(out); out.connect(c.destination); out.connect(dl); dl.connect(fb).connect(dl); dl.connect(c.destination);
      for (const f of notes) for (const d of [-9, 8]) {
        const o = c.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d;
        o.connect(lp); o.start(t); o.stop(t + 2);
      }
      setTimeout(() => dl.disconnect(), 5000);
    });
  }
};

/* Bagian kecil yang dipakai di beberapa tempat */
// Semua meter searah: makin penuh makin bagus. Berat dibalik, makin ringan makin penuh.
const rank = (v, steps) => 1 + steps.filter(s => v >= s).length;
const meter = (label, val, n) => `<div class="meter"><p>${label} <b>${val}</b></p><div>${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div></div>`;
const meters = l => `<div class="meters">
  ${meter('Baterai', `~${l.bat[1]} jam`, rank(l.bat[1], [7, 9, 12, 16]))}
  ${meter('Berat', `${dec(l.weight)} kg`, rank(-l.weight, [-1.9, -1.65, -1.45, -1.25]))}
  ${meter('Kuliah/kerja', `${l.kuliah}/5`, l.kuliah)}
  ${meter('Gaming', `${l.gaming}/5`, l.gaming)}
</div>`;
const upg = (yes, no) => `<span class="up">${yes ? 'bisa upgrade' : no}</span>`;
const specs = l => `<dl class="specs">
  <dt>CPU</dt><dd>${l.cpu}</dd>
  <dt>GPU</dt><dd>${l.gpu}</dd>
  <dt>RAM</dt><dd>${l.ram} ${upg(l.ramUp, 'soldered')}</dd>
  <dt>SSD</dt><dd>${l.ssd} ${upg(l.ssdUp, 'slot terbatas')}</dd>
</dl>`;

const cards = new Map(LAPTOPS.map(l => {
  const el = document.createElement('article');
  el.className = l.habis ? 'card gone' : 'card';
  el.dataset.id = l.id;
  el.innerHTML = `
    <button class="pic" data-act="open" aria-haspopup="dialog" aria-label="Detail ${l.name}">
      <img src="${cutout(l)}" alt="" width="600" height="480" loading="lazy" decoding="async">
      <span class="peek"><span>Baterai<b>~${l.bat[1]} jam</b></span><span>Berat<b>${dec(l.weight)} kg</b></span><span>Gaming<b>${l.gaming}/5</b></span></span>
      ${l.habis ? '<span class="flag">Stok habis</span>' : l.verify ? '<span class="flag">Cek varian</span>' : ''}
    </button>
    <div class="quick">
      <button class="icon-btn cmp" data-act="cmp" aria-pressed="false" aria-label="Bandingkan ${l.name}" title="Bandingkan">${icon('scale')}</button>
      <button class="icon-btn heart" data-act="wish" aria-pressed="false" aria-label="Simpan ${l.name} ke wishlist" title="Wishlist">${icon('heart')}</button>
    </div>
    <h4><button data-act="open" aria-haspopup="dialog" tabindex="-1">${l.name}</button></h4>
    <p class="sub">${l.cpu}, ${l.ram.split(' ')[0]}</p>
    <p class="price">${jt(l.price)}${moved(l) ? `<small class="${dropped(l) ? 'down' : ''}">${moved(l)}</small>` : ''}</p>`;
  return [l.id, el];
}));

/* Daftar */
const groups = {};
function group(key, title, say) {
  const g = groups[key] ??= Object.assign(document.createElement('div'), { className: title ? 'group' : 'group flat' });
  if (!g.firstChild) g.innerHTML = (title ? `<div class="g-head"><h3>${title} <small></small></h3><p>${say}</p><button class="link g-all" data-all aria-expanded="false">Lihat semua</button></div>` : '') + '<div class="cards"></div>';
  return g;
}
function layout(list) {
  const fill = (g, ls) => {
    g.lastElementChild.replaceChildren(...ls.map(l => cards.get(l.id)));
    const n = g.querySelector('.g-head small');
    if (n) { n.textContent = ls.length; g.querySelector('.g-all').hidden = ls.length < 3; }
    return g;
  };
  if (!list.length) return [];
  if (state.sort !== 'tier') return [fill(group('flat'), list)];
  return Object.keys(TIERS).flatMap(t => {
    const ls = list.filter(l => l.tier === +t);
    return ls.length ? [fill(group(t, TIERS[t], TIER_SAY[t]), ls)] : [];
  });
}

const matches = (l, q) => {
  const hay = `${/2[25]6V/.test(l.cpu) ? 'lunar lake ' : ''}${l.name} ${l.cpu} ${l.gpu} ${l.ram} ${l.ssd} ${TIERS[l.tier]}`.toLowerCase();
  return q.trim().toLowerCase().split(/\s+/).every(w => hay.includes(w));
};
function filtered() {
  return LAPTOPS.filter(l => RANGES[state.range][1](l)
    && (!state.onlyWish || state.wish.has(l.id))
    && (!state.ready || !l.habis)
    && (!state.tier || l.tier === state.tier)
    && (!state.brand || brand(l) === state.brand)
    && (!state.max || l.price <= state.max)
    && matches(l, state.q)).sort((a, b) => !!a.habis - !!b.habis || SORTS[state.sort](a, b));
}

const nearView = r => r.bottom > -300 && r.top < innerHeight + 300;

function render() {
  const grid = $('grid'), list = filtered(), move = !calm() && grid.childElementCount;
  const before = new Map();
  if (move) for (const el of grid.querySelectorAll('.card')) before.set(el.dataset.id, el.getBoundingClientRect());

  grid.replaceChildren(...layout(list));
  const noWish = state.onlyWish && !state.wish.size;
  $('empty').hidden = list.length > 0;
  $('empty-t').textContent = noWish ? 'Wishlist masih kosong' : 'Nggak ada yang cocok';
  $('empty-p').textContent = noWish ? 'Tap ikon hati di foto laptop buat nyimpen kandidatmu.' : 'Coba kata kunci lain atau reset filternya.';

  if (move) {
    // baca semua posisi dulu, baru animasikan, supaya layout cuma dihitung sekali
    const after = list.map(l => [cards.get(l.id), before.get(l.id), cards.get(l.id).getBoundingClientRect()]);
    let n = 0;
    for (const [el, a, b] of after) {
      if (!nearView(b)) continue;
      el.getAnimations().forEach(x => x.cancel());
      if (a && nearView(a)) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 480, easing: EASE });
      } else {
        el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(n++, 6) * 40, easing: EASE, fill: 'backwards' });
      }
    }
  }
  renderTools(list.length);
}

function renderTools(n) {
  for (const [id, v] of [['f-range', state.range], ['f-tier', state.tier || ''], ['f-brand', state.brand]]) {
    $(id).value = v;
    $(id).classList.toggle('set', !!v && v !== 'all');
  }
  $('sort').value = state.sort;
  if ($('search').value !== state.q) $('search').value = state.q;
  $('result').textContent = `${n} dari ${LAPTOPS.length} laptop${state.max ? `, maksimal Rp${state.max / 1e6} jt` : ''}`;
  $('reset').hidden = !(state.range !== 'all' || state.tier || state.brand || state.max || state.q || state.onlyWish || state.ready);
  $('wish-n').textContent = state.wish.size;
  $('wish-btn').setAttribute('aria-pressed', state.onlyWish);
  $('ready-btn').setAttribute('aria-pressed', state.ready);
}

function movePill(tabs) {
  const on = tabs.querySelector('[aria-selected="true"]'), pill = tabs.querySelector('.pill');
  if (!on || !on.offsetWidth) return;
  pill.style.width = on.offsetWidth + 'px';
  pill.style.transform = `translateX(${on.offsetLeft}px)`;
}

function reset() { Object.assign(state, { range: 'all', tier: 0, brand: '', max: null, q: '', onlyWish: false, ready: false }); }

function toList() { $('list').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }

/* Wishlist & compare */
function toggleWish(id) {
  const on = !state.wish.has(id), btn = cards.get(id).querySelector('.heart');
  on ? state.wish.add(id) : state.wish.delete(id);
  store.set('wl', [...state.wish]);
  btn.setAttribute('aria-pressed', on);
  if (on && !calm()) btn.firstElementChild.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  toast(on ? 'Disimpan ke wishlist' : 'Dihapus dari wishlist');
  snd.pop();
  state.onlyWish ? render() : renderTools(filtered().length);
}

function toggleCmp(id) {
  if (state.cmp.includes(id)) state.cmp = state.cmp.filter(x => x !== id);
  else if (state.cmp.length === 3) return toast('Maksimal 3 laptop untuk dibandingkan');
  else { state.cmp.push(id); }
  snd.pop();
  renderTray();
  if (state.cmp.includes(id)) flyToTray(id);
}

function renderTray() {
  document.body.classList.toggle('has-tray', state.cmp.length > 0);
  $('slots').innerHTML = [0, 1, 2].map(i => {
    const l = byId(state.cmp[i]);
    return l ? `<div class="slot" data-slot="${l.id}"><img src="${cutout(l)}" alt=""><button data-rm="${l.id}" aria-label="Hapus ${l.name} dari perbandingan">${icon('x')}</button></div>` : '<div class="slot"></div>';
  }).join('');
  $('cmp-go').textContent = state.cmp.length < 2 ? 'Pilih 1 lagi' : `Bandingkan ${state.cmp.length}`;
  $('cmp-go').disabled = state.cmp.length < 2;
  for (const [id, el] of cards) {
    const on = state.cmp.includes(id), b = el.querySelector('.cmp');
    el.classList.toggle('picked', on);
    b.setAttribute('aria-pressed', on);
  }
}

function flyToTray(id) {
  const from = cards.get(id).querySelector('.pic img'), slot = document.querySelector(`[data-slot="${id}"] img`);
  if (calm() || !slot) return;
  const a = from.getBoundingClientRect(), tray = $('tray');
  tray.style.transition = 'none'; const b = slot.getBoundingClientRect(); tray.style.transition = '';
  if (a.bottom < 0 || a.top > innerHeight) return;
  const g = from.cloneNode();
  g.alt = '';
  Object.assign(g.style, { inset: 'auto', position: 'fixed', zIndex: 40, left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', objectFit: 'contain', maxWidth: 'none', transformOrigin: '0 0', pointerEvents: 'none', margin: 0 });
  document.body.append(g);
  slot.style.opacity = 0;
  const done = () => { g.remove(); slot.style.opacity = ''; };
  g.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})` }], { duration: 480, easing: 'cubic-bezier(.4, 0, .2, 1)' }).finished.then(done, done);
}

function openCompare() {
  const ls = state.cmp.map(byId);
  if (ls.length < 2) return;
  const row = (label, show, score, dir) => {
    const vals = score && ls.map(score), top = score && Math[dir](...vals), tie = score && vals.every(v => v === top);
    const same = ls.every(l => show(l) === show(ls[0]));
    return `<tr${same ? ' class="same"' : ''}><th scope="row">${label}</th>${ls.map(l => `<td class="num"><span class="${score && !tie && score(l) === top ? 'best' : ''}">${show(l)}</span></td>`).join('')}</tr>`;
  };
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('cmp-table').style.setProperty('--n', ls.length);
  $('cmp-table').innerHTML = `<thead><tr><th><span class="sr">Spesifikasi</span></th>${ls.map(l => `<th scope="col"><div><img src="${cutout(l)}" alt=""></div>${l.name}</th>`).join('')}</tr></thead><tbody>
    ${row('Harga', l => rp(l.price) + (l.habis ? '<br>stok habis' : ''), l => l.habis ? Infinity : l.price, 'min')}
    ${row('Tier', l => TIERS[l.tier])}
    ${row('CPU', l => l.cpu)}${row('GPU', l => l.gpu)}
    ${row('RAM', l => `${l.ram}<br>${upg(l.ramUp, 'soldered')}`)}
    ${row('SSD', l => `${l.ssd}<br>${upg(l.ssdUp, 'slot terbatas')}`)}
    ${row('Baterai ringan', l => `~${l.bat[1]} jam`, l => l.bat[1], 'max')}
    ${row('Baterai berat', l => `~${dec(heavy(l))} jam`, heavy, 'max')}
    ${row('Berat', l => `${dec(l.weight)} kg`, l => l.weight, 'min')}
    ${row('Kuliah/kerja', l => `${l.kuliah}/5`, l => l.kuliah, 'max')}
    ${row('Gaming', l => `${l.gaming}/5`, l => l.gaming, 'max')}
    ${row('Kelebihan', l => ul(l.pros))}${row('Kekurangan', l => ul(l.cons))}
  </tbody>`;
  history.replaceState(null, '', '#banding=' + state.cmp.join());
  show($('compare'));
}
$('only-diff').addEventListener('change', e => $('cmp-table').classList.toggle('only-diff', e.target.checked));
$('cmp-share').addEventListener('click', () => share('Bandingin laptop ini', location.href));
$('compare').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

async function share(title, url) {
  // Menu bagikan bawaan dipakai di HP, di komputer link-nya langsung disalin
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { return await navigator.share({ title, url }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast('Link disalin'); }
  catch { toast('Gagal menyalin link'); }
}

/* Dialogs */
function show(d) {
  if (!document.querySelector('dialog[open]')) document.documentElement.style.setProperty('--sbw', innerWidth - document.documentElement.clientWidth + 'px');
  d.classList.remove('closing'); if (!d.open) d.showModal(); d.scrollTop = 0; }
function hide(d) {
  if (!d.open || d.classList.contains('closing')) return;
  d.classList.add('closing');
  setTimeout(() => { d.close(); d.classList.remove('closing'); }, calm() ? 0 : 180);
}
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) hide(d); });
  d.addEventListener('cancel', e => { if (e.target === d) { e.preventDefault(); hide(d); } });
  // Di HP pop up-nya bisa ditarik ke bawah lewat judulnya buat nutup
  let y0 = null, dy = 0;
  d.addEventListener('touchstart', e => { y0 = innerWidth <= 560 && e.touches.length === 1 && e.target.closest('.d-head') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  d.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    d.style.transition = 'none';
    d.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  const drop = e => {
    if (y0 == null) return;
    y0 = null;
    d.style.transition = d.style.transform = '';
    if (e.type === 'touchend' && dy > 90) hide(d);
  };
  d.addEventListener('touchend', drop);
  d.addEventListener('touchcancel', drop);
}

// Laptop yang masih ada dan paling dekat: harga, tier, gaming, baterai, berat
const near = l => LAPTOPS.filter(x => x !== l && !x.habis)
  .map(x => [Math.abs(x.price - l.price) / 1.5e6 + Math.max(0, x.tier - 2) * .4 + Math.abs(x.gaming - l.gaming) * .8
    + Math.abs(x.bat[1] - l.bat[1]) / 6 + Math.abs(x.weight - l.weight) * 1.5 + (x.ram.split(' ')[0] === l.ram.split(' ')[0] ? 0 : .8), x])
  .sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);

let current = null;
function openDetail(id, from) {
  const l = byId(id), url = location.href.split('#')[0] + '#' + id;
  const wa = encodeURIComponent(`Cek laptop ini: ${l.name}, ${jt(l.price)} (${TIERS[l.tier]}). ${url}`);
  const many = l.shopee.length > 1;
  current = id;
  const fill = () => {
    $('detail').innerHTML = `
    <div class="d-head"><h2 id="d-title">${l.name}</h2>
      <button class="icon-btn" data-step="-1" aria-label="Laptop sebelumnya">${icon('left')}</button><button class="icon-btn" data-step="1" aria-label="Laptop berikutnya">${icon('right')}</button>
      <button class="icon-btn" data-close aria-label="Tutup">${icon('x')}</button></div>
    <div class="d-body">
      <div>
        <div class="d-pic"><img src="${cutout(l)}" alt="${l.name}"></div>
        ${l.note ? `<p class="d-note${l.verify ? ' warn' : ''}">${l.verify ? '<b>Konfirmasi dulu.</b> ' : ''}${l.note}</p>` : ''}
      </div>
      <div>
        <p class="d-say"><b>${TIERS[l.tier]}.</b> ${TIER_SAY[l.tier]}</p>
        <p class="d-price">${rp(l.price)}</p>
        ${moved(l) ? `<p class="d-was"><b class="${dropped(l) ? 'down' : ''}">${moved(l)}</b> dari ${rp(l.was[0])} (${tgl(l.was[1])})</p>` : ''}
        <p class="d-meta">${l.habis ? 'Stok habis. Ini harga terakhir, dicek' : 'Harga dicek'} ${tgl(l.checked)}${l.store ? `, ${l.store}` : ''}.${l.habis ? '' : ' Bisa berubah sewaktu-waktu.'} <a class="link" href="${waMe(l.habis ? `Halo, gw nemu ${l.name} yang masih ada stoknya. Link: ` : `Halo, link atau harga ${l.name} udah beda. ${url}`)}" target="_blank" rel="noopener">${l.habis ? 'Nemu yang masih jual? Kabarin' : 'Harga beda atau link mati? Kabarin'}</a></p>
        ${specs(l)}
        ${l.habis ? '' : '<button class="link d-save">Kapan kebeli kalau nabung?</button>'}
      </div>
      <div class="d-met">${meters(l)}
        <p class="d-meta">Baterai beban berat ~${dec(heavy(l))} jam. Semua angka baterai perkiraan.</p></div>
      <div class="pc"><h3>Kelebihan</h3><ul>${l.pros.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul></div>
      <div class="pc con"><h3>Kekurangan</h3><ul>${l.cons.map(p => `<li>${icon('x')}<span>${p}</span></li>`).join('')}</ul></div>
      <section class="near"><h3>${l.habis ? 'Gantinya yang masih ada' : 'Yang mirip'}</h3><div>${near(l).map(x => `<button data-open="${x.id}"><img src="${cutout(x)}" alt="" loading="lazy"><span><b>${x.name}</b>${jt(x.price)}, ${TIERS[x.tier]}</span></button>`).join('')}</div></section>
      <button class="d-setup"><span><b>Udah beli yang ini?</b> Tes dulu unitnya di sini, baru lanjut 4 langkah setup.</span>${icon('right')}</button>
    </div>
    <div class="d-links">
      ${l.habis ? `<a class="btn btn-main" href="https://shopee.co.id/search?keyword=${encodeURIComponent(l.name)}" target="_blank" rel="noopener">${icon('bag')}Cari di Shopee</a>` : ''}${l.shopee.map((s, i) => `<a class="btn btn-main" href="${shopUrl(s)}" target="_blank" rel="noopener">${icon('bag')}Shopee${many ? ' ' + (i + 1) : ''}</a>`).join('')}
      ${l.review.map((r, i) => `<a class="btn btn-line" href="${r}" target="_blank" rel="noopener">${icon('play')}Review${l.review.length > 1 ? ' ' + (i + 1) : ''}</a>`).join('')}
      <a class="btn btn-line" href="https://wa.me/?text=${wa}" target="_blank" rel="noopener">${icon('chat')}Share WA</a>
    </div>`;
    show($('detail'));
  };
  history.replaceState(null, '', '#' + id);
  if (!from || calm() || !document.startViewTransition) return fill();
  // Foto di kartu membesar jadi foto di detail
  const root = document.documentElement;
  root.classList.add('vt');
  from.style.viewTransitionName = 'laptop';
  const vt = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    fill();
    $('detail').querySelector('.d-pic img').style.viewTransitionName = 'laptop';
  });
  const done = () => { const i = $('detail').querySelector('.d-pic img'); if (i) i.style.viewTransitionName = ''; root.classList.remove('vt'); };
  vt.finished.then(done, done);
}
function stepDetail(n) {
  const shownIds = [...$('grid').querySelectorAll('.card')].map(c => c.dataset.id);
  const ids = shownIds.includes(current) ? shownIds : LAPTOPS.map(l => l.id);
  openDetail(ids[(ids.indexOf(current) + n + ids.length) % ids.length]);
  $('detail').querySelector(`[data-step="${n}"]`).focus();
  if (!calm()) $('detail').querySelector('.d-body').animate([{ opacity: 0, transform: `translateX(${n * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
}
$('detail').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') stepDetail(-1);
  if (e.key === 'ArrowRight') stepDetail(1);
});
$('detail').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

function setTab(t) {
  for (const b of $('guide').querySelectorAll('[role=tab]')) {
    b.setAttribute('aria-selected', b.dataset.tab === t);
    b.tabIndex = b.dataset.tab === t ? 0 : -1;
    $('panel-' + b.dataset.tab).hidden = b.dataset.tab !== t;
  }
  movePill($('g-tabs'));
  $('guide').scrollTop = 0;
}
function openGuide(t, n) {
  show($('guide'));
  setTab(t);
  const art = n && $('panel-' + t).querySelectorAll('article')[n];
  if (art) $('guide').scrollTop = art.offsetTop - $('g-tabs').offsetHeight - $('guide').querySelector('.d-head').offsetHeight - 8;
}

let toastT;
function toast(msg) {
  const t = $('toast');
  // popover menaruh toast di atas dialog yang sedang terbuka
  if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
  t.textContent = msg;
  t.offsetWidth;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2000);
}

/* Pedal */
// Batas knob budget ikut harga laptop yang masih ada, jadi pedal selalu punya kandidat
const ready = LAPTOPS.filter(l => !l.verify && !l.habis), readyPrices = ready.map(l => l.price / 1e6);
const KNOBS = {
  budget: { min: Math.ceil(Math.min(...readyPrices)), max: Math.ceil(Math.max(...readyPrices)), label: 'Budget maksimal', text: v => `${v} juta rupiah` },
  bat: { min: 0, max: 10, label: 'Baterai' },
  light: { min: 0, max: 10, label: 'Ringan' },
  game: { min: 0, max: 10, label: 'Gaming' }
};
const PRESETS = {
  'Kuliah harian': { budget: 13, bat: 4, light: 3, game: 0 },
  'Sering mobile': { budget: 15, bat: 8, light: 9, game: 0 },
  'Sambil gaming': { budget: 19, bat: 0, light: 0, game: 10 },
  'Semurah mungkin': { budget: KNOBS.budget.min, bat: 0, light: 0, game: 0 }
};
const say = v => v === 0 ? 'nggak penting' : v < 4 ? 'sedikit' : v < 8 ? 'penting' : 'wajib';
const dial = { ...PRESETS['Kuliah harian'] };
// Setelan dari link yang dibagikan, misalnya ?pedal=15-8-9-0
{
  const v = (new URLSearchParams(location.search).get('pedal') || '').split('-');
  if (v.length === 4 && v.every(x => /^\d{1,2}$/.test(x)))
    Object.keys(KNOBS).forEach((k, i) => { dial[k] = Math.min(KNOBS[k].max, Math.max(KNOBS[k].min, +v[i])); });
}
const SWEEP = 270;
const knobEls = {};
let dragging = false;

function makeKnob(key) {
  const k = KNOBS[key], n = k.max - k.min, big = key === 'budget';
  const el = document.createElement('div');
  el.className = 'knob';
  const at = (i, r) => { const a = (i / n * SWEEP - 135 - 90) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
  let marks = '';
  for (let i = 0; i <= n; i++) {
    const [x1, y1] = at(i, 37.5), [x2, y2] = at(i, 41.5);
    marks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if (big && [0, 3, 6, 9, 11].includes(i)) { const [x, y] = at(i, 48.500); marks += `<text x="${x}" y="${y}" style="font-size:6.500px">${k.min + i}</text>`; }
  }
  el.innerHTML = `<input type="range" min="${k.min}" max="${k.max}" step="1" aria-label="${k.label}"><svg viewBox="0 0 100 100" aria-hidden="true">${marks}</svg><div class="cap"><i></i><b></b></div>`;
  const input = el.firstChild;
  input.addEventListener('input', () => turn(key, +input.value));

  // Titik pusat dikunci saat mulai ditarik, jadi sudutnya tidak meloncat walau halaman bergeser
  let last, raw, moved, cx, cy, dead;
  const polar = e => {
    const x = e.clientX - cx, y = e.clientY - cy;
    return [Math.atan2(y, x) * 180 / Math.PI + 90, Math.hypot(x, y)];
  };
  const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  el.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    input.focus({ preventScroll: true, focusVisible: false });
    const r = el.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2; dead = r.width * .08;
    last = polar(e)[0]; raw = dial[key]; moved = 0; dragging = true;
    el.classList.add('drag');
  });
  el.addEventListener('pointermove', e => {
    if (!el.classList.contains('drag')) return;
    const [a, r] = polar(e);
    if (r < dead) { last = a; return; }
    const d = wrap(a - last);
    last = a; moved += Math.abs(d);
    raw = Math.min(k.max, Math.max(k.min, raw + d / SWEEP * n));
    el.style.setProperty('--a', (raw - k.min) / n * SWEEP - 135 + 'deg');
    turn(key, Math.round(raw), true);
  });
  const end = e => {
    if (!el.classList.contains('drag')) return;
    el.classList.remove('drag');
    dragging = false;
    // Ketuk tanpa memutar: knob lompat ke arah yang diketuk
    const a = wrap(polar(e)[0]);
    if (e.type === 'pointerup' && moved < 4 && Math.abs(a) <= 150) turn(key, Math.round(k.min + (Math.min(135, Math.max(-135, a)) + 135) / SWEEP * n));
    paintKnob(key);
    flush();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  knobEls[key] = el;
  return el;
}
function paintKnob(key, keepAngle) {
  const k = KNOBS[key], el = knobEls[key], v = dial[key], input = el.firstChild;
  if (!keepAngle) el.style.setProperty('--a', (v - k.min) / (k.max - k.min) * SWEEP - 135 + 'deg');
  input.value = v;
  input.setAttribute('aria-valuetext', k.text ? k.text(v) : `${v} dari 10, ${say(v)}`);
  el.querySelectorAll('line').forEach((x, i) => x.classList.toggle('on', i <= v - k.min));
  if (key === 'budget') $('lcd').textContent = `Rp${v} jt`;
  else el.nextElementSibling.lastElementChild.textContent = say(v);
}
function turn(key, v, keepAngle) {
  if (v === dial[key]) return;
  dial[key] = v;
  snd.tick((v - KNOBS[key].min) / (KNOBS[key].max - KNOBS[key].min));
  paintKnob(key, keepAngle);
  retune();
}

/* Skor: tier jadi dasar, knob menambah bobot. Laptop yang habis atau variannya belum jelas tidak ikut. */
const TIER_BASE = { 1: 3, 2: 2.4, 3: 2, 4: 1.2, 5: 0 };
const span = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const score = l => TIER_BASE[l.tier]
  + dial.bat * .4 * span(l.bat[1], 5, 18)
  + dial.light * .4 * span(-l.weight, -2.3, -1)
  + dial.game * .6 * span(l.gaming, 2, 5);
const save = { id: '', have: 5, per: 1, ...store.get('nabung', {}) };
if (byId(save.id)?.habis) save.id = '';
let ranked = [], pos = 0, shown = null, shownPrice = 0, tween, wait = 0, lastOut = 0;

function retune() {
  ranked = ready.filter(l => l.price <= dial.budget * 1e6).sort((a, b) => score(b) - score(a) || b.price - a.price);
  pos = 0;
  for (const b of $('presets').children) b.setAttribute('aria-pressed', Object.entries(PRESETS[b.textContent]).every(([k, v]) => dial[k] === v));
  const n = LAPTOPS.filter(l => !l.habis && l.price <= dial.budget * 1e6).length;
  $('budget-go').textContent = `Lihat ${n} laptop di budget ini`;
  // Selama knob ditarik, hasil berganti paling cepat tiap 180 ms supaya tidak berkedip
  if (!dragging) return flush();
  if (!wait) wait = setTimeout(flush, Math.max(0, 180 - (performance.now() - lastOut)));
}
function flush() { clearTimeout(wait); wait = 0; lastOut = performance.now(); output(); }
function renderPicks() {
  const top = ranked.slice(0, 5), box = $('picks'), key = top.map(l => l.id).join();
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.innerHTML = top.map((l, i) => `<button data-pick="${i}" aria-label="${l.name}, ${jt(l.price)}" title="${l.name}"><img src="${cutout(l)}" alt=""></button>`).join('');
  }
  [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === pos));
}
function output() {
  renderPicks();
  const l = ranked[pos];
  $('p-count').textContent = `Kandidat ${pos + 1} dari ${ranked.length}`;
  if (l === shown) return;
  const first = !shown, box = $('amp-img'), old = box.lastElementChild;
  shown = l;
  $('amp').setAttribute('aria-label', `Lihat detail ${l.name}`);
  $('amp-tier').innerHTML = `<b>${TIERS[l.tier]}</b><span class="xl">. ${TIER_SAY[l.tier]}</span>`;
  $('amp-name').textContent = l.name;
  $('amp-cpu').innerHTML = `${l.cpu}, ${l.ram.split(' ')[0]}<span class="xl"> ${l.ram.split(' ')[1]}, ${l.ssd}</span>`;
  if (!save.id) paintSave();
  $('amp-facts').innerHTML = `<li>Baterai <b>~${l.bat[1]} jam</b></li><li>Berat <b>${dec(l.weight)} kg</b></li><li>Gaming <b>${l.gaming}/5</b></li>`;
  const img = Object.assign(new Image(), { src: cutout(l), alt: '' });
  cancelAnimationFrame(tween);
  if (first || calm()) { box.replaceChildren(img); shownPrice = l.price; $('amp-price').textContent = jt(l.price); return; }

  // Saat ditarik cukup pudar cepat, efek gema disimpan untuk pergantian yang disengaja
  if (dragging) {
    box.replaceChildren(img);
    img.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
    shownPrice = l.price;
    $('amp-price').textContent = jt(l.price);
    return;
  }

  // Efek delay: laptop lama meninggalkan gema yang makin pudar, yang baru masuk dari arah kabel
  box.replaceChildren(...[1, 2, 3].map(i => {
    const g = old.cloneNode();
    g.style.opacity = 0;
    g.animate([{ opacity: .5 / i, transform: 'none' }, { opacity: 0, transform: `translateX(${-70 * i}px)` }], { duration: 420 + i * 130, easing: EASE }).finished.then(() => g.remove(), () => {});
    return g;
  }), img);
  img.animate([{ opacity: 0, transform: 'translateX(70px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 60, easing: EASE, fill: 'backwards' });
  document.querySelector('.cable .sig').animate([{ strokeDashoffset: 30 }, { strokeDashoffset: -104 }], { duration: 420, easing: 'ease-in-out' });
  const from = shownPrice, t0 = performance.now();
  const step = t => {
    const k = Math.min(Math.max((t - t0) / 420, 0), 1);
    shownPrice = from + (l.price - from) * (1 - (1 - k) ** 3);
    $('amp-price').textContent = jt(shownPrice);
    if (k < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}
function stomp() {
  $('stomp').classList.add('hit');
  setTimeout(() => $('stomp').classList.remove('hit'), 130);
  snd.chord();
  if (ranked.length < 2) return toast('Cuma satu yang masuk, naikin budget-nya');
  pos = (pos + 1) % ranked.length;
  output();
}

$('k-main').append(makeKnob('budget'));
for (const k of ['bat', 'light', 'game']) {
  const d = document.createElement('div');
  d.append(makeKnob(k));
  d.insertAdjacentHTML('beforeend', `<p>${KNOBS[k].label}<small></small></p>`);
  $('k-row').append(d);
}
$('presets').innerHTML = Object.keys(PRESETS).map(n => `<button aria-pressed="false">${n}</button>`).join('');
$('presets').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  Object.assign(dial, PRESETS[b.textContent]);
  Object.keys(KNOBS).forEach(k => paintKnob(k));
  snd.chord();
  retune();
});
$('stomp').addEventListener('click', stomp);
$('dial-share').addEventListener('click', () => share('Setelan pedal laptop gw', `${location.origin}${location.pathname}?pedal=${Object.keys(KNOBS).map(k => dial[k]).join('-')}`));
$('picks').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]');
  if (!b) return;
  pos = +b.dataset.pick;
  snd.pop();
  output();
});

/* Nabung: kapan uangnya cukup, dan tanggal kembar terdekat sesudahnya */
function twinAfter(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getMonth() + 1);
  return x >= d ? x : new Date(d.getFullYear(), d.getMonth() + 1, (d.getMonth() + 1) % 12 + 1);
}
function plan(price, have, per, from = new Date()) {
  const months = Math.max(0, Math.ceil((price - have) / per - 1e-9)), start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  // Tanggal 31 di bulan yang lebih pendek jatuh ke hari terakhir bulan itu
  const last = new Date(start.getFullYear(), start.getMonth() + months + 1, 0).getDate();
  return { months, twin: twinAfter(new Date(start.getFullYear(), start.getMonth() + months, Math.min(start.getDate(), last))) };
}
function paintSave() {
  const l = byId(save.id) || shown;
  if (!l) return;
  const have = save.have * 1e6, per = save.per * 1e6, { months, twin } = plan(l.price, have, per), m = twin.getMonth() + 1;
  $('s-lap').value = l.id;
  for (const k of ['have', 'per']) {
    const el = $('s-' + k);
    el.value = save[k];
    el.style.setProperty('--p', (save[k] - el.min) / (el.max - el.min) * 100 + '%');
    $(`s-${k}-o`).textContent = jt(save[k] * 1e6);
  }
  $('s-kick').textContent = months ? `Nabung ${months} bulan, beli pas ${m}.${m}` : `Uangnya cukup. Tanggal kembar terdekat ${m}.${m}`;
  $('s-when').textContent = twin.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  $('s-note').textContent = months ? `Kurang ${rp(l.price - have)} dari harga ${rp(l.price)}. Harganya bisa berubah sampai saat itu.` : `Harga ${rp(l.price)}, sisa ${rp(have - l.price)} buat ongkir, asuransi, dan antigores.`;
  // Satu kotak per bulan nabung, yang pertama uang yang sudah ada
  const pct = Math.min(100, have / l.price * 100);
  $('s-bar').innerHTML = `<i style="flex:${pct} 0 0"></i>` + (months <= 36 ? Array.from({ length: months }, (_, i) => `<u style="flex:${Math.min(per, l.price - have - per * i) / l.price * 100} 0 0"></u>`).join('') : `<u style="flex:${100 - pct} 0 0"></u>`);
}

/* Geser di HP: foto di hasil pedal dan di detail */
function onSwipe(el, sel, fn) {
  let x, y;
  el.addEventListener('touchstart', e => { x = e.touches.length === 1 && e.target.closest(sel) ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x == null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) { e.preventDefault(); fn(dx < 0 ? 1 : -1); }
  });
}

/* Isi statis */
$('s-lap').innerHTML = [...LAPTOPS].filter(l => !l.habis).sort((a, b) => a.price - b.price).map(l => `<option value="${l.id}">${l.name}, ${jt(l.price)}</option>`).join('');
$('f-range').innerHTML = Object.entries(RANGES).map(([k, [n, f]]) => `<option value="${k}">${n}${k === 'all' ? '' : ` (${LAPTOPS.filter(f).length})`}</option>`).join('');
$('f-tier').innerHTML = '<option value="">Semua tier</option>' + Object.entries(TIERS).map(([k, n]) => `<option value="${k}">${n} (${LAPTOPS.filter(l => l.tier === +k).length})</option>`).join('');
for (const el of document.querySelectorAll('[data-updated]')) el.textContent = tgl(UPDATED);

/* Events */
$('grid').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const card = b.closest('.card'), id = card.dataset.id;
  if (b.dataset.act === 'open') openDetail(id, card.querySelector('.pic img'));
  else ({ wish: toggleWish, cmp: toggleCmp })[b.dataset.act](id);
});
$('search').addEventListener('input', e => { state.q = e.target.value; render(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
$('f-range').addEventListener('change', e => { state.range = e.target.value; render(); });
$('f-tier').addEventListener('change', e => { state.tier = +e.target.value; render(); });
$('f-brand').addEventListener('change', e => { state.brand = e.target.value; render(); });
for (const id of ['reset', 'empty-reset']) $(id).addEventListener('click', () => { reset(); render(); });
$('budget-go').addEventListener('click', () => { reset(); state.max = dial.budget * 1e6; state.ready = true; render(); toList(); });
for (const id of ['amp', 'amp-more']) $(id).addEventListener('click', () => openDetail(shown.id, $('amp-img').lastElementChild));
for (const k of ['have', 'per']) $('s-' + k).addEventListener('input', e => { save[k] = +e.target.value; store.set('nabung', save); paintSave(); });
$('s-lap').addEventListener('change', e => { save.id = e.target.value; store.set('nabung', save); paintSave(); });
onSwipe($('stage'), '.amp, .amp-txt', n => {
  if (ranked.length < 2) return;
  pos = (pos + n + ranked.length) % ranked.length;
  snd.pop();
  output();
});
onSwipe($('detail'), '.d-pic', stepDetail);
if ('IntersectionObserver' in window) {
  // Tandai bagian yang sedang dilihat di navigasi bawah
  const links = [...$('dock').children], io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) for (const a of links) a.hash === (e.target.id === 'checkout' ? '#nabung' : '#' + e.target.id) ? a.setAttribute('aria-current', true) : a.removeAttribute('aria-current');
  }, { rootMargin: '-45% 0px -54% 0px' });
  for (const id of ['hero', 'list', 'checkout', 'tes', 'setup']) io.observe($(id));
}
$('ready-btn').addEventListener('click', () => { state.ready = !state.ready; render(); });
$('wish-btn').addEventListener('click', () => { state.onlyWish = !state.onlyWish; render(); });
$('cmp-clear').addEventListener('click', () => { state.cmp = []; renderTray(); });
$('cmp-go').addEventListener('click', openCompare);
$('sound').addEventListener('click', () => {
  snd.on = !snd.on;
  store.set('sound', snd.on);
  $('sound').setAttribute('aria-pressed', snd.on);
  toast(snd.on ? 'Suara pedal nyala' : 'Suara pedal mati');
  snd.chord();
});
// Tanggal kembar berikutnya (1.1, 2.2, dst.)
{
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const d = twinAfter(today), left = Math.round((d - today) / 864e5), m = d.getMonth() + 1;
  $('twin-n').textContent = left ? `${left} hari lagi` : 'Hari ini';
  $('twin').textContent = `Tanggal kembar ${m}.${m}. ${left ? 'Kalau nggak buru-buru, tunggu dan siapin vouchernya.' : 'Cek voucher Shopee sekarang.'}`;
}
// Papan setup: tiap langkah satu pedal, lampunya nyala kalau sudah diinjak
const doneSteps = new Set(store.get('setup', []));
function paintSetup() {
  for (const el of document.querySelectorAll('.step')) {
    const on = doneSteps.has(+el.dataset.stepN), b = el.querySelector('[data-done]');
    el.classList.toggle('done', on);
    b.setAttribute('aria-pressed', on);
    b.lastElementChild.textContent = on ? 'Beres' : 'Injak kalau beres';
  }
  const n = doneSteps.size;
  $('prog').textContent = n === 4 ? 'Semua beres. Selamat, laptopnya siap dipakai.' : `${n} dari 4 beres`;
}
document.querySelector('.board').addEventListener('click', e => {
  const b = e.target.closest('[data-done]');
  if (!b) return;
  const n = +b.dataset.done;
  doneSteps.has(n) ? doneSteps.delete(n) : doneSteps.add(n);
  store.set('setup', [...doneSteps]);
  snd.chord();
  paintSetup();
});
paintSetup();
$('detail').addEventListener('click', e => {
  const nabung = e.target.closest('.d-save');
  if (!nabung && !e.target.closest('.d-setup')) return;
  if (nabung) { save.id = current; store.set('nabung', save); paintSave(); }
  hide($('detail'));
  setTimeout(() => $(nabung ? 'nabung' : 'tes').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }), calm() ? 0 : 220);
});
// Checklist unboxing diingat di perangkat ini
const checks = [...document.querySelectorAll('.check input')], ticked = store.get('unbox', []);
checks.forEach((c, i) => {
  c.checked = !!ticked[i];
  c.addEventListener('change', () => { snd.pop(); store.set('unbox', checks.map(x => x.checked)); });
});
$('g-tes').addEventListener('click', () => hide($('guide')));
$('g-tabs').addEventListener('keydown', e => {
  if (!/^Arrow(Left|Right)$/.test(e.key)) return;
  const t = $('panel-tips').hidden ? 'tips' : 'setup';
  setTab(t);
  $('tab-' + t).focus();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-rm], [data-all], [data-open], [data-guide], [data-tab], [data-copy], [data-step]');
  if (!b) return;
  const d = b.dataset;
  if (d.rm) toggleCmp(d.rm);
  if (d.open) openDetail(d.open);
  if ('all' in d) {
    const g = b.closest('.group'), open = g.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? 'Ringkas' : 'Lihat semua';
    if (!open && g.getBoundingClientRect().top < 0) g.scrollIntoView({ behavior: 'instant' });
  }
  if (d.step) stepDetail(+d.step);
  if (d.guide) openGuide(d.guide, +d.art);
  if (d.tab) setTab(d.tab);
  if (d.copy) {
    try { await navigator.clipboard.writeText(d.copy); toast('Script disalin'); }
    catch { toast('Gagal menyalin, salin manual ya'); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.target.closest('input, select, dialog')) { e.preventDefault(); $('search').focus(); }
});
$('theme').addEventListener('click', e => {
  const root = document.documentElement, next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = next; store.set('theme', next); };
  if (!document.startViewTransition || calm()) return apply();
  const b = $('theme').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('theming');
  const vt = document.startViewTransition(apply);
  vt.finished.finally(() => root.classList.remove('theming'));
  vt.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 520, easing: EASE, pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {});
});
addEventListener('resize', () => movePill($('g-tabs')));
addEventListener('hashchange', checkHash);
function checkHash() { const id = location.hash.slice(1); if (byId(id)) return openDetail(id);
  if (!id.startsWith('banding=')) return;
  state.cmp = [...new Set(id.slice(8).split(','))].filter(byId).slice(0, 3);
  renderTray();
  openCompare();
}

/* Init */
for (const id of state.wish) cards.get(id).querySelector('.heart').setAttribute('aria-pressed', true);
$('sound').setAttribute('aria-pressed', snd.on);
Object.keys(KNOBS).forEach(k => paintKnob(k));
render();
renderTray();
retune();
checkHash();
// Foto disiapkan lebih dulu supaya tidak kosong sesaat waktu knob diputar
addEventListener('load', () => { for (const l of LAPTOPS) new Image().src = cutout(l); });
