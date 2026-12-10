/* App frame: top bar, desktop nav, mobile tab bar, footer. */
const NAV = [['trang-chu', 'Trang chủ', 'home'], ['cv', 'Tạo CV', 'cv'], ['o-ghep', 'Ở ghép', 'users'], ['chu-tro', 'Chủ trọ', 'key']];

function shell(route, inner) {
  const cur = r => (r === route ? ' aria-current="page"' : '');
  const who = S.user ? `<button class="btn ghost sm" data-act="logout" title="Đăng xuất">${esc(S.user.name.split(' ').pop())} · Thoát</button>` : '<a class="btn sm" href="#dang-nhap">Đăng nhập</a>';
  return `<header class="top"><div class="wrap">
    <a class="brand" href="#trang-chu"><span class="logo">${I.logo}</span><span>Campus Connect<small>Dự án thử nghiệm cộng đồng sinh viên HaUI</small></span></a>
    <nav class="dnav" aria-label="Chính">${NAV.map(n => `<a href="#${n[0]}"${cur(n[0])}>${n[1]}</a>`).join('')}</nav>
    <div class="user">${who}</div></div></header>
  <main class="wrap">${inner}
    <footer>
      <p><b>Campus Connect</b> là dự án thử nghiệm cộng đồng sinh viên HaUI, không phải kênh chính thức của nhà trường. Hồ sơ, phòng trọ và số liệu trong bản demo là dữ liệu mẫu.</p>
      <p><button class="btn ghost sm" data-act="reset">Đặt lại dữ liệu trên trình duyệt</button></p>
    </footer></main>
  <nav class="tabs" aria-label="Chính">${NAV.map(n => `<a href="#${n[0]}"${cur(n[0])}>${I[n[2]]}<span>${n[1]}</span></a>`).join('')}</nav>`;
}
