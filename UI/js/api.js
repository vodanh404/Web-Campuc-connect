/* Thin fetch wrapper for the backend. Throws Error with a user-facing Vietnamese message. */
let META = null; // static lists (areas, faculties, ...) loaded from /api/meta at boot

async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw new Error('Không kết nối được máy chủ. Hãy chạy backend (xem README).');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && S.token) logout(); // session expired
  if (!res.ok) throw Object.assign(new Error(data.error || 'Lỗi máy chủ'), { status: res.status });
  return data;
}

/* CV sync: pull the saved CV after login, push (debounced) after every edit. */
async function pullCv() {
  const { cv } = await api('/api/cv');
  if (!cv) return;
  Object.assign(S, { cv: cv.data, share: cv.share, tpl: cv.tpl, sample: false });
  save();
}
const pushCv = debounce(() => {
  if (S.token) api('/api/cv', { method: 'PUT', body: { data: S.cv, share: S.share, tpl: S.tpl } }).catch(() => { });
}, 800);
