/* Roommate matching: my need profile, filters, ranked cards (scored by the backend), room listings. */
const SAFE = `<div class="notice warn">${I.warn}<span><b>Lưu ý an toàn:</b> Sinh viên vui lòng tự kiểm tra phòng và xác minh đối tác trực tiếp trước khi đặt cọc.</span></div>`;
const label = (pairs, key) => (pairs.find(p => p[0] === key) || [, key])[1];

function meForm() {
  const m = S.me;
  const sel = (key, opts, num) => `<select data-b="me.${key}" ${num ? 'data-num="1"' : ''} data-list="1">${opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(m[key]) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
  const chips = (act, list, has) => `<div class="chips" style="margin-top:6px">${list.map(([v, t]) => `<button class="chip" data-act="${act}" data-v="${v}" aria-pressed="${has(v)}">${esc(t)}</button>`).join('')}</div>`;
  return `<div class="card fm"><h3>Hồ sơ nhu cầu của tôi</h3>
    <div class="fields c2">
      <label>Giới tính${sel('gender', META.genders)}</label>
      <label>Khoa${sel('faculty', Object.keys(META.faculties))}</label>
      <label>Khóa${sel('cohort', META.cohorts)}</label>
      <label>Giờ giấc${sel('sched', META.schedules)}</label>
      <label>Ngân sách từ (triệu/tháng)${sel('min', [1, 1.5, 2, 2.5], true)}</label>
      <label>Đến (triệu/tháng)${sel('max', [1.5, 2, 2.5, 3], true)}</label></div>
    <div><p class="sm"><b>Khu vực quanh HaUI</b></p>${chips('marea', META.areas.map(a => [a, a]), v => m.areas.includes(v))}</div>
    <div><p class="sm"><b>Thói quen của tôi</b></p>${chips('mhab', META.habits, v => m.habits.includes(v))}</div>
    <div class="chips">${[['no_smoke', 'Không chấp nhận hút thuốc'], ['no_pet', 'Không chấp nhận thú cưng'], ['same_gender', 'Chỉ hiện bạn cùng giới']].map(([k, t]) => `<button class="chip" data-act="mflag" data-v="${k}" aria-pressed="${m[k]}">${t}</button>`).join('')}</div>
    <label>Giới thiệu ngắn<textarea data-b="me.bio" rows="2" placeholder="Một hai câu về lịch sinh hoạt của bạn">${esc(m.bio)}</textarea></label></div>`;
}

/* Action buttons shared by person and room cards, driven by the connection status from the server. */
function actions(x) {
  const main = x.status === 'accepted' ? '<span class="pill ok">Đã kết nối</span>'
    : x.status === 'sent' ? `<button class="btn sm" disabled>Đã gửi yêu cầu</button>${META.demo ? `<button class="btn ghost sm" data-act="accept" data-id="${x.id}">Demo: bạn ấy đồng ý</button>` : ''}`
    : `<button class="btn sm" data-act="connect" data-id="${x.id}">Gửi yêu cầu kết nối</button>`;
  return `<div class="row">${main}<button class="btn danger sm" data-act="report" data-id="${x.id}">Báo cáo tin giả/lừa đảo</button></div>`;
}
const contactLine = x => `<dt>Liên hệ</dt><dd>${x.contact ? `<b>${esc(x.contact)}</b>` : `<span class="masked">${I.lock} SĐT và địa chỉ ẩn</span>`}</dd>`;

function personCard(p) {
  const sc = p.compat, col = sc.total >= 75 ? 'var(--ok)' : sc.total >= 50 ? 'var(--blue)' : 'var(--warn)';
  return `<article class="card pc"><div class="head"><div class="avatar">${esc(p.name[0])}</div>
    <div><h3>${esc(p.name)}</h3><p class="muted sm">${esc(p.faculty)} · ${p.cohort} · ${p.gender}</p></div>
    <div class="ring" style="--p:${sc.total};--c:${col}" title="Mức độ tương thích"><b>${sc.total}%</b></div></div>
    <p class="sm">${esc(p.bio)}</p>
    <dl class="kv"><dt>Khu vực</dt><dd>${p.areas.join(', ')}</dd><dt>Ngân sách</dt><dd>${p.min} - ${p.max} triệu/tháng</dd>
      <dt>Giờ giấc</dt><dd>${label(META.schedules, p.sched)}</dd>
      <dt>Thói quen</dt><dd>${p.habits.map(h => label(META.habits, h)).join(', ') || 'Chưa nêu'}</dd>${contactLine(p)}</dl>
    ${sc.conflicts.length ? `<div class="notice warn">${I.warn}<span>${sc.conflicts.join('. ')}.</span></div>` : ''}
    <details><summary class="sm" style="cursor:pointer;color:var(--blue);font-weight:600">Vì sao phù hợp ${sc.total}%</summary>
      <div class="bars" style="margin-top:10px">${sc.parts.map(([n, v, max]) => `<div><span>${n}</span><i style="--w:${Math.round(v / max * 100)}%"></i><b>${Math.round(v)}/${max}</b></div>`).join('')}</div></details>
    ${actions(p)}</article>`;
}

const roomCard = r => `<article class="card pc"><div class="row" style="justify-content:space-between"><h3>${esc(r.title)}</h3><span class="pill ok">Đã duyệt (mẫu)</span></div>
  <dl class="kv"><dt>Khu vực</dt><dd>${esc(r.area)} <span class="masked">${I.lock} số nhà ẩn</span></dd>
    <dt>Giá</dt><dd><b>${r.price} triệu</b>/người/tháng</dd><dt>Chỗ trống</dt><dd>${r.slots} chỗ</dd>
    <dt>Tiện ích</dt><dd>${r.amenities.join(', ')}</dd><dt>Đăng bởi</dt><dd>${esc(r.host)}</dd>${contactLine(r)}</dl>
  <p class="sm muted">${esc(r.description)}</p>${actions(r)}</article>`;

const vMatch = () => `<section class="view"><div class="stack"><h2>Kết nối bạn ở ghép</h2>${SAFE}
  <div class="seg"><button data-act="tab" data-v="ban" aria-pressed="${S.tab === 'ban'}">Người tìm bạn ở ghép</button><button data-act="tab" data-v="phong" aria-pressed="${S.tab === 'phong'}">Phòng cần ghép</button></div></div>
  ${S.tab === 'ban' ? `<details class="card"><summary style="cursor:pointer;font-weight:700">Chỉnh hồ sơ nhu cầu của tôi</summary><div id="meform" style="margin-top:14px">${meForm()}</div></details>` : ''}
  <div class="filters">
    <label>Khu vực<select data-f="area"><option value="">Tất cả</option>${META.areas.map(a => `<option ${S.f.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
    <label>Ngân sách tối đa<select data-f="max"><option value="">Bất kỳ</option>${[1, 1.5, 2, 2.5, 3].map(v => `<option value="${v}" ${S.f.max == v ? 'selected' : ''}>${v} triệu</option>`).join('')}</select></label>
    ${S.tab === 'ban' ? `<label>Giờ giấc<select data-f="sched"><option value="">Tất cả</option>${META.schedules.map(([v, t]) => `<option value="${v}" ${S.f.sched === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Tương thích từ<select data-f="min">${[0, 50, 70, 85].map(v => `<option value="${v}" ${+S.f.min === v ? 'selected' : ''}>${v}%</option>`).join('')}</select></label>` : ''}
  </div>
  <div class="grid2" id="list"></div></section>`;

/* Fetch and draw the list; a sequence number drops answers that arrive after a newer request. */
let listSeq = 0;
async function loadList() {
  const box = $('#list');
  if (!box) return;
  const seq = ++listSeq, rooms = S.tab === 'phong';
  box.innerHTML = '<div class="empty">Đang tải...</div>';
  try {
    const { items } = rooms
      ? await api('/api/rooms?' + new URLSearchParams({ area: S.f.area, max: S.f.max }))
      : await api('/api/matches', { method: 'POST', body: { me: S.me, filters: S.f } });
    if (seq !== listSeq || !$('#list')) return;
    $('#list').innerHTML = items.length ? items.map(rooms ? roomCard : personCard).join('') : '<div class="empty">Chưa có kết quả khớp bộ lọc. Thử nới khu vực hoặc ngân sách.</div>';
  } catch (e) {
    if (seq === listSeq && $('#list')) $('#list').innerHTML = `<div class="empty">${esc(e.message)}</div>`;
  }
}
