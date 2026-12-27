// Nơi cất dữ liệu: IndexedDB trong trình duyệt của người dùng. Không có máy chủ nào giữ dữ liệu này.
// Khóa: 'chung' = cài đặt và danh sách tài khoản; 'dn:<id>' = một doanh nghiệp kèm mọi thứ của nó; 'anh:<id>' = ảnh kèm bài.
import { Fail } from './chung.js';

let mo;
const db = () => mo ??= new Promise((ok, no) => {
  const r = indexedDB.open('ghim-viet', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('k');
  r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
  r.onerror = () => { mo = null; no(new Fail('Trình duyệt không cho lưu dữ liệu. Bạn tắt chế độ ẩn danh rồi mở lại nhé.')); };
});
/** Chạy fn trong một lượt đọc ghi trọn vẹn: hoặc lưu hết, hoặc không lưu gì. fn chỉ được chờ các lệnh của kho. */
async function luot(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('k', mode), s = t.objectStore('k'); let out, loi;
    const x = r => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
    t.oncomplete = () => ok(out);
    t.onabort = () => no(loi || (t.error?.name === 'QuotaExceededError' ? new Fail('Máy đã hết chỗ lưu cho phần mềm.') : t.error));
    fn({ get: k => x(s.get(k)), put: (k, v) => x(s.put(v, k)), del: k => x(s.delete(k)), keys: p => x(s.getAllKeys(IDBKeyRange.bound(p, p + '\uffff'))), all: p => x(s.getAll(IDBKeyRange.bound(p, p + '\uffff'))) })
      .then(v => { out = v; }, e => { loi = e; try { t.abort(); } catch { no(e); } });
  });
}
const GOC = () => ({ app_name: window.CAU_HINH?.ten || 'Ghim Việt', signature: '', connections: [], backup: null });
export const doc = k => luot('readonly', s => s.get(k));
export const tatCa = p => luot('readonly', s => s.all(p));
export const chung = async () => (await doc('chung')) || GOC();
export const ghi = (k, v) => luot('readwrite', s => s.put(k, v));
export const xoa = k => luot('readwrite', s => s.del(k));
export const suaChung = fn => luot('readwrite', async s => { const d = (await s.get('chung')) || GOC(), r = fn(d); await s.put('chung', d); return r; });
/** Sửa một doanh nghiệp. fn sửa thẳng vào d và chạy xong ngay, không chờ mạng. */
export const suaDN = (id, fn) => luot('readwrite', async s => { const d = await s.get('dn:' + id); if (!d) throw new Fail('Không tìm thấy doanh nghiệp này.'); const r = fn(d); await s.put('dn:' + id, d); return r; });
/** Sửa nhiều doanh nghiệp trong một lượt. fn(chung, ds) trả về { ghi, xoa }. */
export const suaNhieu = fn => luot('readwrite', async s => { const r = fn((await s.get('chung')) || GOC(), await s.all('dn:')); for (const d of r.ghi) await s.put('dn:' + d.id, d); for (const id of r.xoa) await s.del('dn:' + id); return r; });
export const thayHet = (c, ds) => luot('readwrite', async s => { for (const k of await s.keys('dn:')) await s.del(k); for (const d of ds) await s.put('dn:' + d.id, d); await s.put('chung', c); });
export const donAnh = giu => luot('readwrite', async s => { for (const k of await s.keys('anh:')) if (!giu.has(k.slice(4))) await s.del(k); });
