// Công cụ chung của giao diện: trạng thái, hộp thoại, định dạng. Không chứa gì riêng của một nền tảng.
import { goi, anh } from '../loi/may.js';
import { datCachHoi } from '../loi/google.js';
import { anhCua } from '../loi/chung.js';
export { anhCua };

export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const nf = (n, d = 0) => Number(n || 0).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
export const pad = n => String(n).padStart(2, '0');
export const day = d => { d = new Date(d); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
export const hour = d => { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const at = d => `${day(d)}, ${hour(d)}`;
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const money = n => nf(n) + ' đ';
export const stars = n => n ? `<span class="st" role="img" aria-label="${n} sao">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>` : '';
export const opts = (a, v) => a.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
export const field = (id, l, v, x = '') => `<label>${l}<input id="${id}" value="${esc(v)}" ${x}></label>`;
export const empty = t => `<p class="rep">${t}</p>`;
const P = { home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', star: 'm12 4 2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z', pen: 'M5 19h3L19 8l-3-3L5 16zM14 7l3 3', score: 'M4 19V5M4 19h16M8 15l4-5 3 3 5-7', bars: 'M5 19v-7M10 19V6M15 19v-9M20 19V9', vs: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2-5 5-5s5 2 5 5M16 11a2.5 2.5 0 1 0 0-5M16 14c3 0 5 2 5 5', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2', shop: 'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6', plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', save: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.500 4.500 0 0 1 0 9M12 21v-8M9 16l3-3 3 3', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6', pin: 'M12 21c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', log: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', more: 'M4.500 12h1M11.500 12h1M18.500 12h1' };
export const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export const logo = '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#cf3518"/><path d="M20 33c6-7 9-11 9-16a9 9 0 0 0-18 0c0 5 3 9 9 16z" fill="#fff"/><path d="m15.500 17 3.400 3.400 6-6.400" fill="none" stroke="#4d1239" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Gọi bộ máy của phần mềm (chạy trong trang này, không có máy chủ). */
export const api = goi;

/** S: phiên và danh sách. B: dữ liệu của doanh nghiệp đang mở. */
export const S = { businesses: [], platforms: [], workspace: {} };
export let B = null;
export async function loadSession() { const s = await api('session'); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, s); document.title = s.workspace.app_name; }
/** Các doanh nghiệp nằm trong lựa chọn Tất cả. Có doanh nghiệp thật thì không trộn dữ liệu mẫu vào. */
const nhom = () => { const that = S.businesses.filter(b => !b.is_sample); return that.length ? that : S.businesses; };
export async function docDN(id) {
  const d = await api(`businesses/${id}/data`);
  for (const k of ['channels', 'contents', 'interactions', 'competitors']) for (const x of d[k]) x.biz = id; // để còn biết của ai khi gộp
  for (const i of d.interactions) i.date = new Date(i.created_at);
  return { ...d, id, name: d.business.name, info: { cat: '', cats2: [], addr: '', phone: '', web: '', hours: '', desc: '', topics: [], ...d.business.info }, sample: d.business.is_sample };
}
/** Gộp nhiều doanh nghiệp thành một B có all = true. B.ds giữ từng doanh nghiệp. */
function gopDN(ds) {
  const chung = k => ds.flatMap(d => d[k]), moi = (a, b) => b.created_at.localeCompare(a.created_at);
  return { all: true, id: '', ds, name: 'Tất cả doanh nghiệp', sample: ds.every(d => d.sample), info: { cat: '', cats2: [], addr: '', phone: '', web: '', hours: '', desc: '', topics: [...new Set(ds.flatMap(d => d.info.topics))].slice(0, 12) }, channels: chung('channels'), contents: chung('contents').sort(moi), interactions: chung('interactions').sort(moi), metrics: chung('metrics'), scores: chung('scores'), competitors: chung('competitors') };
}
/** Mở một doanh nghiệp. Không có id, hoặc id không còn, thì mở Tất cả. */
export async function openBiz(id) {
  if (!S.businesses.length) { B = null; return; }
  const N = nhom(), mot = S.businesses.find(b => b.id === id) || (N.length === 1 ? N[0] : null), ds = await Promise.all((mot ? [mot] : N).map(b => docDN(b.id))), hinh = {};
  await Promise.all([...new Set(ds.flatMap(d => d.contents).flatMap(anhCua))].map(async m => { const b = B?.hinh[m] || await anh(m).then(b => b && URL.createObjectURL(b)); if (b) hinh[m] = b; }));
  for (const [m, u] of Object.entries(B?.hinh || {})) if (!hinh[m]) URL.revokeObjectURL(u);
  B = { ...(mot ? ds[0] : gopDN(ds)), hinh };
}
let dich = null;
/** Doanh nghiệp mà hộp thoại đang mở làm việc cho. Nhờ vậy đang xem Tất cả vẫn làm được cho một doanh nghiệp mà không phải chuyển màn hình. */
export const dn = () => dich || B, datDich = d => { dich = d; };
/** Doanh nghiệp của một mục (đánh giá, bài, kênh) đang hiện. */
export const cuaAi = x => B.all ? B.ds.find(d => d.id === x.biz) : B;
export const platform = id => S.platforms.find(p => p.id === id);

let toastT, undo;
export function toast(t, un) { undo = un; $('#toast').innerHTML = `<span>${esc(t)}</span>${un ? '<button data-a="undo">Hoàn tác</button>' : ''}`; $('#toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').hidden = true, Math.max(4000, t.length * 70)); }
export const dlg = h => { $('#dlg').innerHTML = `<div>${h}</div>`; if (!$('#dlg').open) $('#dlg').showModal(); };
export const closeDlg = () => { if ($('#dlg').open) $('#dlg').close(); };
let answer;
/** Hỏi lại trước khi làm việc không lấy lại được hoặc hiện công khai. */
export const ask = (title, text, yes) => new Promise(r => { answer = r; dlg(`<h2>${esc(title)}</h2><p style="white-space:pre-line">${esc(text)}</p><div class="row foot"><button class="go" data-a="yes">${esc(yes)}</button><button data-a="close">Hủy</button></div>`); });
$('#dlg').addEventListener('close', () => { answer?.(false); answer = null; });
/** Hộp mời nối lại Google. Dùng hộp riêng để không làm mất hộp đang mở (sửa thông tin, trả lời hàng loạt...). */
datCachHoi((email, noi) => new Promise((ok, no) => {
  const h = $('#noi'), xong = f => { h.onclose = null; h.close(); f(); };
  h.innerHTML = `<div><h2>Nối lại Google</h2><p>Phiên đăng nhập của ${esc(email)} đã hết. Bạn nối lại, việc đang làm sẽ chạy tiếp.</p><p class="m" role="alert"></p><div class="row foot"><button class="go">Nối lại</button><button>Hủy</button></div></div>`;
  const [a, b] = h.querySelectorAll('button'), huy = () => no(new Error('Bạn chưa kết nối lại Google nên việc này chưa làm.'));
  a.onclick = async () => { a.disabled = true; try { await noi(); xong(ok); } catch (e) { h.querySelector('[role=alert]').textContent = e.message; a.disabled = false; } };
  b.onclick = () => xong(huy); h.onclose = huy; h.showModal();
}));
export const baseActions = { yes() { const a = answer; answer = null; closeDlg(); a?.(true); }, close: closeDlg, none() { }, undo() { $('#toast').hidden = true; undo?.(); } };
export const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Đã sao chép.'); } catch { toast('Trình duyệt chặn sao chép, bạn chọn chữ và chép tay nhé.'); } };
/** Khóa nút trong lúc chờ và báo lỗi bằng câu dễ hiểu. */
export async function busy(btn, label, fn) {
  const t = btn?.innerHTML; if (btn) { btn.disabled = true; btn.textContent = label; }
  try { return await fn(); } catch (e) { console.error(e); toast(e.message); } finally { if (btn?.isConnected) { btn.disabled = false; btn.innerHTML = t; } }
}
export async function save(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
export const shrink = (f, max) => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); }; i.onerror = () => no(new Error('Không đọc được ảnh này, bạn thử ảnh JPG hoặc PNG.')); i.src = u; });

const L = {}; export const link = o => Object.assign(L, o); // main.js gắn hàm vẽ và chuyển trang vào đây
export const render = () => L.render(), go = p => { closeDlg(); if (location.hash === '#' + p) render(); else location.hash = p; };
export const refresh = async (id = B?.id) => { await loadSession(); await openBiz(id); render(); };
export const head = title => `<div class="mb">${logo}<strong>${esc(S.workspace.app_name)}</strong></div><div class="top"><span class="m">${title}</span>${S.businesses.length ? `<select id="co" data-c="co" aria-label="Chọn doanh nghiệp">${opts([...(nhom().length > 1 ? [['', `Tất cả (${nhom().length})`]] : []), ...S.businesses.map(b => [b.id, b.name])], B?.id)}</select>` : ''}</div>`;
export const hero = (title, body) => `<section class="hero"><div class="wrap">${head(title)}${body}</div></section>`;
export const sec = (body, alt, two) => `<section class="sec${alt ? ' alt' : ''}"><div class="wrap${two ? ' two' : ''}">${body}</div></section>`;
