/* ===== ALBUM: ảnh lấy từ images/01.jpg … 16.jpg; thiếu ảnh nào thì hiện khung mẫu ===== */
const PHOTOS = Array.from({length: 16}, (_, i) => 'images/' + String(i + 1).padStart(2, '0') + '.jpg'); // đặt ảnh 01.jpg … 16.jpg vào thư mục images/
const N = 16, LOGO = document.querySelector('.hero img').src;
const flow = document.getElementById('flow'), count = document.getElementById('count');
let cur = 0, timer;
for (let i = 0; i < N; i++) {
  const d = document.createElement('div');
  d.className = 'it'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Ảnh ' + (i + 1) + ' trên ' + N);
  d.innerHTML = '<img class="mk" alt="" src="' + LOGO + '"><span>Ảnh ' + (i + 1) + '</span><img class="ph" alt="" src="' + PHOTOS[i] + '" onerror="this.remove()">';
  d.addEventListener('click', () => go(i)); flow.appendChild(d);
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
let sx = null;
flow.addEventListener('pointerdown', e => { sx = e.clientX; });
flow.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 30) go(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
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
mb.addEventListener('click', () => {
  if (bgm.paused) bgm.play().then(() => mb.setAttribute('aria-pressed', 'true')).catch(() => {});
  else { bgm.pause(); mb.setAttribute('aria-pressed', 'false'); }
});
