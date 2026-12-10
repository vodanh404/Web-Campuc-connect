/* Client state kept in localStorage (session token, CV draft, searcher profile, UI choices). */
const KEY = 'campus-connect-ui-v2';

const CV0 = {
  name: 'Nguyễn Minh Anh', title: 'Sinh viên năm 3 · Công nghệ thông tin', email: 'minhanh.demo@example.com',
  phone: '0900 000 000', city: 'Bắc Từ Liêm, Hà Nội', link: 'github.com/minhanh-demo',
  summary: 'Sinh viên CNTT định hướng kỹ sư phần mềm, quen làm việc nhóm qua đồ án môn học và hoạt động CLB. Mong muốn thực tập để học quy trình làm việc thực tế.',
  school: 'Đại học Công nghiệp Hà Nội', fac: 'Khoa Công nghệ thông tin', major: 'Kỹ thuật phần mềm', co: 'K18',
  start: '2022', end: '2026', gpa: '3.2/4.0',
  skills: ['Python', 'Git', 'SQL', 'Làm việc nhóm', 'Giao tiếp'],
  projects: [
    { name: 'Ứng dụng quản lý ký túc xá (đồ án môn học)', role: 'Nhóm trưởng · 4 thành viên', time: '2025', desc: 'Thiết kế cơ sở dữ liệu và viết API đăng ký phòng; phân chia công việc theo tuần và họp nhóm định kỳ.' },
    { name: 'CLB Lập trình', role: 'Thành viên ban chuyên môn', time: '2023 - nay', desc: 'Hướng dẫn tân sinh viên các buổi làm quen Python và Git, tổ chức 2 buổi chia sẻ.' },
  ],
};

const ME0 = {
  gender: 'Nữ', faculty: 'Khoa Công nghệ thông tin', cohort: 'K18', areas: ['Nhổn'], min: 1.5, max: 2.5,
  sched: 'early', habits: ['clean'], no_smoke: true, no_pet: false, same_gender: true, bio: '',
};

let S;
try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
S = Object.assign({
  token: null, user: null, cv: structuredClone(CV0), sample: true, tpl: 't1', share: false, step: 0,
  me: structuredClone(ME0), pane: 'form', tab: 'ban', f: { area: '', max: '', sched: '', min: 0 }, authMode: 'reg',
}, S || {});

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };

/* Set a nested value by dotted path, e.g. setPath(S, 'cv.projects.0.name', 'x'). */
function setPath(o, p, v) {
  const k = p.split('.');
  let c = o;
  while (k.length > 1) c = c[k.shift()];
  c[k[0]] = v;
}
