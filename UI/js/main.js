/* Router, event delegation and boot. */
const ROUTES = {
  'trang-chu': [vHome], cv: [vCV], 'o-ghep': [vMatch, loadList], 'chu-tro': [vLand, loadMine], 'dang-nhap': [vAuth],
};

function render() {
  const key = (location.hash || '#trang-chu').slice(1);
  const [view, after] = ROUTES[key] || ROUTES['trang-chu'];
  $('#app').innerHTML = shell(ROUTES[key] ? key : 'trang-chu', view());
  after && after();
}
const go = hash => { location.hash === hash ? render() : (location.hash = hash); };

function logout() {
  S.token = null; S.user = null; save(); render();
}

/* Ask for login before actions that need an account. Returns true when a prompt was shown. */
function needLogin() {
  if (S.token) return false;
  modal('<h3>Cần tài khoản để tiếp tục</h3><p class="muted">Đăng ký bằng email chỉ mất một phút. Mã sinh viên không bắt buộc.</p><div class="row"><a class="btn" href="#dang-nhap" data-act="close">Đăng ký / Đăng nhập</a><button class="btn ghost" data-act="close">Để sau</button></div>');
  return true;
}

const showErr = (id, e) => { const n = $(id); n.textContent = e.message; n.hidden = false; };
const cvChanged = () => { S.sample = false; save(); refreshPreview(); pushCv(); };

addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ----- inputs: two-way binding via data-b, filters via data-f ----- */
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.b) {
    setPath(S, t.dataset.b, t.dataset.num ? +t.value : t.value);
    save();
    if (t.dataset.b.startsWith('cv.')) { cvChanged(); if (t.dataset.rerender) { S.cv.major = (META.faculties[S.cv.fac] || [])[0] || S.cv.major; refreshStep(); refreshPreview(); } }
    if (t.dataset.list) loadList();
  }
  if (t.dataset.f) { S.f[t.dataset.f] = t.value; save(); loadList(); }
});

/* ----- forms ----- */
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f), d = Object.fromEntries(fd);
  try {
    if (f.id === 'authf') {
      const reg = S.authMode === 'reg';
      const { token, user } = await api(reg ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: d });
      Object.assign(S, { token, user }); save();
      if (reg && user.faculty) { S.me.faculty = user.faculty; save(); }
      await pullCv().catch(() => { });
      toast('Đã vào Campus Connect'); go('#trang-chu');
    }
    if (f.id === 'landf') {
      if (needLogin()) return;
      await api('/api/listings', { method: 'POST', body: { ...d, amenities: fd.getAll('amenities') } });
      f.reset(); loadMine(); toast('Đã gửi. Tin đang chờ kiểm duyệt.');
    }
  } catch (err) { showErr(f.id === 'authf' ? '#autherr' : '#landerr', err); }
});

/* ----- clicks ----- */
const actions_ = {
  close: b => b.closest('.ov')?.remove(),
  logout,
  reset: () => { try { localStorage.removeItem(KEY); } catch (x) { } location.reload(); },
  authmode: (b) => { S.authMode = b.dataset.v; render(); },
  pane: b => { S.pane = b.dataset.v; render(); },
  prev: () => { S.step--; save(); render(); scrollTo(0, 0); },
  next: () => { S.step++; save(); render(); scrollTo(0, 0); },
  tpl: b => { S.tpl = b.dataset.v; save(); pushCv(); refreshStep(); refreshPreview(); },
  share: b => { S.share = b.checked; save(); pushCv(); refreshStep(); toast(S.share ? 'Đã bật chia sẻ CV' : 'Đã tắt chia sẻ CV'); },
  skill: b => { const s = S.cv.skills, i = s.indexOf(b.dataset.v); i < 0 ? s.push(b.dataset.v) : s.splice(i, 1); cvChanged(); refreshStep(); },
  skadd: () => { const x = $('#skin').value.trim(); if (x && !S.cv.skills.includes(x)) { S.cv.skills.push(x); cvChanged(); refreshStep(); } },
  prjadd: () => { S.cv.projects.push({ name: '', role: '', time: '', desc: '' }); save(); pushCv(); refreshStep(); },
  prjdel: b => { S.cv.projects.splice(+b.dataset.i, 1); cvChanged(); refreshStep(); },
  sumtpl: () => { S.cv.summary = `Sinh viên năm cuối ngành ${S.cv.major || '...'} tại HaUI, chăm chỉ và có trách nhiệm trong làm việc nhóm. Mong muốn thực tập để áp dụng kiến thức đã học và học thêm quy trình làm việc thực tế.`; cvChanged(); refreshStep(); },
  cvclear: () => { Object.assign(S.cv, { name: '', title: '', email: '', phone: '', city: '', link: '', summary: '', major: '', gpa: '', skills: [], projects: [{ name: '', role: '', time: '', desc: '' }] }); S.step = 0; cvChanged(); render(); },
  pdf: () => {
    if (window.self !== window.top) { modal('<h3>Xuất PDF</h3><p>Khung xem này chặn hộp thoại in. Hãy mở trang trực tiếp trong Chrome hoặc Edge rồi bấm lại. Chọn "Lưu dưới dạng PDF" ở hộp thoại in.</p><button class="btn" data-act="close">Đã hiểu</button>'); return; }
    S.pane = 'view'; render(); window.print();
  },
  tab: b => { S.tab = b.dataset.v; save(); render(); },
  marea: b => { const x = S.me.areas, i = x.indexOf(b.dataset.v); i < 0 ? x.push(b.dataset.v) : x.length > 1 && x.splice(i, 1); meChanged(); },
  mhab: b => { const x = S.me.habits, i = x.indexOf(b.dataset.v); i < 0 ? x.push(b.dataset.v) : x.splice(i, 1); meChanged(); },
  mflag: b => { S.me[b.dataset.v] = !S.me[b.dataset.v]; meChanged(); },
  connect: async b => {
    if (needLogin()) return;
    try { await api('/api/connections', { method: 'POST', body: { target_id: b.dataset.id } }); loadList(); toast('Đã gửi yêu cầu kết nối'); } catch (e) { toast(e.message); }
  },
  accept: async b => {
    try { await api(`/api/connections/${b.dataset.id}/accept`, { method: 'POST' }); loadList(); toast('Hai bên đã đồng ý, thông tin liên hệ được hiện'); } catch (e) { toast(e.message); }
  },
  report: b => {
    const o = modal(`<h3>Báo cáo tin giả hoặc lừa đảo</h3><form class="fm" id="repf">
      <label>Lý do<select name="reason">${META.report_reasons.map(r => `<option>${r}</option>`).join('')}</select></label>
      <label>Chi tiết (không bắt buộc)<textarea name="note" rows="3" maxlength="300"></textarea></label>
      <div class="notice warn">${I.warn}<span>Sinh viên vui lòng tự kiểm tra phòng và xác minh đối tác trực tiếp trước khi đặt cọc.</span></div>
      <div class="row"><button class="btn" type="submit">Gửi báo cáo</button><button class="btn ghost" type="button" data-act="close">Hủy</button></div></form>`);
    $('#repf', o).addEventListener('submit', async ev => {
      ev.preventDefault();
      try { await api('/api/reports', { method: 'POST', body: { target_id: b.dataset.id, ...Object.fromEntries(new FormData(ev.target)) } }); o.remove(); toast('Đã ghi nhận báo cáo. Cảm ơn bạn.'); } catch (e) { toast(e.message); }
    });
  },
};

function meChanged() { save(); $('#meform').innerHTML = meForm(); loadList(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  const fn = b && actions_[b.dataset.act];
  if (fn) fn(b);
});

/* ----- boot ----- */
(async function boot() {
  try {
    META = await api('/api/meta');
    if (S.token) api('/api/me').then(r => { S.user = r.user; save(); }).catch(() => { });
    render();
  } catch (e) {
    $('#app').innerHTML = `<section class="view" style="max-width:560px;margin:40px auto"><div class="notice bad">${I.warn}<span>${esc(e.message)}</span></div>
      <p class="muted sm">Chạy lệnh <code>python backend/app.py</code> rồi mở <code>http://localhost:5000</code>.</p></section>`;
  }
})();
