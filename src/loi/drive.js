// Google Drive của người dùng: cất bản sao lưu và để ảnh cho Google Maps tải về.
// Quyền drive.file chỉ cho phần mềm thấy các tệp do chính nó tạo.
import { Fail } from './chung.js';

const API = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', q = encodeURIComponent;
async function call(token, url, opt = {}) {
  let r; try { r = await fetch(url, { ...opt, headers: { authorization: 'Bearer ' + token, ...opt.headers }, signal: AbortSignal.timeout(90000) }); } catch { throw new Fail('Không kết nối được tới Google Drive.'); }
  if (r.ok) return r;
  const m = (await r.json().catch(() => ({}))).error?.message || 'mã lỗi ' + r.status;
  throw new Fail(r.status === 401 ? 'Phiên Google đã hết, bạn kết nối lại nhé.' : /storage ?quota/i.test(m) ? 'Google Drive đã đầy.' : 'Google Drive báo lỗi: ' + m, { hetPhien: r.status === 401 });
}
const gui = (o) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) });
/** Tìm thư mục của phần mềm theo dấu riêng, nên máy nào cũng thấy cùng một thư mục, kể cả khi đã đổi tên. */
export async function thuMuc(token, viec, ten) {
  const f = (await (await call(token, `${API}?q=${q(`appProperties has { key='ghimviet' and value='${viec}' } and trashed=false`)}&orderBy=createdTime&pageSize=1&fields=files(id)`)).json()).files?.[0];
  return f?.id || (await (await call(token, API + '?fields=id', gui({ name: ten, mimeType: 'application/vnd.google-apps.folder', appProperties: { ghimviet: viec } }))).json()).id;
}
export async function taiLen(token, folder, name, blob) {
  const b = 'ranh-gioi-' + crypto.randomUUID();
  const body = new Blob([`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: [folder] })}\r\n--${b}\r\ncontent-type: ${blob.type}\r\n\r\n`, blob, `\r\n--${b}--`]);
  return (await (await call(token, UP, { method: 'POST', headers: { 'content-type': 'multipart/related; boundary=' + b }, body })).json()).id;
}
export const cacTep = async (token, folder) => (await (await call(token, `${API}?q=${q(`'${folder}' in parents and trashed=false`)}&orderBy=${q('createdTime desc')}&pageSize=100&fields=${q('files(id,name,size,createdTime)')}`)).json()).files || [];
export const doc = async (token, id) => (await call(token, `${API}/${q(id)}?alt=media`)).text();
export const xoa = (token, id) => call(token, `${API}/${q(id)}`, { method: 'DELETE' });
/** Google Maps chỉ nhận ảnh qua link công khai, nên ảnh được đưa lên Drive và cho xem bằng link. Trả về các dạng link để thử lần lượt. */
export async function anhCongKhai(token, folder, name, blob) {
  const id = await taiLen(token, folder, name, blob);
  try { await call(token, `${API}/${q(id)}/permissions`, gui({ role: 'reader', type: 'anyone' })); } catch (e) { await xoa(token, id).catch(() => {}); throw e.hetPhien ? e : new Fail('Google Drive của tài khoản này không cho chia sẻ ảnh ra ngoài, nên bài có ảnh chưa đăng được. ' + e.message); }
  return [`https://lh3.googleusercontent.com/d/${id}=w1600`, `https://drive.google.com/uc?export=download&id=${id}`];
}
