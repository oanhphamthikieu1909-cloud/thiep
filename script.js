/* ===== ALBUM: ảnh lấy từ images/01.jpg … 16.jpg; thiếu ảnh nào thì hiện khung mẫu ===== */
const PHOTOS = Array.from({length: 16}, (_, i) => 'images/' + String(i + 1).padStart(2, '0') + '.jpg'); // đặt ảnh 01.jpg … 16.jpg vào thư mục images/
const N = 16, LOGO = document.querySelector('.hero img').src;
const flow = document.getElementById('flow'), count = document.getElementById('count');
let cur = 0, timer;
for (let i = 0; i < N; i++) {
  const d = document.createElement('div');
  d.className = 'it'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Ảnh ' + (i + 1) + ' trên ' + N);
  d.innerHTML = '<img class="mk" alt="" src="' + LOGO + '"><span>Ảnh ' + (i + 1) + '</span><img class="ph" alt="" src="' + PHOTOS[i] + '" onerror="this.remove()">';
  d.addEventListener('click', () => { if (!swiped) go(i); }); flow.appendChild(d);
}
function layout() {
  [...flow.children].forEach((el, i) => {
    let o = i - cur; if (o > N / 2) o -= N; if (o < -N / 2) o += N;
    const a = Math.abs(o);
    el.style.transform = 'translateX(' + (o * 118) + 'px) translateZ(' + (-a * 70) + 'px) rotateY(' + (-o * 38) + 'deg)';
    el.style.opacity = a > 2 ? 0 : 1 - a * .22;
    el.style.zIndex = 10 - a; el.style.pointerEvents = a > 2 ? 'none' : 'auto';
  });
  count.textContent = (cur + 1) + ' / ' + N;
}
function go(i) { cur = (i + N) % N; layout(); restart(); }
function restart() { clearInterval(timer); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(() => go(cur + 1), 3800); }
let sx = null, swiped = false;
flow.addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; });
flow.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 30) { swiped = true; go(cur + (e.clientX < sx ? 1 : -1)); } sx = null; });
flow.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
layout(); restart();

/* ===== COUNTDOWN ===== */
const target = new Date('2027-01-16T18:00:00+07:00').getTime(), cd = document.getElementById('cd');
function tick() {
  let s = Math.floor((target - Date.now()) / 1000);
  if (s <= 0) { cd.textContent = 'Hôm nay là ngày vui của chúng tôi'; return; }
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  cd.textContent = d + ' ngày ' + h + ' giờ ' + m + ' phút ' + (s % 60) + ' giây';
}
tick(); setInterval(tick, 1000);

/* ===== CALENDAR Jan 2027 (1/1/2027 là Thứ Sáu) ===== */
(function () {
  const tb = document.querySelector('#cal tbody'); let day = 1 - 4; // T2 = cột 0, T6 = cột 4
  for (let r = 0; r < 5; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < 7; c++, day++) {
      const td = document.createElement('td');
      if (day >= 1 && day <= 31) { td.innerHTML = '<span>' + day + '</span>'; if (day === 16) td.className = 'on'; }
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
})();

/* ===== STORAGE (riêng từng người xem) ===== */
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ===== RSVP ===== */
const rf = document.getElementById('rsvp'), rok = document.getElementById('rok');
function showOk(r) {
  rf.style.display = 'none'; rok.classList.add('show');
  document.getElementById('rokm').textContent = (r.a === 'Tôi sẽ đến' ? r.n + ' đã xác nhận sẽ đến. Hẹn gặp bạn tại buổi tiệc!' : r.n + ' đã báo không thể đến. Cảm ơn bạn đã cho chúng tôi biết.');
}
const saved = store.get('rsvp'); if (saved) showOk(saved);
rf.addEventListener('submit', e => {
  e.preventDefault();
  const n = document.getElementById('rn').value.trim(), a = rf.a.value, err = document.getElementById('rerr');
  if (!n) { err.textContent = 'Nhập tên của bạn để gửi xác nhận.'; return; }
  err.textContent = ''; const r = { n, a }; store.set('rsvp', r); showOk(r);
});
document.getElementById('again').addEventListener('click', e => { e.preventDefault(); store.set('rsvp', null); rok.classList.remove('show'); rf.style.display = ''; });

/* ===== SỔ LƯU BÚT ===== */
const wl = document.getElementById('wishes'), em = document.getElementById('empty');
let wishes = store.get('wishes') || [];
function render() {
  wl.textContent = ''; em.style.display = wishes.length ? 'none' : '';
  wishes.slice().reverse().forEach(w => {
    const d = document.createElement('div'); d.className = 'wish';
    const b = document.createElement('b'), p = document.createElement('p');
    b.textContent = w.n; p.textContent = w.m; d.append(b, p); wl.appendChild(d);
  });
}
document.getElementById('gbf').addEventListener('submit', e => {
  e.preventDefault();
  const n = document.getElementById('gn'), m = document.getElementById('gm'), err = document.getElementById('gerr');
  if (!n.value.trim() || !m.value.trim()) { err.textContent = 'Nhập tên và lời chúc để gửi.'; return; }
  err.textContent = ''; wishes.push({ n: n.value.trim(), m: m.value.trim() }); store.set('wishes', wishes);
  n.value = m.value = ''; render();
});
render();

/* ===== NHẠC NỀN ===== */
const bgm = document.getElementById('bgm'), mb = document.getElementById('music');
if (bgm && mb) mb.addEventListener('click', () => {
  if (bgm.paused) bgm.play().then(() => mb.setAttribute('aria-pressed', 'true')).catch(() => {});
  else { bgm.pause(); mb.setAttribute('aria-pressed', 'false'); }
});


/* ===== LỜI MỜI CÁ NHÂN HÓA: index.html?to=Anh%20Minh ===== */
(function () {
  const to = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
  if (!to) return;
  document.getElementById('guestName').textContent = to;   // textContent => an toàn, không chèn HTML
  document.getElementById('rn').value = to;                // điền sẵn tên ở ô Xác nhận tham dự
  document.getElementById('gn').value = to;                // và ở Sổ lưu bút
  document.title = 'Thiệp mời ' + to + ' – Kiều Oanh & Thiên Hải';
  document.getElementById('guest').hidden = false;
})();


/* ===== KHU VỰC CHỦ THIỆP: tạo link + QR cho từng khách =====
   Mở  index.html?admin=admin  để hiện (đổi mã bên dưới thành mã của bạn).
   Trình duyệt sẽ nhớ; link khách (?to=...) thì luôn ẩn khu vực này. */
(function () {
  const ADMIN_KEY = 'admin';
  const p = new URLSearchParams(location.search);
  let ok = false;
  if (p.get('admin') === ADMIN_KEY) { ok = true; try { localStorage.setItem('host', '1'); } catch (e) {} }
  else if (p.get('admin') === 'off') { try { localStorage.removeItem('host'); } catch (e) {} }
  else { try { ok = localStorage.getItem('host') === '1'; } catch (e) {} }
  if (p.get('to')) ok = false;
  if (!ok) return;
  const $ = id => document.getElementById(id), res = $('hRes');
  $('host').hidden = false;
  $('hBase').value = location.origin !== 'null' ? location.origin + location.pathname : '';
  let list = []; try { list = JSON.parse(localStorage.getItem('hostList')) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem('hostList', JSON.stringify(list)); } catch (e) {} };
  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800); };
  const link = name => { const b = $('hBase').value.trim(); if (!b) return ''; try { const u = new URL(b, location.href); u.search = ''; u.hash = ''; u.searchParams.set('to', name); return u.href; } catch (e) { return ''; } };
  const msg = (name, url) => 'Trân trọng kính mời ' + name + ' đến dự lễ cưới của Kiều Oanh & Thiên Hải.\nThiệp mời: ' + url;
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
    toast('Đã sao chép');
  }
  function qrCanvas(text) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 4, cell = 8, s = cell * (n + m * 2);
    const c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); x.fillStyle = '#36444f';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
    return c;
  }
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'khach';
  async function download(name, url) {
    try { await Promise.all([document.fonts.load("56px 'Great Vibes'"), document.fonts.load("700 34px 'Cormorant Garamond'")]); } catch (e) {}
    const W = 720, H = 940, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.fillStyle = '#eef3ec'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#a9bfae'; x.lineWidth = 2; x.strokeRect(24, 24, W - 48, H - 48);
    x.textAlign = 'center'; x.fillStyle = '#36444f';
    x.font = "58px 'Great Vibes', cursive"; x.fillText('Kiều Oanh & Thiên Hải', W / 2, 120);
    x.font = "600 24px 'Cormorant Garamond', serif"; x.fillStyle = '#4f6f5c'; x.fillText('TRÂN TRỌNG KÍNH MỜI', W / 2, 180);
    x.fillStyle = '#36444f'; x.font = "700 40px 'Cormorant Garamond', serif"; x.fillText(name, W / 2, 236, W - 100);
    const qc = qrCanvas(url); x.imageSmoothingEnabled = false; x.drawImage(qc, 100, 280, 520, 520);
    x.fillStyle = '#4f6f5c'; x.font = "600 24px 'Cormorant Garamond', serif"; x.fillText('Quét mã để xem thiệp mời', W / 2, 850);
    x.fillText('Tiệc cưới 16.01.2027  ·  Hôn lễ 17.01.2027', W / 2, 890);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'thiep-' + slug(name) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }
  function draw() {
    res.textContent = ''; $('hCopyAll').hidden = !list.length;
    list.forEach((name, i) => {
      const url = link(name), d = document.createElement('div'); d.className = 'lk';
      const body = document.createElement('div'); body.className = 'body';
      const b = document.createElement('b'); b.textContent = name;
      const cd = document.createElement('code'); cd.textContent = url || '(hãy nhập link thiệp ở trên)';
      const a = document.createElement('div'); a.className = 'acts';
      const mk = (t, fn, cls) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'sm' + (cls ? ' ' + cls : ''); k.textContent = t; k.onclick = fn; a.appendChild(k); };
      if (url) {
        mk('Sao chép link', () => copy(url));
        mk('Sao chép lời mời', () => copy(msg(name, url)));
        mk('Tải QR', () => download(name, url));
      }
      if (url && navigator.share) mk('Gửi…', () => navigator.share({ title: 'Thiệp mời', text: msg(name, url), url }).catch(() => {}));
      mk('Xóa', () => { list.splice(i, 1); save(); draw(); }, 'del');
      body.append(b, cd, a);
      if (url) { const qc = qrCanvas(url); qc.className = 'qr'; qc.setAttribute('role', 'img'); qc.setAttribute('aria-label', 'Mã QR thiệp mời ' + name); d.append(qc); }
      d.append(body); res.appendChild(d);
    });
  }
  function addName(name) { name = name.replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return; if (list.includes(name)) { toast('Đã có: ' + name); return; } list.push(name); save(); draw(); }
  const need = () => { if (!$('hBase').value.trim()) { $('hErr').textContent = 'Nhập link thiệp trước.'; return false; } $('hErr').textContent = ''; return true; };
  $('hAdd').onclick = () => { if (!need()) return; if (!$('hN').value.trim()) { $('hErr').textContent = 'Nhập tên khách.'; return; } addName($('hT').value + ' ' + $('hN').value); $('hN').value = ''; };
  $('hAddAll').onclick = () => { if (!need()) return; if (!$('hBulk').value.trim()) { $('hErr').textContent = 'Dán danh sách khách vào ô bên trên.'; return; } $('hBulk').value.split(/\r?\n/).forEach(addName); $('hBulk').value = ''; };
  $('hN').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('hAdd').click(); } });
  $('hBase').addEventListener('input', draw);
  $('hCopyAll').onclick = () => copy(list.map(n => n + ': ' + link(n)).join('\n'));
  draw();
})();
