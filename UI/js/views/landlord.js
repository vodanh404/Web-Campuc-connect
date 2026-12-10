/* Landlord portal: listing form (status "pending review"), partner package table, my listings. */
function vLand() {
  const pk = META.package;
  return `<section class="view"><div class="stack"><h2>Cổng chủ trọ và đơn vị cho thuê</h2>
    <p class="muted">Đăng tin phòng cần người ở ghép để tiếp cận sinh viên HaUI. Mọi tin được kiểm duyệt trước khi hiển thị.</p></div>
  <div class="grid2" style="align-items:start">
    <form class="card fm" id="landf"><h3>Đăng tin phòng trống</h3>
      <label>Tên chủ trọ / đơn vị<input name="host" required minlength="2" maxlength="60"></label>
      <label>Liên hệ (Zalo / SĐT)<input name="contact" required minlength="6" maxlength="30" inputmode="tel"><span class="hint">Chỉ hiện cho sinh viên sau khi hai bên đồng ý kết nối.</span></label>
      <div class="fields c2">
        <label>Khu vực<select name="area">${META.areas.map(a => `<option>${a}</option>`).join('')}</select></label>
        <label>Giá/người/tháng (triệu)<input name="price" type="number" min="0.5" max="10" step="0.1" required value="1.5"></label>
        <label>Diện tích (m²)<input name="m2" type="number" min="8" max="80" value="20"></label>
        <label>Số chỗ trống<input name="slots" type="number" min="1" max="6" value="1"></label></div>
      <div><p class="sm"><b>Tiện ích</b></p><div class="chips" style="margin-top:6px">${META.amenities.map(a => `<label class="chip" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" name="amenities" value="${a}" style="width:auto;min-height:0">${a}</label>`).join('')}</div></div>
      <label>Mô tả<textarea name="description" rows="3" minlength="10" maxlength="400" required></textarea></label>
      <div class="sw"><input type="checkbox" name="ok" id="ok" required><label for="ok">Tôi cam kết thông tin chính xác và sẵn sàng để nhóm dự án xác minh trước khi hiển thị.</label></div>
      <div class="notice bad" id="landerr" hidden></div>
      <button class="btn" type="submit">Gửi tin để kiểm duyệt</button></form>
    <div class="stack">
      <div class="card stack"><h3>${esc(pk.name)} đối tác</h3>
        <div class="price">${money(pk.price)} VNĐ<span class="muted sm" style="font-weight:500"> / ${esc(pk.unit)}</span></div>
        <div class="notice info">${I.info}<span>${esc(pk.note)}</span></div>
        <div class="tw"><table><thead><tr><th>Hạng mục</th><th>Cơ chế</th></tr></thead><tbody>${pk.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card stack"><h3>Tin của bạn</h3><div id="mine" class="stack"></div></div></div>
  </div></section>`;
}

const mineItem = r => `<div class="proj"><div class="row" style="justify-content:space-between"><b>${esc(r.area)} · ${r.slots} chỗ trống</b><span class="pill warn">Chờ kiểm duyệt</span></div>
  <p class="sm muted">${r.price} triệu/người · ${r.m2} m² · ${esc(r.host)}</p><p class="sm">${esc(r.description)}</p></div>`;

async function loadMine() {
  const box = $('#mine');
  if (!box) return;
  const empty = msg => `<div class="empty">${msg}</div>`;
  if (!S.token) { box.innerHTML = empty('Đăng nhập để đăng tin và xem trạng thái kiểm duyệt.'); return; }
  try {
    const { items } = await api('/api/listings');
    if ($('#mine')) $('#mine').innerHTML = items.length ? items.map(mineItem).join('') : empty('Chưa có tin nào. Tin gửi đi sẽ hiện ở đây với trạng thái chờ kiểm duyệt.');
  } catch (e) { if ($('#mine')) $('#mine').innerHTML = empty(esc(e.message)); }
}
