/* Home: hero, two core features, how it works, data promise. */
const vHome = () => `<section class="view">
  <div class="hero stack"><span class="pill">Dự án thử nghiệm cộng đồng sinh viên HaUI</span>
    <h1>Có CV đầu tiên. Tìm được bạn ở ghép phù hợp.</h1>
    <p>Hai việc sinh viên năm nào cũng gặp: viết CV khi chưa có kinh nghiệm, và tìm người ở ghép quanh khu Nhổn, Minh Khai mà không sợ lộ thông tin cá nhân.</p>
    <div class="row"><a class="btn light" href="#cv">Tạo CV ngay</a><a class="btn outl" href="#o-ghep">Tìm bạn ở ghép</a></div>
    <div class="stat"><b>85%</b><span>sinh viên HaUI trong khảo sát của nhóm dự án sẵn sàng trải nghiệm nền tảng</span></div></div>
  <div class="grid2">
    <article class="card feat"><div class="ic">${I.cv}</div><h3>Trình tạo CV chuẩn sinh viên</h3>
      <p class="muted">Điền từng bước, có gợi ý khoa ngành tại HaUI, xem trước trực tiếp và chọn một trong 3 mẫu tối giản.</p>
      <ul><li>Hướng dẫn riêng cho bạn chưa có kinh nghiệm</li><li>Chia sẻ CV với nhà tuyển dụng đối tác: mặc định tắt</li></ul>
      <a class="btn" href="#cv">Bắt đầu tạo CV</a></article>
    <article class="card feat"><div class="ic">${I.users}</div><h3>Kết nối bạn ở ghép thông minh</h3>
      <p class="muted">Lập hồ sơ nhu cầu theo khu vực, ngân sách, giờ giấc, thói quen. Hệ thống tính % tương thích cho từng hồ sơ.</p>
      <ul><li>SĐT và địa chỉ cụ thể ẩn cho đến khi hai bên đồng ý</li><li>Nút báo cáo tin giả và lừa đảo trên mọi hồ sơ</li></ul>
      <a class="btn" href="#o-ghep">Tìm bạn ở ghép</a></article>
  </div>
  <div class="grid2">
    <div class="card stack"><h3>Cách hoạt động</h3><ol class="steps">
      <li><span>Tạo tài khoản sinh viên, có thể thêm mã sinh viên và khoa.</span></li>
      <li><span>Dựng CV hoặc lập hồ sơ nhu cầu ở ghép trong vài phút.</span></li>
      <li><span>Gửi yêu cầu kết nối. Thông tin liên hệ chỉ hiện khi cả hai đồng ý.</span></li></ol></div>
    <div class="card stack"><h3>Cam kết dữ liệu</h3>
      <ul class="muted" style="margin:0;padding-left:18px;display:grid;gap:6px">
        <li>Quyền chia sẻ CV do bạn quyết định, mặc định là tắt.</li>
        <li>Tin phòng của chủ trọ được kiểm duyệt trước khi hiển thị.</li>
        <li>Thông tin liên hệ được máy chủ giữ lại cho đến khi hai bên đồng ý.</li></ul>
      <div class="notice warn">${I.warn}<span>Sinh viên vui lòng tự kiểm tra phòng và xác minh đối tác trực tiếp trước khi đặt cọc.</span></div></div>
  </div>
  ${S.user ? '' : `<div class="card row" style="justify-content:space-between"><div><h3>Tham gia bản thử nghiệm</h3><p class="muted sm">Đăng ký bằng email, mã sinh viên không bắt buộc.</p></div><a class="btn" href="#dang-nhap">Đăng ký / Đăng nhập</a></div>`}
</section>`;
