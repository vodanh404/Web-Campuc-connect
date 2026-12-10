/* CV builder: five guided steps, three live-preview templates, privacy switch, PDF export. */
const STEP_COUNT = 5;

function stepsHTML() {
  const c = S.cv, st = S.step;
  const fi = (k, label, ph = '', extra = '') => `<label>${label}<input data-b="cv.${k}" value="${esc(c[k])}" placeholder="${esc(ph)}" ${extra}></label>`;
  const majors = META.faculties[c.fac] || [];
  const chips = list => `<div class="chips">${list.map(s => `<button class="chip" data-act="skill" data-v="${esc(s)}" aria-pressed="${c.skills.includes(s)}">${esc(s)}</button>`).join('')}</div>`;
  const steps = [
    `<h3>Bước 1 · Thông tin cá nhân</h3>
    <div class="tip">Chưa có kinh nghiệm? Phần mục tiêu chỉ cần 2 câu: bạn là ai, bạn muốn học gì ở vị trí này.</div>
    <div class="fields c2">${fi('name', 'Họ và tên', 'Nguyễn Văn A', 'autocomplete="name"')}${fi('title', 'Vị trí / định hướng', 'Sinh viên năm 3 · Tự động hóa')}
      ${fi('email', 'Email', '', 'type="email"')}${fi('phone', 'Số điện thoại', '', 'type="tel"')}${fi('city', 'Khu vực', 'Bắc Từ Liêm, Hà Nội')}${fi('link', 'Liên kết (GitHub, LinkedIn)', 'github.com/...')}</div>
    <label>Mục tiêu nghề nghiệp<textarea data-b="cv.summary" rows="4">${esc(c.summary)}</textarea></label>
    <div class="row"><button class="btn ghost sm" data-act="sumtpl">Dùng câu mẫu</button></div>`,

    `<h3>Bước 2 · Học vấn</h3>
    <div class="tip">Ghi tên trường, ngành, năm học và điểm GPA nếu tốt. Điểm thấp có thể bỏ trống.</div>
    <div class="fields c2">${fi('school', 'Trường')}
      <label>Khoa<select data-b="cv.fac" data-rerender="1">${Object.keys(META.faculties).map(f => `<option ${f === c.fac ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select></label>
      <label>Ngành <span class="hint">(chọn gợi ý hoặc gõ)</span><input data-b="cv.major" list="majors" value="${esc(c.major)}"><datalist id="majors">${majors.map(m => `<option value="${esc(m)}">`).join('')}</datalist></label>
      <label>Khóa<select data-b="cv.co">${META.cohorts.map(k => `<option ${k === c.co ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      ${fi('start', 'Năm bắt đầu', '2022')}${fi('end', 'Năm tốt nghiệp (dự kiến)', '2026')}${fi('gpa', 'GPA', '3.2/4.0')}</div>`,

    `<h3>Bước 3 · Kỹ năng</h3>
    <div class="tip">Chọn 5 đến 8 kỹ năng bạn thật sự dùng được. Nhà tuyển dụng thường hỏi lại từng mục.</div>
    <p class="sm"><b>Kỹ năng mềm</b></p>${chips(META.skills_soft)}
    <p class="sm"><b>Chuyên môn</b></p>${chips(META.skills_tech)}
    <div class="row" style="flex-wrap:nowrap"><input id="skin" placeholder="Thêm kỹ năng khác" maxlength="40"><button class="btn sm" data-act="skadd">Thêm</button></div>
    <p class="hint">Đã chọn: ${c.skills.length ? c.skills.map(esc).join(', ') : 'chưa có'}</p>`,

    `<h3>Bước 4 · Dự án và hoạt động CLB</h3>
    <div class="tip">Đồ án môn học, cuộc thi, CLB, tình nguyện đều tính. Ghi vai trò và kết quả cụ thể.</div>
    <div class="plist">${c.projects.map((p, i) => `<div class="proj">
      <label>Tên dự án / hoạt động<input data-b="cv.projects.${i}.name" value="${esc(p.name)}"></label>
      <div class="fields c2"><label>Vai trò<input data-b="cv.projects.${i}.role" value="${esc(p.role)}"></label><label>Thời gian<input data-b="cv.projects.${i}.time" value="${esc(p.time)}"></label></div>
      <label>Mô tả<textarea data-b="cv.projects.${i}.desc" rows="3">${esc(p.desc)}</textarea></label>
      <div><button class="btn danger sm" data-act="prjdel" data-i="${i}">Xóa mục này</button></div></div>`).join('')}</div>
    <button class="btn ghost" data-act="prjadd">Thêm dự án / hoạt động</button>`,

    `<h3>Bước 5 · Chọn mẫu, quyền riêng tư và xuất</h3>
    <div class="tplpick">${[['t1', 'Tối giản'], ['t2', 'Dải xanh'], ['t3', 'Hai cột']].map(t => `<button data-act="tpl" data-v="${t[0]}" aria-pressed="${S.tpl === t[0]}"><div class="th ${t[0]}"></div>${t[1]}</button>`).join('')}</div>
    <div class="sw"><input type="checkbox" id="shr" data-act="share" ${S.share ? 'checked' : ''}>
      <label for="shr">Cho phép chia sẻ CV với nhà tuyển dụng đối tác<span class="hint" style="display:block;font-weight:400">Mặc định tắt. Bạn có thể bật hoặc tắt bất cứ lúc nào, và CV chỉ được chia sẻ khi tùy chọn này bật.</span></label></div>
    ${S.share
      ? `<div class="notice ok">${I.info}<span>Đang bật: nhà tuyển dụng đối tác sẽ xem được CV này khi bản chính thức ra mắt. Bản demo chưa chia sẻ dữ liệu cho bên nào.</span></div>`
      : `<div class="notice info">${I.lock}<span>CV của bạn đang ở chế độ riêng tư.</span></div>`}
    ${S.token ? '<p class="hint">CV được lưu tự động vào tài khoản của bạn.</p>' : '<p class="hint">Đăng nhập để CV được lưu vào tài khoản và mở lại được trên thiết bị khác.</p>'}
    <button class="btn" data-act="pdf">Xuất file PDF</button>`,
  ];
  return steps[st];
}

function cvHTML(c, t) {
  const ct = [c.email, c.phone, c.city, c.link].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  const sk = c.skills.map(s => `<li>${esc(s)}</li>`).join('');
  const edu = `<div class="it"><b>${esc(c.school)}</b><i>${esc(c.start)}${c.end ? ' – ' + esc(c.end) : ''}</i><p>${[c.major, c.fac, c.co, c.gpa && 'GPA ' + c.gpa].filter(Boolean).map(esc).join(' · ')}</p></div>`;
  const pr = c.projects.filter(p => p.name).map(p => `<div class="it"><b>${esc(p.name)}</b><i>${esc(p.time)}</i><p class="role">${esc(p.role)}</p><p>${esc(p.desc)}</p></div>`).join('');
  const head = `<h4>${esc(c.name || 'Họ và tên')}</h4><div class="ttl">${esc(c.title)}</div>`;
  const sum = c.summary ? `<h5>Mục tiêu</h5><p>${esc(c.summary)}</p>` : '';
  if (t === 't2') return `<div class="p2"><div class="band">${head}<div class="ct">${ct}</div></div><div class="body">${sum}<h5>Học vấn</h5>${edu}<h5>Kỹ năng</h5><ul>${sk}</ul><h5>Dự án và hoạt động</h5>${pr}</div></div>`;
  if (t === 't3') return `<div class="p3"><aside><div class="ct">${ct}</div><h5>Kỹ năng</h5><ul>${sk}</ul></aside><main>${head}${sum}<h5>Học vấn</h5>${edu}<h5>Dự án và hoạt động</h5>${pr}</main></div>`;
  return `<div class="p1">${head}<div class="ct">${ct}</div>${sum}<h5>Học vấn</h5>${edu}<h5>Kỹ năng</h5><ul>${sk}</ul><h5>Dự án và hoạt động</h5>${pr}</div>`;
}

const vCV = () => `<section class="view"><div class="stack"><h2>Trình tạo CV sinh viên</h2>
  ${S.sample ? `<div class="notice info">${I.info}<span>Đang hiển thị dữ liệu mẫu. Hãy sửa thành thông tin của bạn. <button class="btn ghost sm" data-act="cvclear" style="margin-left:6px">Xóa dữ liệu mẫu</button></span></div>` : ''}
  <div class="seg panesw"><button data-act="pane" data-v="form" aria-pressed="${S.pane === 'form'}">Soạn thảo</button><button data-act="pane" data-v="view" aria-pressed="${S.pane === 'view'}">Xem trước</button></div></div>
  <div class="cvgrid" data-pane="${S.pane}">
    <div class="cvform card fm"><div class="prog">${Array.from({ length: STEP_COUNT }, (_, i) => `<i class="${i <= S.step ? 'on' : ''}"></i>`).join('')}</div>
      <div id="stepbox" class="fm">${stepsHTML()}</div>
      <div class="row" style="justify-content:space-between"><button class="btn ghost" data-act="prev" ${S.step === 0 ? 'disabled' : ''}>Quay lại</button><button class="btn" data-act="next" ${S.step === STEP_COUNT - 1 ? 'disabled' : ''}>Tiếp theo</button></div></div>
    <div class="cvview"><div class="pwrap"><div class="paper" id="paper">${cvHTML(S.cv, S.tpl)}</div></div></div></div></section>`;

const refreshStep = () => { $('#stepbox').innerHTML = stepsHTML(); };
const refreshPreview = () => { const p = $('#paper'); if (p) p.innerHTML = cvHTML(S.cv, S.tpl); };
