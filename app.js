const TIERS = { 1: 'Instant Buy', 2: 'My Top Pick', 3: 'Best Value', 4: 'Honorable Mention', 5: 'Overpriced' };
const TIER_SAY = {
  1: 'Spek dan harganya udah pas. Nggak usah kelamaan mikir.',
  2: 'Pilihan pribadi gw kalau budgetnya masuk.',
  3: 'Paling banyak dapetnya buat harga segini.',
  4: 'Layak dilirik, tapi ada kompromi yang harus kamu terima.',
  5: 'Laptopnya oke, harganya yang belum. Tunggu diskon.'
};
const RANGES = {
  all: ['Semua', () => true],
  low: ['Di bawah 10 jt', l => l.price < 10e6],
  mid: ['10–14 jt', l => l.price >= 10e6 && l.price < 14e6],
  high: ['14–20 jt', l => l.price >= 14e6],
  new: ['Baru', l => l.isNew],
  wish: ['Wishlist', l => state.wish.has(l.id)]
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
const byId = id => LAPTOPS.find(l => l.id === id);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const jt = n => 'Rp' + (n / 1e6).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' jt';
const tgl = d => new Date(d + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const shopUrl = s => 'https://shopee.co.id/product/' + s;
const heavy = l => Math.max(1.5, Math.round(l.bat[0] * 4.5) / 10);
const dec = n => n.toLocaleString('id-ID');
const brand = l => /intel/i.test(l.cpu) ? 'intel' : 'amd';

const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

const state = { range: 'all', tiers: new Set(), brand: null, max: null, q: '', sort: 'tier', wish: new Set(store.get('wl', []).filter(byId)), cmp: [] };

/* Cards */
// Semua meter searah: makin penuh makin bagus. Berat dibalik, makin ringan makin penuh.
const rank = (v, steps) => 1 + steps.filter(s => v >= s).length;
const meter = (label, val, n) => `<div class="meter m${n >= 4 ? 3 : n === 3 ? 2 : 1}"><p>${label} <b>${val}</b></p><div class="bar">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div></div>`;
const meters = l => `<div class="meters">
  ${meter('Baterai', `~${l.bat[1]} jam`, rank(l.bat[1], [7, 9, 12, 16]))}
  ${meter('Berat', `${dec(l.weight)} kg`, rank(-l.weight, [-1.9, -1.65, -1.45, -1.25]))}
  ${meter('Kuliah/kerja', `${l.kuliah}/5`, l.kuliah)}
  ${meter('Gaming', `${l.gaming}/5`, l.gaming)}
</div>`;
const die = l => `<span class="die ${brand(l)}"></span>`;
const upg = (yes, no) => yes ? '<span class="up yes">bisa upgrade</span>' : `<span class="up">${no}</span>`;
const specs = l => `<dl class="specs">
  <dt>CPU</dt><dd>${die(l)}${l.cpu}</dd>
  <dt>GPU</dt><dd>${l.gpu}</dd>
  <dt>RAM</dt><dd>${l.ram} ${upg(l.ramUp, 'soldered')}</dd>
  <dt>SSD</dt><dd>${l.ssd} ${upg(l.ssdUp, 'slot terbatas')}</dd>
</dl>`;
const tierTag = l => `<span class="tag t${l.tier}">${TIERS[l.tier]}</span>`;
const labels = l => `<div class="labels">${tierTag(l)}${l.isNew ? '<span class="tag new">Baru</span>' : ''}${l.verify ? '<span class="tag warn">Cek varian</span>' : ''}</div>`;
// Foto kotak diperbesar sedikit supaya laptopnya tidak kekecilan di bingkai lebar
const fit = `onload="this.classList.toggle('sq', this.naturalWidth / this.naturalHeight < 1.15)"`;
const shot = (l, lazy) => `<img src="images/${l.id}.webp" alt="${l.name}" width="880" height="550" ${lazy ? 'loading="lazy"' : ''} decoding="async" ${fit}>`;

const cards = new Map(LAPTOPS.map(l => {
  const el = document.createElement('article');
  el.className = 'card t' + l.tier;
  el.dataset.id = l.id;
  el.innerHTML = `
    <figure class="shot ${l.shot}">${shot(l, true)}</figure>
    <button class="icon-btn heart" data-act="wish" aria-pressed="false" aria-label="Simpan ${l.name} ke wishlist">${icon('heart')}</button>
    <div class="body">
      ${labels(l)}
      <h3><button data-act="open" aria-haspopup="dialog">${l.name}</button></h3>
      <p class="price"><strong>${jt(l.price)}</strong><span>dicek ${tgl(l.checked)}</span></p>
      ${specs(l)}
      ${meters(l)}
      <div class="acts">
        ${l.shopee.length > 1
          ? `<button class="btn btn-main" data-act="open" aria-haspopup="dialog">${icon('bag')}${l.shopee.length} link Shopee</button>`
          : `<a class="btn btn-main" href="${shopUrl(l.shopee[0])}" target="_blank" rel="noopener">${icon('bag')}Shopee</a>`}
        <button class="btn btn-line cmp" data-act="cmp" aria-pressed="false">${icon('scale')}Bandingkan</button>
      </div>
    </div>`;
  return [l.id, el];
}));

/* Petak pembuka tiap tier. Lebarnya mengisi sisa kolom supaya baris selalu penuh. */
const tiles = {};
const BEST = [
  ['Termurah', l => -l.price, l => jt(l.price)],
  ['Baterai terawet', l => l.bat[1], l => `~${l.bat[1]} jam`],
  ['Paling ringan', l => -l.weight, l => `${dec(l.weight)} kg`],
  ['Gaming terkuat', l => l.gaming, l => `${l.gaming}/5`]
];
const champs = ls => ls.length < 2 ? '' : `<ul class="best-of">${BEST.map(([n, score, show]) => {
  const l = ls.reduce((a, b) => score(b) > score(a) ? b : a);
  if (n === 'Gaming terkuat' && l.gaming < 4) return '';
  return `<li><button data-open="${l.id}" aria-haspopup="dialog"><span>${n}</span><strong>${l.name}</strong><b class="num">${show(l)}</b></button></li>`;
}).join('')}</ul>`;
function tile(t, ls) {
  const el = tiles[t] ??= Object.assign(document.createElement('div'), { className: 'tile t' + t });
  const n = ls.length, p = ls.map(l => l.price), lo = Math.min(...p), hi = Math.max(...p);
  el.style.setProperty('--s2', n === 1 ? 2 : 2 - n % 2);
  el.style.setProperty('--s3', n === 1 ? 3 : 3 - n % 3);
  el.innerHTML = `<div><h3>${TIERS[t]}</h3><p>${TIER_SAY[t]}</p></div>${champs(ls)}<p class="sum num"><span>${n} laptop</span><span>${lo === hi ? jt(lo) : `${jt(lo).replace(' jt', '')}–${jt(hi).slice(2)}`}</span></p>`;
  return el;
}
function layout(list) {
  if (state.sort !== 'tier' || list.length < 4) return list.map(l => cards.get(l.id));
  return Object.keys(TIERS).flatMap(t => {
    const ls = list.filter(l => l.tier === +t);
    return ls.length ? [tile(t, ls), ...ls.map(l => cards.get(l.id))] : [];
  });
}

function filtered() {
  const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return LAPTOPS.filter(l => {
    if (!RANGES[state.range][1](l)) return false;
    if (state.tiers.size && !state.tiers.has(l.tier)) return false;
    if (state.brand && brand(l) !== state.brand) return false;
    if (state.max && l.price > state.max) return false;
    const hay = `${/2[25]6V/.test(l.cpu) ? "lunar lake " : ""}${l.name} ${l.cpu} ${l.gpu} ${l.ram} ${l.ssd} ${TIERS[l.tier]}`.toLowerCase();
    return words.every(w => hay.includes(w));
  }).sort(SORTS[state.sort]);
}

const nearView = r => r.bottom > -300 && r.top < innerHeight + 300;

function render() {
  const grid = $('grid'), list = filtered(), move = !calm() && grid.childElementCount;
  const before = new Map();
  if (move) for (const el of grid.children) if (el.dataset.id) before.set(el.dataset.id, el.getBoundingClientRect());

  grid.replaceChildren(...layout(list));
  $('empty').hidden = list.length > 0;
  $('empty-t').textContent = state.range === 'wish' && !state.wish.size ? 'Wishlist masih kosong' : 'Nggak ada yang cocok';
  $('empty-p').textContent = state.range === 'wish' && !state.wish.size ? 'Tap ikon hati di kartu laptop buat nyimpen kandidatmu.' : 'Coba kata kunci lain atau reset filternya.';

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
  for (const b of $('tabs').querySelectorAll('button')) {
    b.setAttribute('aria-pressed', b.dataset.range === state.range);
    b.querySelector('small').textContent = LAPTOPS.filter(RANGES[b.dataset.range][1]).length;
  }
  movePill($('tabs'));
  for (const b of $('tiers').querySelectorAll('[data-tier]')) b.setAttribute('aria-pressed', state.tiers.has(+b.dataset.tier));
  for (const b of $('tiers').querySelectorAll('[data-brand]')) b.setAttribute('aria-pressed', state.brand === b.dataset.brand);
  $('sort').value = state.sort;
  if ($('search').value !== state.q) $('search').value = state.q;
  $('result').textContent = `${n} dari ${LAPTOPS.length} laptop${state.max ? `, maksimal Rp${state.max / 1e6} jt` : ''}`;
  $('reset').hidden = !(state.range !== 'all' || state.tiers.size || state.brand || state.max || state.q);
  const w = state.wish.size;
  $('wish-n').textContent = w;
  $('wish-n').hidden = !w;
}

function movePill(tabs) {
  const on = tabs.querySelector('[aria-pressed="true"], [aria-selected="true"]'), pill = tabs.querySelector('.pill');
  if (!on || !on.offsetWidth) return;
  pill.style.width = on.offsetWidth + 'px';
  pill.style.transform = `translateX(${on.offsetLeft}px)`;
}

function reset() {
  Object.assign(state, { range: 'all', brand: null, max: null, q: '' });
  state.tiers.clear();
}

function toList() { $('list').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }

/* Wishlist & compare */
function toggleWish(id) {
  const on = !state.wish.has(id), btn = cards.get(id).querySelector('.heart');
  on ? state.wish.add(id) : state.wish.delete(id);
  store.set('wl', [...state.wish]);
  btn.setAttribute('aria-pressed', on);
  if (on && !calm()) btn.firstElementChild.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  toast(on ? 'Disimpan ke wishlist' : 'Dihapus dari wishlist');
  state.range === 'wish' ? render() : renderTools(filtered().length);
}

function toggleCmp(id) {
  if (state.cmp.includes(id)) state.cmp = state.cmp.filter(x => x !== id);
  else if (state.cmp.length === 3) return toast('Maksimal 3 laptop untuk dibandingkan');
  else { state.cmp.push(id); }
  renderTray();
  if (state.cmp.includes(id)) flyToTray(id);
}

function renderTray() {
  document.body.classList.toggle('has-tray', state.cmp.length > 0);
  $('slots').innerHTML = [0, 1, 2].map(i => {
    const l = byId(state.cmp[i]);
    return l ? `<div class="slot on t${l.tier}" data-slot="${l.id}"><img src="images/${l.id}.webp" alt=""><button data-rm="${l.id}" aria-label="Hapus ${l.name} dari perbandingan">${icon('x')}</button></div>` : '<div class="slot"></div>';
  }).join('');
  $('cmp-go').textContent = state.cmp.length < 2 ? 'Pilih 1 lagi' : `Bandingkan ${state.cmp.length}`;
  $('cmp-go').disabled = state.cmp.length < 2;
  $('cmp-go').style.opacity = state.cmp.length < 2 ? .55 : 1;
  for (const [id, el] of cards) {
    const on = state.cmp.includes(id), b = el.querySelector('.cmp');
    el.classList.toggle('picked', on);
    b.setAttribute('aria-pressed', on);
    b.innerHTML = on ? icon('check') + 'Dipilih' : icon('scale') + 'Bandingkan';
  }
}

function flyToTray(id) {
  const from = cards.get(id).querySelector('.shot img'), slot = document.querySelector(`[data-slot="${id}"] img`);
  if (calm() || !slot) return;
  const a = from.getBoundingClientRect(), tray = $('tray');
  tray.style.transition = 'none'; const b = slot.getBoundingClientRect(); tray.style.transition = '';
  if (a.bottom < 0 || a.top > innerHeight) return;
  const g = from.cloneNode();
  g.alt = '';
  Object.assign(g.style, { position: 'fixed', zIndex: 40, left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', borderRadius: '12px', background: '#fff', objectFit: 'cover', transformOrigin: '0 0', pointerEvents: 'none', margin: 0 });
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
    return `<tr><th scope="row">${label}</th>${ls.map(l => `<td class="num"><span class="${score && !tie && score(l) === top ? 'best' : ''}">${show(l)}</span></td>`).join('')}</tr>`;
  };
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('cmp-table').innerHTML = `<thead><tr><th><span class="sr">Spesifikasi</span></th>${ls.map(l => `<th scope="col"><div class="shot ${l.shot} t${l.tier}"><img src="images/${l.id}.webp" alt="" ${fit}></div>${l.name}</th>`).join('')}</tr></thead><tbody>
    ${row('Harga', l => rp(l.price), l => l.price, 'min')}
    ${row('Tier', tierTag)}
    ${row('CPU', l => die(l) + ' ' + l.cpu)}${row('GPU', l => l.gpu)}
    ${row('RAM', l => `${l.ram}<br>${upg(l.ramUp, 'soldered')}`)}
    ${row('SSD', l => `${l.ssd}<br>${upg(l.ssdUp, 'slot terbatas')}`)}
    ${row('Baterai ringan', l => `~${l.bat[1]} jam`, l => l.bat[1], 'max')}
    ${row('Baterai berat', l => `~${dec(heavy(l))} jam`, heavy, 'max')}
    ${row('Berat', l => `${dec(l.weight)} kg`, l => l.weight, 'min')}
    ${row('Kuliah/kerja', l => `${l.kuliah}/5`, l => l.kuliah, 'max')}
    ${row('Gaming', l => `${l.gaming}/5`, l => l.gaming, 'max')}
    ${row('Kelebihan', l => ul(l.pros))}${row('Kekurangan', l => ul(l.cons))}
  </tbody>`;
  show($('compare'));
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
}

function openDetail(id) {
  const l = byId(id), url = location.href.split('#')[0] + '#' + id;
  const wa = encodeURIComponent(`Cek laptop ini: ${l.name}, ${jt(l.price)} (${TIERS[l.tier]}). ${url}`);
  const many = l.shopee.length > 1;
  $('detail').className = 'sheet t' + l.tier;
  $('detail').innerHTML = `
    <div class="d-head"><h2 id="d-title">${l.name}</h2><button class="icon-btn" data-close aria-label="Tutup">${icon('x')}</button></div>
    <div class="d-body">
      <div>
        <figure class="shot ${l.shot}">${shot(l)}</figure>
        <p class="d-price">${rp(l.price)}</p>
        <p class="d-meta">Harga dicek ${tgl(l.checked)}${l.store ? `, ${l.store}` : ''}. Bisa berubah sewaktu-waktu.</p>
        ${l.note ? `<p class="d-note${l.verify ? ' warn' : ''}">${l.verify ? '<b>Konfirmasi dulu.</b> ' : ''}${l.note}</p>` : ''}
      </div>
      <div>${labels(l)}${specs(l)}${meters(l)}<p class="d-meta">Baterai beban berat ~${dec(heavy(l))} jam. Semua angka baterai perkiraan.</p></div>
      <div class="pc"><h3>Kelebihan</h3><ul>${l.pros.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul></div>
      <div class="pc con"><h3>Kekurangan</h3><ul>${l.cons.map(p => `<li>${icon('x')}<span>${p}</span></li>`).join('')}</ul></div>
    </div>
    <div class="d-links">
      ${l.shopee.map((s, i) => `<a class="btn btn-main" href="${shopUrl(s)}" target="_blank" rel="noopener">${icon('bag')}Shopee${many ? ' ' + (i + 1) : ''}</a>`).join('')}
      ${l.review.map((r, i) => `<a class="btn btn-line" href="${r}" target="_blank" rel="noopener">${icon('play')}Review${l.review.length > 1 ? ' ' + (i + 1) : ''}</a>`).join('')}
      <a class="btn btn-line" href="https://wa.me/?text=${wa}" target="_blank" rel="noopener">${icon('chat')}Share WA</a>
    </div>`;
  show($('detail'));
  history.replaceState(null, '', '#' + id);
}
$('detail').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

function setTab(t) {
  for (const b of $('guide').querySelectorAll('[role=tab]')) {
    b.setAttribute('aria-selected', b.dataset.tab === t);
    b.tabIndex = b.dataset.tab === t ? 0 : -1;
    $('panel-' + b.dataset.tab).hidden = b.dataset.tab !== t;
  }
  movePill($('g-tabs'));
}
function openGuide(t) { show($('guide')); setTab(t); }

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

/* Peta harga: satu titik per laptop, sejajar dengan slider */
const LO = 9e6, HI = 20e6, axisX = p => Math.min(Math.max((p - LO) / (HI - LO), 0), 1);
const dots = new Map();
{
  const sorted = [...LAPTOPS].sort((a, b) => a.price - b.price);
  for (const l of sorted) {
    const b = document.createElement('button');
    b.className = 't' + l.tier;
    b.tabIndex = -1;
    b.dataset.open = l.id;
    dots.set(l.id, b);
  }
  $('dots').append(...dots.values());
  // Titik yang harganya berdekatan ditumpuk, jaraknya ikut lebar layar
  const place = () => {
    const ends = [], gap = 17 / Math.max($('dots').clientWidth - 28, 1);
    for (const l of sorted) {
      const x = axisX(l.price);
      let y = ends.findIndex(e => x - e >= gap);
      if (y < 0) y = ends.length;
      ends[y] = x;
      dots.get(l.id).style.cssText = `--x:${x};--y:${y}`;
    }
    $('dots').style.setProperty('--rows', ends.length);
  };
  place();
  addEventListener('resize', place);
  $('axis').innerHTML = [9, 12, 15, 18, 20].map(v => `<span style="--x:${axisX(v * 1e6)}">${v === 9 ? '≤9' : v} jt</span>`).join('');
  $('legend').innerHTML = Object.entries(TIERS).map(([t, n]) => `<span class="t${t}"><i class="dot"></i>${n}</span>`).join('');
  const tip = Object.assign(document.createElement('div'), { className: 'tip', hidden: true });
  $('dots').append(tip);
  $('dots').addEventListener('pointerover', e => {
    const b = e.target.closest('button'), l = b && byId(b.dataset.open);
    tip.hidden = !l || e.pointerType === 'touch';
    if (l) { tip.textContent = `${l.name}, ${jt(l.price)}`; tip.style.cssText = b.style.cssText; }
  });
  $('dots').addEventListener('pointerleave', () => { tip.hidden = true; });
}

/* Hero: pick terbaik sesuai budget */
let shown = null, shownPrice = 0, tween;
function bestFor(max) { return LAPTOPS.filter(l => l.price <= max && !l.verify).sort((a, b) => a.tier - b.tier || b.price - a.price)[0]; }
function renderBudget() {
  const r = $('budget'), v = +r.value, max = v * 1e6, l = bestFor(max);
  r.style.setProperty('--p', (v - r.min) / (r.max - r.min) * 100 + '%');
  r.setAttribute('aria-valuetext', v + ' juta rupiah');
  $('budget-out').textContent = `Rp${v} jt`;
  $('budget-n').textContent = LAPTOPS.filter(x => x.price <= max).length;
  for (const x of LAPTOPS) { const c = dots.get(x.id).classList; c.toggle('off', x.price > max); c.toggle('now', x === l); }
  $('s-tier').textContent = `${TIERS[l.tier]} di budget Rp${v} jt`;
  if (l === shown) return;
  const first = !shown;
  shown = l;
  $('screen').setAttribute('aria-label', `Lihat detail ${l.name}`);
  $('hero').className = 'hero t' + l.tier;
  $('top').className = $('top').className.replace(/t\d/, 't' + l.tier);
  $('s-shot').className = 'shot ' + l.shot;
  $('s-shot').innerHTML = `<img src="images/${l.id}.webp" alt="" ${fit}>`;
  $('s-name').textContent = l.name;
  $('s-cpu').textContent = `${l.cpu}, ${l.ram}, ${l.ssd}`;
  cancelAnimationFrame(tween);
  if (calm() || first) { shownPrice = l.price; $('s-price').textContent = jt(l.price); return; }
  $('s-shot').firstChild.animate([{ opacity: 0, translate: '24px 0' }, { opacity: 1, translate: '0 0' }], { duration: 420, easing: EASE });
  for (const [i, id] of ['s-tier', 's-name', 's-cpu'].entries()) $(id).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 40, easing: EASE, fill: 'backwards' });
  const from = shownPrice, t0 = performance.now();
  const step = t => {
    const k = Math.min(Math.max((t - t0) / 420, 0), 1);
    shownPrice = from + (l.price - from) * (1 - (1 - k) ** 3);
    $('s-price').textContent = jt(shownPrice);
    if (k < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}

/* Static bits */
$('tabs').insertAdjacentHTML('beforeend', Object.entries(RANGES).map(([k, [n]]) => `<button data-range="${k}">${n} <small></small></button>`).join(''));
$('tiers').innerHTML = Object.entries(TIERS).map(([k, n]) => `<button class="tier-btn t${k}" data-tier="${k}"><span class="dot"></span>${n} <small class="num">${LAPTOPS.filter(l => l.tier === +k).length}</small></button>`).join('')
  + '<span class="sep"></span><button class="tier-btn" data-brand="intel"><span class="die intel"></span>Intel</button><button class="tier-btn" data-brand="amd"><span class="die"></span>AMD</button>';
$('traps').innerHTML = TRAPS.map(t => `<article class="trap">
  <h3>${t.name}</h3><p class="cpu">${t.cpu}</p>
  <p class="claim" aria-label="Harga diklaim ${rp(t.claim)}">${rp(t.claim)}</p>
  <p>${t.issue}</p><p class="alt"><span class="lbl">Lebih masuk akal</span>${t.alt}</p>
  <div class="row">${t.altId ? `<button class="btn btn-line" data-open="${t.altId}">Lihat alternatifnya</button>` : ''}<a class="btn btn-line" href="${shopUrl(t.shopee)}" target="_blank" rel="noopener">Lihat listingnya ${icon('out')}</a></div>
</article>`).join('');
for (const el of document.querySelectorAll('[data-updated]')) el.textContent = tgl(UPDATED);
$('n-new').textContent = LAPTOPS.filter(l => l.isNew).length;
$('n-trap').textContent = TRAPS.length;

/* Events */
$('grid').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const id = b.closest('.card').dataset.id;
  ({ wish: toggleWish, cmp: toggleCmp, open: openDetail })[b.dataset.act](id);
});
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-range]');
  if (!b) return;
  state.range = b.dataset.range;
  render();
  const box = b.closest('.scroll-x');
  box.scrollTo({ left: b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2, behavior: calm() ? 'auto' : 'smooth' });
});
$('tiers').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.brand) state.brand = state.brand === b.dataset.brand ? null : b.dataset.brand;
  else { const t = +b.dataset.tier; state.tiers.has(t) ? state.tiers.delete(t) : state.tiers.add(t); }
  render();
});
$('search').addEventListener('input', e => { state.q = e.target.value; render(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
for (const id of ['reset', 'empty-reset']) $(id).addEventListener('click', () => { reset(); render(); });
$('budget').addEventListener('input', renderBudget);
$('budget-go').addEventListener('click', () => { reset(); state.max = $('budget').value * 1e6; render(); toList(); });
$('screen').addEventListener('click', () => openDetail(shown.id));
$('wish-btn').addEventListener('click', () => { reset(); state.range = 'wish'; render(); toList(); });
$('cmp-clear').addEventListener('click', () => { state.cmp = []; renderTray(); });
$('cmp-go').addEventListener('click', openCompare);
$('g-tabs').addEventListener('keydown', e => {
  if (!/^Arrow(Left|Right)$/.test(e.key)) return;
  const t = $('panel-tips').hidden ? 'tips' : 'setup';
  setTab(t);
  $('tab-' + t).focus();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-rm], [data-open], [data-guide], [data-tab], [data-find], [data-new], [data-copy]');
  if (!b) return;
  const d = b.dataset;
  if (d.rm) toggleCmp(d.rm);
  if (d.open) openDetail(d.open);
  if (d.guide) openGuide(d.guide);
  if (d.tab) setTab(d.tab);
  if ('new' in d) { reset(); state.range = 'new'; render(); toList(); }
  if (d.find) { reset(); state.q = d.find; render(); toList(); }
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
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 520, easing: EASE, pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {});
});
addEventListener('resize', () => { movePill($('tabs')); movePill($('g-tabs')); });
addEventListener('hashchange', checkHash);
function checkHash() { const id = location.hash.slice(1); if (byId(id)) openDetail(id); }

if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => $('top').classList.toggle('on-hero', e.isIntersecting), { rootMargin: '-68px 0px 0px' }).observe($('hero'));

/* Init */
for (const id of state.wish) cards.get(id).querySelector('.heart').setAttribute('aria-pressed', true);
render();
renderTray();
renderBudget();
checkHash();
document.fonts?.ready.then(() => movePill($('tabs')));

// Kartu dan coretan harga muncul saat discroll. Kontennya selalu terlihat walau animasi tidak jalan.
if (!calm() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    let n = 0;
    for (const { isIntersecting, target: el } of es) {
      if (!isIntersecting) continue;
      io.unobserve(el);
      const delay = Math.min(n++, 5) * 50;
      if (el.classList.contains('claim')) {
        el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 500, delay: 250, easing: EASE, fill: 'backwards', pseudoElement: '::after' });
        continue;
      }
      el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay, easing: EASE, fill: 'backwards' });
      el.querySelectorAll('.bar .on').forEach((b, i) => b.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 700, delay: delay + 120 + i * 50, easing: EASE, fill: 'backwards' }));
    }
  });
  for (const el of cards.values()) io.observe(el);
  document.querySelectorAll('.claim').forEach(el => io.observe(el));
}
