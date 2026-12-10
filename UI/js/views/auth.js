/* Register / login form. Student ID and faculty are optional trust signals. */
function vAuth() {
  const reg = S.authMode === 'reg';
  return `<section class="view" style="max-width:520px;margin-inline:auto;width:100%"><div class="stack">
    <h2>${reg ? 'Tạo tài khoản sinh viên' : 'Đăng nhập'}</h2>
    <div class="seg"><button data-act="authmode" data-v="reg" aria-pressed="${reg}">Đăng ký</button><button data-act="authmode" data-v="login" aria-pressed="${!reg}">Đăng nhập</button></div>
    <form class="card fields" id="authf">
      ${reg ? '<label>Họ và tên<input name="name" required minlength="2" maxlength="60" autocomplete="name" placeholder="Nguyễn Văn A"></label>' : ''}
      <label>Email<input name="email" type="email" required autocomplete="email" placeholder="ten@email.com"></label>
      <label>Mật khẩu<input name="pw" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
      ${reg ? `<div class="fields c2">
        <label>Mã sinh viên <span class="hint">(không bắt buộc)</span><input name="mssv" inputmode="numeric" pattern="\\d{8,12}" maxlength="12" placeholder="2022600000"></label>
        <label>Khoa <span class="hint">(không bắt buộc)</span><select name="faculty"><option value="">Chọn khoa</option>${Object.keys(META.faculties).map(f => `<option>${esc(f)}</option>`).join('')}</select></label></div>
        <div class="notice info">${I.info}<span>Thêm mã sinh viên và khoa giúp hồ sơ của bạn đáng tin hơn với người khác. Bản demo chưa đối chiếu với dữ liệu nhà trường.</span></div>` : ''}
      <div class="notice bad" id="autherr" hidden></div>
      <button class="btn" type="submit">${reg ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
    </form></div></section>`;
}
