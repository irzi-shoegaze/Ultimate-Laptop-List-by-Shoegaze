/* Tes unit: gambar laptop yang bisa dipakai buat ngecek laptop baru. Semua jalan di browser, tidak ada yang dikirim. */
const KEYS = [
  'Escape:Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Delete:Del',
  'Backquote:` Digit1:1 Digit2:2 Digit3:3 Digit4:4 Digit5:5 Digit6:6 Digit7:7 Digit8:8 Digit9:9 Digit0:0 Minus:- Equal:= Backspace:Bksp:2',
  'Tab:Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft:[ BracketRight:] Backslash:\\:1.5',
  'CapsLock:Caps:1.8 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon:; Quote:\' Enter:Enter:2.2',
  'ShiftLeft:Shift:2.3 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma:, Period:. Slash:/ ShiftRight:Shift:2.7',
  'ControlLeft:Ctrl:1.3 MetaLeft:Win AltLeft:Alt Space::5.5 AltRight:Alt ControlRight:Ctrl ArrowLeft:← ArrowUp+ArrowDown ArrowRight:→'
].map(r => r.split(' ').map(k => { const [code, label, w] = k.split(':'); return { code, label: label ?? code.replace('Key', ''), w: w || 1 }; }));

const COLORS = ['#fff', '#000', '#f00', '#0f0', '#00f'];
const TESTS = {
  spek: { name: 'Spek yang kebaca', short: 'GPU, layar, refresh rate' },
  layar: { name: 'Dead pixel', short: '5 warna layar penuh' },
  keyboard: { name: 'Keyboard', short: 'Tiap tombol harus nyala' },
  speaker: { name: 'Speaker', short: 'Kiri, kanan, dan suara pecah' },
  kamera: { name: 'Kamera dan mic', short: 'Gambar dan suara masuk' },
  sentuh: { name: 'Layar sentuh', short: 'Khusus laptop touchscreen' }
};
const MARKS = { ok: 'Aman', bad: 'Ada masalah', na: 'Nggak ada' };
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

let test = 'spek', marks = store.get('tes', {}), hit = new Set(), typing = false, lastEsc = 0, cam = null, camRun = 0;

// Panah atas dan bawah berbagi satu kolom, seperti di keyboard laptop
$('keys').innerHTML = KEYS.map(r => `<div>${r.map(k => k.code === 'ArrowUp+ArrowDown'
  ? '<span><i data-code="ArrowUp">↑</i><i data-code="ArrowDown">↓</i></span>'
  : `<i data-code="${k.code}" style="flex-grow:${k.w}">${esc(k.label)}</i>`).join('')}</div>`).join('');

/* Spek */
function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info');
    const raw = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return raw.replace(/^ANGLE \([^,]+, /, '').replace(/ \(0x.*| Direct3D.*| OpenGL.*|, .*$/g, '').replace(/\((R|TM)\)/g, '').trim();
  } catch { return 'tidak kebaca'; }
}
function refreshRate() {
  return new Promise(done => {
    const t = [];
    const step = now => {
      t.push(now);
      if (t.length < 50) return requestAnimationFrame(step);
      const gaps = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b), hz = 1000 / gaps[gaps.length >> 1];
      const std = [48, 60, 75, 90, 100, 120, 144, 165, 180, 240].find(s => Math.abs(s - hz) / s < .05);
      done(std || Math.round(hz));
    };
    requestAnimationFrame(step);
  });
}

/* scr: isi layar laptop. note: penjelasan di luar layar, jadi ukuran laptopnya selalu tetap */
const go = (run, label) => `<button class="btn t-go" data-run="${run}">${label}</button>`;
const VIEWS = {
  spek: () => [`<dl class="t-spec"><dt>GPU</dt><dd>${esc(gpuName())}</dd>
    <dt>CPU</dt><dd>${navigator.hardwareConcurrency || '?'} thread</dd>
    <dt>Layar</dt><dd>${Math.round(screen.width * devicePixelRatio)} × ${Math.round(screen.height * devicePixelRatio)}</dd>
    <dt>Refresh rate</dt><dd id="t-hz">ngukur…</dd>
    <dt>Sentuh</dt><dd>${navigator.maxTouchPoints ? `ya, ${navigator.maxTouchPoints} jari` : 'tidak'}</dd></dl>`,
    'Cocokin sama yang kamu beli. RAM dan nama CPU lengkap ada di Settings, System, About.'],
  layar: () => [`<div class="t-bars" aria-hidden="true">${COLORS.map(x => `<i style="background:${x}"></i>`).join('')}</div>${go('layar', 'Mulai layar penuh')}`,
    'Cari titik yang warnanya beda sendiri. Klik atau spasi buat ganti warna, Esc buat keluar.'],
  keyboard: () => [`<p><b class="t-big" id="t-n">${hit.size}</b> tombol nyala</p>${go('keyboard', typing ? 'Berhenti' : hit.size ? 'Ulangi' : 'Mulai')}`,
    typing ? 'Pencet semua tombol satu-satu. Selesai? Tekan Esc dua kali.' : 'Klik mulai, lalu pencet semua tombol. Tombol F kadang perlu ditahan bareng Fn.'],
  speaker: () => [`<div class="t-lr">${go('kiri', 'Kiri')}${go('kanan', 'Kanan')}</div>${go('sapu', 'Bass ke treble')}`,
    'Volume 50% dulu. Suaranya harus keluar dari sisi yang benar dan nggak pecah.'],
  kamera: () => [cam ? `<video id="t-vid" autoplay muted playsinline></video><div class="t-mic"><span>Mic</span><i><b id="t-lvl"></b></i>${go('kamera', 'Matikan')}</div>` : go('kamera', 'Nyalakan kamera dan mic'),
    cam ? 'Gambarnya jelas? Coba ngomong, bar mic-nya harus gerak.' : 'Cuma tampil di sini, nggak direkam dan nggak dikirim ke mana-mana.'],
  sentuh: () => navigator.maxTouchPoints
    ? [go('sentuh', 'Mulai layar penuh'), 'Usap seluruh layar sampai semua kotaknya terisi. Kotak yang tetap kosong berarti nggak respon.']
    : ['<p>Layar sentuh nggak kebaca.</p>', 'Kalau laptopmu memang bukan touchscreen, pilih "Nggak ada".']
};
function paintTest() {
  const opts = test === 'sentuh' || test === 'kamera' ? ['ok', 'bad', 'na'] : ['ok', 'bad'], [scr, note] = VIEWS[test]();
  $('scr').innerHTML = scr;
  $('t-panel').innerHTML = `<h3>${TESTS[test].name}</h3><p>${note}</p>
    <div class="t-mark" role="group" aria-label="Hasil ${TESTS[test].name}">${opts.map(o => `<button data-mark="${o}" aria-pressed="${marks[test] === o}">${MARKS[o]}</button>`).join('')}</div>`;
  $('rig').dataset.test = test;
  $('rig').classList.toggle('typing', typing);
  for (const k of $('keys').querySelectorAll('i')) k.classList.toggle('hit', hit.has(k.dataset.code));
  if (test === 'spek') refreshRate().then(hz => { if ($('t-hz')) $('t-hz').textContent = `sekitar ${hz} Hz`; });
  if (cam && $('t-vid')) $('t-vid').srcObject = cam.stream;
  paintList();
}
function paintList() {
  $('t-list').innerHTML = Object.entries(TESTS).map(([k, t]) => `<li><button data-test="${k}" aria-current="${k === test}"><span><b>${t.name}</b>${t.short}</span><em class="${marks[k] || ''}">${MARKS[marks[k]] || 'Belum'}</em></button></li>`).join('');
  // Di HP daftarnya jadi baris geser, jadi tes yang aktif digeser ke tengah
  const list = $('t-list'), on = list.querySelector('[aria-current=true]').parentNode;
  list.scrollTo({ left: on.offsetLeft - (list.clientWidth - on.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
  const n = Object.keys(TESTS).filter(k => marks[k]).length, bad = Object.values(marks).includes('bad');
  $('t-sum').textContent = n < 6 ? `${n} dari 6 dites` : bad ? 'Ada yang bermasalah. Kirim laporan ini ke seller sebelum pesanan diselesaikan.' : 'Semua aman. Lanjut setup.';
  $('t-copy').disabled = !n;
}
function pickTest(k) {
  typing = false;
  if (cam || camRun) stopCam();
  test = k;
  paintTest();
}

/* Layar penuh: warna dan sentuh */
function openFull(kind, back) {
  const el = Object.assign(document.createElement('div'), { className: 'full-test', tabIndex: -1 });
  let i = 0, closed = false;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', TESTS[kind].name);
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('fullscreenchange', onFull);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    el.remove();
    ($('scr').querySelector('[data-run]') || back).focus({ preventScroll: true });
  };
  const onFull = () => { if (!document.fullscreenElement) close(); };
  if (kind === 'layar') {
    const next = () => { if (++i >= COLORS.length) return close(); el.style.background = COLORS[i]; };
    el.style.background = COLORS[0];
    el.innerHTML = '<p>Klik atau spasi: warna berikutnya. Esc: keluar.</p>';
    el.addEventListener('click', next);
    el.addEventListener('keydown', e => { if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); next(); } });
  } else {
    el.classList.add('touch');
    el.innerHTML = '<i></i>'.repeat(14 * 9) + '<button class="btn">Selesai</button>';
    const paint = e => {
      if (e.pointerType === 'mouse') return;
      document.elementsFromPoint(e.clientX, e.clientY).find(x => x.parentNode === el && x.tagName === 'I')?.classList.add('on');
      if (!el.querySelector('i:not(.on)')) { close(); toast('Semua area layar respon'); }
    };
    el.addEventListener('pointerdown', paint);
    el.addEventListener('pointermove', paint);
    el.lastElementChild.addEventListener('click', close);
  }
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.body.append(el);
  el.focus();
  el.requestFullscreen?.().then(() => closed ? document.exitFullscreen() : document.addEventListener('fullscreenchange', onFull)).catch(() => {});
}

/* Keyboard: ditangkap duluan supaya Tab, F5, dan "/" tidak menjalankan fungsinya */
addEventListener('keydown', e => {
  if (!typing) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.code === 'Escape' && !e.repeat) {
    if (e.timeStamp - lastEsc < 700) { typing = false; paintTest(); return $('scr').querySelector('[data-run]').focus({ preventScroll: true }); }
    lastEsc = e.timeStamp;
  }
  const k = $('keys').querySelector(`[data-code="${CSS.escape(e.code)}"]`);
  hit.add(e.code);
  $('t-n').textContent = hit.size;
  if (!k) return;
  k.classList.add('hit', 'down');
}, true);
addEventListener('keyup', e => { if (typing) e.preventDefault(); $('keys').querySelector(`[data-code="${CSS.escape(e.code)}"]`)?.classList.remove('down'); }, true);

/* Speaker */
function sound(kind) {
  const c = snd.ctx ??= new AudioContext(), t = c.currentTime + .05, sweep = kind === 'sapu', len = sweep ? 4 : 1.2;
  c.resume();
  const g = c.createGain(), pan = c.createStereoPanner(), o = c.createOscillator();
  pan.pan.value = sweep ? 0 : kind === 'kiri' ? -1 : 1;
  o.type = sweep ? 'sine' : 'triangle';
  if (sweep) { o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(9000, t + len); }
  else [330, 440, 554].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .28));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .03); g.gain.setValueAtTime(.3, t + len - .15); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(pan).connect(c.destination);
  o.start(t); o.stop(t + len);
  const on = sweep ? ['kiri', 'kanan'] : [kind];
  for (const s of on) $('spk-' + s).classList.add('on');
  o.onended = () => on.forEach(s => $('spk-' + s).classList.remove('on'));
}

/* Kamera dan mic */
function stopCam() {
  camRun++;
  cam?.stream.getTracks().forEach(t => t.stop());
  cam?.ctx?.close();
  cam = null;
  $('rig').classList.remove('live');
}
async function startCam() {
  const run = ++camRun, ask = c => navigator.mediaDevices.getUserMedia(c);
  let stream;
  try {
    stream = await ask({ video: true, audio: true }).catch(e => { if (e.name === 'NotAllowedError') throw e; return ask({ video: true }); }).catch(e => { if (e.name === 'NotAllowedError') throw e; return ask({ audio: true }); });
  } catch (e) {
    return toast(e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Ubah di ikon gembok browser' : 'Kamera dan mic nggak ketemu');
  }
  if (run !== camRun) return stream.getTracks().forEach(t => t.stop());
  cam = { stream };
  $('rig').classList.toggle('live', stream.getVideoTracks().length > 0);
  paintTest();
  if (!stream.getVideoTracks().length) toast('Kamera nggak kebaca, cuma mic yang nyala');
  if (!stream.getAudioTracks().length) return toast('Mic nggak kebaca, cuma kamera yang nyala');
  cam.ctx = new AudioContext();
  const an = cam.ctx.createAnalyser(), buf = new Uint8Array(an.fftSize);
  cam.ctx.createMediaStreamSource(stream).connect(an);
  const tick = () => {
    if (run !== camRun) return;
    an.getByteTimeDomainData(buf);
    const peak = Math.max(...buf.map(v => Math.abs(v - 128))) / 128;
    if ($('t-lvl')) $('t-lvl').style.transform = `scaleX(${Math.min(1, peak * 2.5)})`;
    requestAnimationFrame(tick);
  };
  tick();
}

$('tes').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (typing && b.dataset.run !== 'keyboard') typing = false;
  const { run, mark, test: pick } = b.dataset;
  if (pick) { pickTest(pick); $('t-list').querySelector(`[data-test="${pick}"]`).focus({ preventScroll: true }); }
  if (run === 'layar' || run === 'sentuh') openFull(run, b);
  if (run === 'keyboard') {
    typing = !typing;
    if (typing) hit = new Set();
    paintTest();
    $('scr').querySelector('[data-run]').focus({ preventScroll: true });
  }
  if (['kiri', 'kanan', 'sapu'].includes(run)) sound(run);
  if (run === 'kamera') { if (cam) { stopCam(); paintTest(); } else startCam(); }
  if (mark) {
    marks[test] === mark ? delete marks[test] : marks[test] = mark;
    store.set('tes', marks);
    snd.pop();
    const ks = Object.keys(TESTS), next = marks[test] && ks.slice(ks.indexOf(test) + 1).find(k => !marks[k]);
    next ? pickTest(next) : paintTest();
    ($('scr').querySelector('[data-run]') || $('t-panel').querySelector('[data-mark]')).focus({ preventScroll: true });
  }
});
document.addEventListener('pointerdown', e => { if (typing && !e.target.closest('#tes')) { typing = false; paintTest(); } });
addEventListener('pagehide', stopCam);
$('t-copy').addEventListener('click', async () => {
  const lines = Object.entries(TESTS).map(([k, t]) => `${t.name}: ${MARKS[marks[k]] || 'belum dites'}`);
  const now = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  try { await navigator.clipboard.writeText(`Hasil tes unit, ${now}\n${lines.join('\n')}\nGPU kebaca: ${gpuName()}`); toast('Laporan disalin'); }
  catch { toast('Gagal menyalin laporan'); }
});
$('t-reset').addEventListener('click', () => { marks = {}; hit = new Set(); store.set('tes', marks); pickTest('spek'); });
$('t-send').addEventListener('click', () => share('Tes unit laptop baru', location.origin + location.pathname + '#tes'));
paintTest();
