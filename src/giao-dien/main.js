// Khung phần mềm: menu, chuyển trang, nhận thao tác. Danh sách nền tảng lấy từ platforms/index.js.
import { $, esc, ic, logo, S, B, link, loadSession, openBiz, toast, dlg, closeDlg, baseActions, go, datDich } from './core.js';
import { khoiDong, tuSaoLuu } from '../loi/may.js';
import * as chung from './pages-chung.js';
import * as quanLy from './pages-quan-ly.js';
import { UI } from './nen-tang/index.js';

const V = { ...chung.pages, ...quanLy.pages, ...Object.assign({}, ...UI.map(u => u.views)) };
const group = k => Object.assign({}, chung[k], quanLy[k], ...UI.map(u => u[k]));
// Vào một thẻ từ menu thì luôn xem Tất cả. Nút trong trang dùng go() trực tiếp nên giữ doanh nghiệp đang chọn.
const vaoThe = async v => { chung.quenLoc(); if (B && !B.all) await openBiz(''); go(v); };
/** Làm một việc cho đúng một doanh nghiệp, màn hình vẫn ở Tất cả. v là "tên việc|mã doanh nghiệp". */
const lam1 = async (v, b) => { const [viec, id] = v.split('|'); const d = B.all ? B.ds.find(d => d.id === id) : B; closeDlg(); datDich(d); await A[viec](undefined, b, d); };
const canMot = new Set(['editbiz', ...UI.flatMap(u => u.canMot || [])]);
const hoiDN = viec => dlg(`<h2>Bạn làm việc này cho doanh nghiệp nào?</h2><div class="list">${B.ds.map(d => `<div class="line"><h3>${esc(d.name)}</h3><button data-a="lam1" data-v="${viec}|${d.id}">Chọn</button></div>`).join('')}</div><button data-a="close">Hủy</button>`);
const bam = (viec, v, b) => {
  if (canMot.has(viec) && !v && !b.closest('#dlg')) { if (B?.all) return hoiDN(viec); datDich(null); } // nút nằm trong hộp thoại thì làm tiếp cho doanh nghiệp của hộp đó
  return A[viec](v, b);
};
const A = { ...baseActions, go: vaoThe, lam1, more, ...group('actions') }, C = { co: async v => { await openBiz(v); }, ...group('changes') }, I = group('inputs'), F = group('files'), FORM = group('forms');

const main = [['tong-quan', 'Tổng quan', 'home'], ['noi-dung', 'Nội dung', 'pen'], ['tuong-tac', 'Đánh giá', 'star']], nhatKy = ['nhat-ky', 'Nhật ký', 'log'];
const admin = () => [['doanh-nghiep', 'Doanh nghiệp', 'shop'], ['ket-noi', 'Nền tảng & kết nối', 'plug'], ['sao-luu', 'Sao lưu', 'save'], ['cai-dat', 'Cài đặt', 'set']];
const page = () => { const p = location.hash.slice(1).split('?')[0]; return Object.hasOwn(V, p) ? p : 'tong-quan'; };
const btn = ([k, t, i]) => { const cur = page() === 'soan' ? 'noi-dung' : page(), n = k === 'tuong-tac' ? chung.waitCount() : 0; return `<button data-a="go" data-v="${k}"${k === cur ? ' aria-current="page"' : ''}>${ic(i)}${t}${n ? `<b aria-label="${n} chưa trả lời">${n}</b>` : ''}</button>`; };
const plat = u => `<h4>${esc(u.name)}</h4>` + u.pages.map(p => btn([p.id, p.title, p.icon])).join('');

function more(what) { dlg(`<nav id="more">${what === 'nt' ? UI.map(plat).join('') : [nhatKy, ...admin()].map(btn).join('')}</nav><button data-a="close">Đóng</button>`); }
function menu() {
  const p = page(), inP = UI.some(u => u.pages.some(x => x.id === p)), inA = [nhatKy, ...admin()].some(x => x[0] === p);
  $('#side').innerHTML = `<div class="brand">${logo}<span>${esc(S.workspace.app_name)}</span></div><nav aria-label="Menu chính">${[...main, nhatKy].map(btn).join('')}${UI.map(plat).join('')}</nav><div class="gap"></div><nav aria-label="Quản lý">${admin().map(btn).join('')}</nav>`;
  $('#tabs').innerHTML = main.map(btn).join('') + `<button data-a="more" data-v="nt"${inP ? ' aria-current="page"' : ''}>${ic('pin')}Nền tảng</button><button data-a="more" data-v="ql"${inA ? ' aria-current="page"' : ''}>${ic('more')}Thêm</button>`;
}
function render() {
  const f = document.activeElement?.id, x = $('.chips')?.scrollLeft || 0; menu();
  const p = page(); $('#main').innerHTML = V[p]() + (B?.sample && !['cai-dat', 'sao-luu', 'ket-noi'].includes(p) ? '<p class="demo">Đang xem doanh nghiệp mẫu. Tên, khách và số liệu đều hư cấu.</p>' : '');
  if ($('.chips')) $('.chips').scrollLeft = x; chung.preview(); for (const u of UI) u.after?.();
  if (f && !$('#dlg').open) document.getElementById(f)?.focus({ preventScroll: true });
}
if (window.top === window) document.documentElement.classList.add('rieng'); // mở riêng thì có lề, nằm trong thẻ Google Maps thì sát khung
link({ render });

const run = async f => { try { await f(); } catch (e) { console.error(e); toast(e.message); } };
addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) run(() => bam(b.dataset.a, b.dataset.v, b)); else if (e.target === $('#dlg')) closeDlg(); });
addEventListener('change', e => run(async () => {
  const t = e.target, d = t.dataset;
  if (d.c) { await C[d.c](t.value); render(); } else if (d.f) { if (t.files[0]) { const f = t.multiple ? [...t.files] : t.files[0]; t.value = ''; await F[d.f](f); render(); } } else chung.onField(t);
}));
addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.i) I[d.i](t.value); else if (d.d || t.id === 'paste') chung.onField(t); });
addEventListener('submit', e => { e.preventDefault(); const f = e.target; run(() => FORM[f.dataset.form](id => $('#' + id).value.trim(), e.submitter, f)); });
addEventListener('hashchange', () => { if (page() === 'nhat-ky') chung.quenNhatKy(); if (page() === 'tong-quan') chung.resetOverview(); render(); scrollTo(0, 0); });
document.fonts?.ready.then(() => { for (const u of UI) u.after?.(); });

// Phần mềm hay được để mở cả ngày, nên thỉnh thoảng xem trang đã có bản mới chưa và mời tải lại.
const BAN = import.meta.url.split('v=')[1]; let xemBan = Date.now();
async function coBanMoi() {
  if (!BAN || $('#moi') || Date.now() - xemBan < 6e5) return; xemBan = Date.now();
  const v = /app\.js\?v=(\w+)/.exec(await (await fetch('./index.html?' + xemBan, { cache: 'no-store' })).text())?.[1];
  if (v && v !== BAN) document.body.insertAdjacentHTML('beforeend', '<div id="moi" role="status"><span>Phần mềm có bản mới.</span><button data-a="taiban">Tải lại</button></div>');
}
A.taiban = () => location.reload();
for (const e of ['visibilitychange', 'hashchange']) addEventListener(e, () => { if (!document.hidden) coBanMoi().catch(() => {}); });

// Trang web không chạy nền được, nên mỗi khi phần mềm đang mở và phiên Google còn hạn thì xem đã tới lúc sao lưu chưa.
const saoLuuNeuCan = () => tuSaoLuu().then(x => { if (x) { chung.resetOverview(); quanLy.quenSaoLuu(); } }).catch(console.error);
try { const gop = await khoiDong(); await loadSession(); try { await openBiz(); } catch (e) { toast(e.message); } render(); if (gop) toast(`Đã gộp ${gop} hồ sơ bị trùng. Bài viết và dữ liệu vẫn còn đủ.`); saoLuuNeuCan(); setInterval(saoLuuNeuCan, 6e4); }
catch (e) { console.error(e); $('#main').innerHTML = `<p class="load">${esc(e.message)}</p>`; }
