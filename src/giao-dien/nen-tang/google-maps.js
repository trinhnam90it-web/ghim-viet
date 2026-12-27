// Màn hình riêng của Google Maps: Hiệu quả, Điểm SEO, Đối thủ, Mã QR.
import qrcode from '../qrcode.cjs';
import { $, $$, esc, nf, day, iso, opts, field, empty, hero, sec, api, B, toast, dlg, closeDlg, ask, copy, busy, save, shrink, go, render, openBiz, dn } from '../core.js';
import { needBiz, filterReviews, capNhat, resetOverview, quenNhatKy } from '../pages-chung.js';

const ID = 'google-maps';
// Khi xem Tất cả, các hàm bên dưới cộng số của mọi hồ sơ. trong(d, fn) tính fn cho riêng doanh nghiệp d.
let X = null; const Z = () => X || B, trong = (d, fn) => { const cu = X; X = d; try { return fn(); } finally { X = cu; } };
const chs = () => Z().channels.filter(c => c.platform === ID), ch = () => chs()[0], tung = () => B.ds.filter(d => d.channels.some(c => c.platform === ID)), cong = a => a.reduce((s, x) => s + x, 0);
const METRICS = [['directions', 'Tìm đường', 'lượt tìm đường'], ['calls', 'Cuộc gọi', 'cuộc gọi'], ['web', 'Nhấp vào web', 'lượt nhấp vào web'], ['bookings', 'Đặt hẹn', 'lượt đặt hẹn'], ['views', 'Lượt xem hồ sơ', 'lượt xem hồ sơ']];
const now = new Date(), F = { k: 0, y: now.getFullYear(), m: now.getMonth() };
let Q = { text: 'Quét mã để chia sẻ trải nghiệm của bạn', color: '#22101b', logo: null, fmt: 'pdf' };

const revs = () => { const K = new Set(chs().map(c => c.id)); return Z().interactions.filter(r => K.has(r.channel_id)); };
const ch1 = () => dn().channels.find(c => c.platform === ID), anhCo = () => cong(chs().map(c => c.data.photos || 0));
const avg = a => a.length ? a.reduce((s, r) => s + r.rating, 0) / a.length : 0;
const met = (y, m, k) => { const K = new Set(chs().map(c => c.id)), th = `${y}-${String(m + 1).padStart(2, '0')}`; return cong(Z().metrics.filter(x => x.metric === METRICS[k][0] && x.month === th && K.has(x.channel_id)).map(x => x.value)); };
const sum = (k, y = F.y, m = F.m) => m < 0 ? Array.from({ length: 12 }, (_, i) => met(y, i, k)).reduce((a, b) => a + b, 0) : met(y, m, k);
const last = (d = 30) => Date.now() - d * 864e5;
const recent = () => revs().filter(r => r.date > last());
/** Bài đã đăng trong 30 ngày: theo Google, cộng các bài phần mềm vừa đăng sau lần cập nhật gần nhất. */
const posts30 = () => cong(chs().map(c => { const own = Z().contents.filter(x => x.type === 'post').flatMap(x => x.publications).filter(p => p.channel_id === c.id && p.status === 'published' && (!c.connected || p.published_at > (c.synced_at || ''))).map(p => +new Date(p.published_at)); return [...(c.connected ? (c.data.posts || []).map(x => +new Date(x)) : []), ...own].filter(t => t > last()).length; }));

/** Các mục loại t đã đăng bằng phần mềm (hoặc đã bấm Đã đăng tay) sau thời điểm tu. */
const daDang = (t, tu = '') => Z().contents.filter(x => x.type === t && x.publications.some(p => p.status === 'published' && (p.published_at || '') > tu));
const SP_DU = 6, DV_DU = 5; // số sản phẩm, dịch vụ nên có trên mỗi hồ sơ
/** Google không cho đọc sản phẩm, nên lấy số người dùng khai rồi cộng các mục đăng sau lúc khai. */
const soSP = () => { const k = ch()?.data.sanPham; return (k?.n || 0) + daDang('product', k?.luc).length; };
/** Dịch vụ thì đọc được từ Google, cộng các mục vừa thêm sau lần cập nhật gần nhất. */
const soDV = () => { const c = ch(), co = c?.data.dichVu || [], ten = new Set(co.map(t => t.toLowerCase())); return co.length + daDang('service', c?.connected ? c.synced_at || '' : '').filter(x => !ten.has(x.title.trim().toLowerCase())).length; };

/* Điểm luôn tính từ dữ liệu hiện tại của hồ sơ */
function audit() {
  const c = Z().info, R = revs(), sp = soSP(), dv = soDV(), last30 = posts30(), photos = anhCo();
  const w = R.filter(r => !r.reply).length, rr = R.length ? 1 - w / R.length : 0, a = avg(R), n30 = recent().length, noi = ch()?.connected, sua = noi ? 'gbp' : 'editbiz';
  const T = (g, name, max, k, nowT, todo, act, act2) => ({ g, name, max, act2, got: Math.round(max * Math.min(1, Math.max(0, k))), now: nowT, todo, act });
  return [
    T('Thông tin', 'Tên và danh mục chính', 8, +!!(Z().name && c.cat), c.cat || 'Chưa có', 'Chọn danh mục chính', sua), T('Thông tin', 'Danh mục phụ', 6, +!!c.cats2.length, c.cats2.join(', ') || 'Chưa có', 'Thêm danh mục phụ', noi ? 'danhmuc' : 'editbiz'),
    T('Thông tin', 'Địa chỉ và số điện thoại', 8, (!!c.addr + !!c.phone) / 2, c.addr && c.phone ? 'Đủ' : 'Còn thiếu', 'Điền địa chỉ và số điện thoại', c.addr ? 'editbiz' : sua), T('Thông tin', 'Giờ mở cửa', 6, +!!c.hours, c.hours || 'Chưa có', 'Điền giờ mở cửa', sua),
    T('Thông tin', 'Giờ ngày lễ', 5, +!!c.holiday, c.holiday ? 'Đã đặt' : 'Chưa đặt', 'Đặt giờ mở cửa ngày lễ', noi ? 'giole' : 'editbiz'), T('Thông tin', 'Mô tả từ 250 ký tự', 8, c.desc.length / 250, c.desc.length + ' ký tự', 'Viết mô tả đủ 250 ký tự', 'editbiz'),
    T('Thông tin', 'Website dùng HTTPS', 7, +c.web.startsWith('https://'), c.web || 'Chưa có', 'Thêm website dùng HTTPS', 'editbiz'),
    T('Nội dung', 'Có từ 50 ảnh', 8, photos / 50, photos + ' ảnh', 'Thêm ảnh cho đủ 50', noi ? 'themanh' : 'maps'), T('Nội dung', 'Hai bài đăng trong 30 ngày', 10, last30 / 2, last30 + ' bài', 'Đăng thêm bài mới', 'new'), T('Nội dung', `Từ ${DV_DU} dịch vụ`, 4, dv / DV_DU, `${dv}/${DV_DU} dịch vụ`, `Cần thêm ${DV_DU - dv} dịch vụ`, 'newdv'), T('Nội dung', `Từ ${SP_DU} sản phẩm`, 4, sp / SP_DU, `${sp}/${SP_DU} sản phẩm`, `Cần thêm ${SP_DU - sp} sản phẩm`, 'newitem', ['khaisp', 'Khai số đang có']),
    T('Đánh giá', 'Điểm trung bình từ 4,5', 8, a >= 4.5 ? 1 : a / 5 * .8, R.length ? nf(a, 1) : 'Chưa có đánh giá để tính', '', ''), T('Đánh giá', 'Năm đánh giá mới trong 30 ngày', 8, n30 / 5, n30 + ' đánh giá', '', ''),
    T('Đánh giá', 'Trả lời từ 95% đánh giá', 10, rr >= .95 && w < 4 ? 1 : rr * .7, R.length ? w ? `Còn ${w} chưa trả lời` : 'Đã trả lời hết' : 'Chưa có đánh giá để trả lời', w && 'Trả lời các đánh giá đang chờ', 'gmreviews')];
}
/** Việc tồn đọng, bạn làm được ngay. Có thêm đánh giá là do khách, nên chỉ tính vào điểm chứ không nhắc ở đây. */
const canLam = () => (Z().all ? tung().flatMap(d => trong(d, canLam).map(t => ({ ...t, d }))) : audit().filter(t => t.got < t.max && t.todo)).sort((a, b) => (b.max - b.got) - (a.max - a.got));
/** Điểm SEO. Xem Tất cả thì là điểm trung bình của các hồ sơ. */
const total = () => Z().all ? Math.round(cong(tung().map(d => trong(d, total))) / (tung().length || 1)) : audit().reduce((s, t) => s + t.got, 0);
const nut1 = (t, act, chu) => t.d ? `<button data-a="lam1" data-v="${act}|${t.d.id}">${chu}</button>` : `<button data-a="${act}">${chu}</button>`, nutLam = (t, chu) => (t.act2 ? nut1(t, ...t.act2) : '') + nut1(t, t.act, chu), cuaD = t => t.d ? esc(t.d.name) + '. ' : '';
/** Một dòng cho mỗi hồ sơ khi xem Tất cả. fn trả câu mô tả của riêng hồ sơ đó. */
const tungDong = fn => `<div class="list">${tung().map(d => `<div class="line"><div><h3>${esc(d.name)}</h3><p class="m">${trong(d, () => fn(d))}</p></div><button data-a="xemmap" data-v="${d.id}">Xem</button></div>`).join('')}</div>`;
const period = () => F.m < 0 ? `Năm ${F.y}` : `Tháng ${F.m + 1}/${F.y}`;

const V = {
  'maps-hieu-qua'() {
    const k = F.k, v = sum(k), py = F.m === 0 ? F.y - 1 : F.y, pm = F.m === 0 ? 11 : F.m - 1, cur = F.y === now.getFullYear() && (F.m < 0 || F.m === now.getMonth()), prev = cur ? 0 : F.m < 0 ? sum(k, F.y - 1) : met(py, pm, k), pc = prev ? Math.round((v / prev - 1) * 100) : null;
    const vals = Array.from({ length: 12 }, (_, i) => met(F.y, i, k)), mx = Math.max(...vals, 1), has = B.metrics.length, lastDay = B.metrics.map(m => m.last).sort().at(-1), R = revs().filter(r => r.date.getFullYear() === F.y && (F.m < 0 || r.date.getMonth() === F.m)), C = chs(), noi = C.some(c => c.connected), loi = [...new Set(C.map(c => c.sync_error).filter(Boolean))];
    const fig = (n, t, s, a) => `<button data-a="${a}"><span class="m">${t}</span><strong>${n}</strong><span class="m">${s}</span></button>`, T = canLam().slice(0, 4);
    return hero('Google Maps, Hiệu quả', `<h1>${has ? `${period()} có ${nf(v)} ${METRICS[k][2]}` : 'Hồ sơ chưa có số liệu'}</h1><p class="m">${!has ? (noi ? (C.some(c => c.synced_at) ? 'Google chưa có số liệu cho hồ sơ này.' : 'Bạn bấm Cập nhật để lấy số liệu từ Google.') : 'Số liệu xuất hiện sau khi kết nối tài khoản Google.') : (pc === null ? '' : `${pc === 0 ? 'Bằng' : pc > 0 ? `Tăng ${pc}% so với` : `Giảm ${-pc}% so với`} ${F.m < 0 ? 'năm' : 'tháng'} trước. `) + (cur && lastDay ? `Số liệu mới có tới ngày ${lastDay.split('-').reverse().join('/')}.` : '')}</p>
<div class="chips" role="group" aria-label="Chỉ số">${METRICS.map((m, i) => `<button data-a="metric" data-v="${i}" aria-pressed="${i === k}">${m[1]}</button>`).join('')}</div>
<div class="bars" role="group" aria-label="${METRICS[k][1]} theo tháng">${vals.map((x, i) => `<button data-a="month" data-v="${i}" aria-pressed="${i === F.m}" aria-label="Tháng ${i + 1}: ${nf(x)}">${x > 999 ? nf(x / 1000, 1) + 'k' : x}<i style="height:${x / mx * 78}%"></i>T${i + 1}</button>`).join('')}</div>
<div class="row"><select data-c="gmo" aria-label="Tháng" style="width:auto">${opts([[-1, 'Cả năm'], ...Array.from({ length: 12 }, (_, i) => [i, 'Tháng ' + (i + 1)])], F.m)}</select><select data-c="gyr" aria-label="Năm" style="width:auto">${opts([now.getFullYear(), now.getFullYear() - 1], F.y)}</select>${noi ? '<button data-a="gmsync">Cập nhật</button>' : ''}<button data-a="report">Báo cáo tháng</button></div>${loi.map(t => `<p>${esc(t)}</p>`).join('')}`)
      + sec(`<div class="figs">${fig(nf(R.length), 'Đánh giá mới', `Tổng ${nf(revs().length)}`, 'gmreviews')}${fig(nf(R.filter(r => r.rating === 5).length), 'Đánh giá 5 sao', `Tổng ${nf(revs().filter(r => r.rating === 5).length)}`, 'gmreviews')}${fig(nf(R.filter(r => r.rating <= 2).length), 'Đánh giá 1, 2 sao', `Tổng ${nf(revs().filter(r => r.rating <= 2).length)}`, 'gmlow')}${fig(nf(anhCo()), 'Ảnh', 'Trên hồ sơ', noi ? 'themanh' : 'maps')}${fig(posts30(), 'Bài đăng', 'Trong 30 ngày', 'contents')}${fig(total(), 'Điểm SEO', B.all ? 'Trung bình, trên 100' : 'Trên 100', 'score')}</div>`)
      + (B.all ? sec(`<h2>Theo từng map</h2>${tungDong(() => `${nf(sum(k))} ${METRICS[k][2]}, ${revs().length ? `★ ${nf(avg(revs()), 1)} (${nf(revs().length)} đánh giá)` : 'chưa có đánh giá'}, ${posts30()} bài trong 30 ngày, điểm SEO ${total()}`)}`) : '')
      + sec(`<h2>Nên làm trước</h2><div class="list">${T.map(t => `<div class="line"><div><h3>${t.todo}</h3><p class="m">${cuaD(t)}Thêm được ${t.max - t.got} điểm SEO</p></div><div class="row">${nutLam(t, 'Làm')}</div></div>`).join('') || empty('Hồ sơ này đã đủ các mục chính.')}</div>`, true);
  },
  'maps-diem-seo'() {
    if (B.all) {
      const t = total(), viec = canLam(), nhom = g => { const L = audit().filter(x => x.g === g); return `${g} ${cong(L.map(x => x.got))}/${cong(L.map(x => x.max))}`; };
      return hero('Google Maps, Điểm SEO', `<div class="two"><div class="row" style="align-items:flex-end"><div class="big">${t}</div><p style="padding-bottom:12px">điểm trung bình của ${tung().length} map</p></div><div style="display:grid;gap:14px;align-content:center"><p>${viec.length ? `Có ${viec.length} việc nên làm ở các map.` : 'Bạn đã làm hết các việc.'}</p><div class="meter"><i style="width:${t}%"></i></div><div class="row"><button class="go" data-a="rescore">Lưu điểm hôm nay</button><button data-a="editbiz">Bổ sung thông tin</button></div></div></div><p class="m">Đây là điểm nội bộ của phần mềm để biết hồ sơ còn thiếu gì, không phải điểm của Google.</p>`)
        + sec(`<h2>Điểm từng map</h2>${tungDong(() => `${total()}/100. ${['Thông tin', 'Nội dung', 'Đánh giá'].map(nhom).join(', ')}`)}`)
        + sec(`<h2>Việc nên làm trước</h2><div class="list">${viec.map(x => `<div class="line"><div><h3>${x.todo}</h3><p class="m">${cuaD(x)}Hiện tại: ${esc(x.now)}</p></div><div class="row"><span class="tag hot">+${x.max - x.got} điểm</span>${nutLam(x, 'Làm ngay')}</div></div>`).join('') || empty('Không còn việc nào.')}</div>`, true);
    }
    const A = audit(), t = total(), todo = canLam(), them = todo.reduce((s, x) => s + x.max - x.got, 0), h = B.scores.filter(s => s.channel_id === ch()?.id).slice(0, 6);
    return hero('Google Maps, Điểm SEO', `<div class="two"><div class="row" style="align-items:flex-end"><div class="big">${t}</div><p style="padding-bottom:12px">trên 100 điểm</p></div><div style="display:grid;gap:14px;align-content:center"><p>${todo.length ? `Làm xong ${todo.length} việc bên dưới sẽ thêm được ${them} điểm.${them < 100 - t ? ' Phần còn lại tính theo đánh giá của khách.' : ''}` : t === 100 ? 'Hồ sơ đã đạt đủ điểm.' : 'Bạn đã làm hết các việc. Phần còn lại tính theo đánh giá của khách.'}</p><div class="meter"><i style="width:${t}%"></i></div><p class="m">${h.length ? 'Các lần chấm: ' + h.map(x => `${x.total} (${day(x.day + 'T00:00')})`).join(', ') + '.' : 'Bấm Lưu điểm để theo dõi tiến bộ theo thời gian.'}</p><div class="row"><button class="go" data-a="rescore">Lưu điểm hôm nay</button><button data-a="editbiz">Bổ sung thông tin</button></div></div></div><p class="m">Đây là điểm nội bộ của phần mềm để biết hồ sơ còn thiếu gì, không phải điểm của Google.</p>`)
      + sec(`<h2>Việc cần làm</h2><div class="list">${todo.map(x => `<div class="line"><div><h3>${x.todo}</h3><p class="m">Hiện tại: ${esc(x.now)}</p></div><div class="row"><span class="tag hot">+${x.max - x.got} điểm</span>${nutLam(x, 'Làm ngay')}</div></div>`).join('') || empty('Không còn việc nào.')}</div>`)
      + sec(['Thông tin', 'Nội dung', 'Đánh giá'].map(g => { const L = A.filter(x => x.g === g); return `<div><div class="row sp"><h2>${g}</h2><strong>${L.reduce((s, x) => s + x.got, 0)}/${L.reduce((s, x) => s + x.max, 0)}</strong></div><div class="list">${L.map(x => `<div class="line" style="grid-template-columns:minmax(0,1fr) auto"><div>${x.name}<p class="m" style="overflow-wrap:anywhere">${esc(x.now)}</p></div><strong style="color:var(--${x.got < x.max ? 'hot' : 'ok'})">${x.got}/${x.max}</strong></div>`).join('')}</div></div>`; }).join(''), true, true);
  },
  'maps-doi-thu'() {
    if (B.all) {
      const ta = d => trong(d, () => ({ name: d.name, star: avg(revs()), n: revs().length, fresh: recent().length, photos: anhCo(), posts: posts30(), me: 1 })), doi = d => d.competitors.filter(c => c.platform === ID).map(c => ({ ...c.data, ai: d.name }));
      const all = tung().flatMap(d => [ta(d), ...doi(d)]).sort((a, b) => b.n - a.n), so = all.filter(x => !x.me).length, o = (l, v) => `<td data-l="${l}">${v}</td>`;
      return hero('Google Maps, Đối thủ', `<h1>${so ? `So ${tung().length} map của bạn với ${so} đối thủ` : 'Thêm đối thủ để bắt đầu so sánh'}</h1><p class="m">Mỗi map có nhóm đối thủ riêng ở gần nó. Bấm Xem để so kỹ từng map.</p><div class="dist">${all.map(x => `<div style="grid-template-columns:minmax(96px,220px) 1fr 52px"><span${x.me ? ' style="font-weight:700"' : ''}>${esc(x.name)}</span><i style="--w:${x.n / Math.max(all[0].n, 1) * 100}%"></i><span>${nf(x.n)}</span></div>`).join('')}</div><div class="row"><button class="go" data-a="addrival">Thêm đối thủ</button></div>`)
        + sec(`<h2>Vị trí từng map</h2>${tungDong(d => { const L = doi(d), n = revs().length; return L.length ? `Đứng thứ ${L.filter(x => x.n > n).length + 1} trên ${L.length + 1} theo số đánh giá` : 'Chưa nhập đối thủ nào'; })}`)
        + sec(`<h2>So sánh hồ sơ</h2><table class="stack"><thead><tr><th>Hồ sơ</th><th>Điểm</th><th>Đánh giá</th><th>Đánh giá mới 30 ngày</th><th>Ảnh</th><th>Bài đăng 30 ngày</th></tr></thead><tbody>${all.map(x => `<tr${x.me ? ' class="me"' : ''}><td>${esc(x.name)}${x.ai ? `<p class="m">Đối thủ của ${esc(x.ai)}</p>` : ''}</td>${o('Điểm', x.n ? nf(x.star, 1) : '–')}${o('Đánh giá', nf(x.n))}${o('Mới 30 ngày', nf(x.fresh))}${o('Ảnh', nf(x.photos))}${o('Bài đăng', nf(x.posts))}</tr>`).join('')}</tbody></table>`, true);
    }
    const R = revs(), L = B.competitors.filter(c => c.platform === ID).map(c => ({ id: c.id, ...c.data })), me = { name: B.name, star: avg(R), n: R.length, fresh: recent().length, photos: ch()?.data.photos || 0, posts: posts30(), me: 1 };
    const all = [me, ...L].sort((a, b) => b.n - a.n), pos = all.indexOf(me) + 1, next = all[pos - 2], gain = next ? me.fresh - next.fresh : 0, cell = (l, v) => `<td data-l="${l}">${v}</td>`;
    return hero('Google Maps, Đối thủ', `<h1>${!L.length ? 'Thêm đối thủ để bắt đầu so sánh' : pos === 1 ? 'Bạn đang có nhiều đánh giá nhất trong nhóm' : next.n === me.n ? `Bạn đang bằng ${esc(next.name)}` : `Còn ${nf(next.n - me.n)} đánh giá nữa là bằng ${esc(next.name)}`}</h1><p class="m">${next && next.n > me.n ? (gain > 0 ? `Nếu giữ tốc độ hiện nay, bạn đuổi kịp sau khoảng ${nf(Math.ceil((next.n - me.n) / gain))} tháng.` : `Họ có thêm ${next.fresh} đánh giá trong 30 ngày qua, bạn có ${me.fresh}. Cần xin đánh giá đều hơn để không bị bỏ xa.`) : ''}</p>
<div class="dist">${all.map(x => `<div style="grid-template-columns:minmax(96px,220px) 1fr 52px"><span${x.me ? ' style="font-weight:700"' : ''}>${esc(x.name)}</span><i style="--w:${x.n / Math.max(all[0].n, 1) * 100}%"></i><span>${nf(x.n)}</span></div>`).join('')}</div><div class="row"><button class="go" data-a="addrival">Thêm đối thủ</button><button data-a="qr">Xin thêm đánh giá</button></div>`)
      + sec(`<h2>So sánh hồ sơ</h2><table class="stack"><thead><tr><th>Hồ sơ</th><th>Điểm</th><th>Đánh giá mới 30 ngày</th><th>Ảnh</th><th>Bài đăng 30 ngày</th><th>Cách bạn</th><th><span class="sr">Xóa</span></th></tr></thead><tbody>${all.map(x => `<tr${x.me ? ' class="me"' : ''}><td>${esc(x.name)}</td>${cell('Điểm', x.n ? nf(x.star, 1) : '–')}${cell('Mới 30 ngày', nf(x.fresh))}${cell('Ảnh', nf(x.photos))}${cell('Bài đăng', nf(x.posts))}${cell('Cách bạn', x.me ? '–' : nf(x.km, 1) + ' km')}<td data-l="">${x.me ? '' : `<button class="txt" data-a="delrival" data-v="${x.id}" aria-label="Bỏ ${esc(x.name)}">Bỏ</button>`}</td></tr>`).join('')}</tbody></table><p class="m">Google không cho lấy số liệu của đối thủ, nên bạn xem trên Google Maps rồi nhập vào đây.</p>`);
  },
  'maps-ma-qr'() {
    if (B.all) return hero('Google Maps, Mã QR', '<h1>Chọn map để tạo mã QR</h1><p class="m">Mỗi map có link viết đánh giá riêng, nên mỗi map cần một mã QR riêng. Bấm Xem để tạo và tải mã.</p>') + sec(tungDong(() => ch().data.reviewLink ? 'Đã có link viết đánh giá' : 'Chưa có link viết đánh giá'));
    return hero('Google Maps, Mã QR', `<div class="two" style="align-items:center"><div style="display:grid;gap:14px"><h1>Khách quét mã là mở ngay ô viết đánh giá</h1><p class="m">Đặt ở quầy, trên hóa đơn hoặc danh thiếp.</p></div><div class="qr"><p id="qt">${esc(Q.text)}</p><canvas id="qc" width="540" height="540" role="img" aria-label="Mã QR"></canvas><strong>${esc(B.name)}</strong></div></div>`)
      + sec(`<div class="form"><label>Lời mời<input id="qtext" data-i="qtext" maxlength="70" value="${esc(Q.text)}"></label><label>Link viết đánh giá<input id="qlink" data-i="qlink" type="url" inputmode="url" placeholder="https://g.page/r/.../review" value="${esc(ch()?.data.reviewLink)}"></label><p class="m" id="qn" style="margin-top:-10px"></p><button data-a="savelink" style="justify-self:start">Lưu link</button></div>
<div class="form"><div><h3>Màu mã</h3><div class="sw" style="margin-top:8px">${[['#22101b', 'Đen'], ['#4d1239', 'Mận'], ['#a82a12', 'Đỏ gạch'], ['#0f4c81', 'Xanh dương'], ['#14573a', 'Xanh lá']].map(([h, n]) => `<button data-a="qcol" data-v="${h}" aria-label="${n}" aria-pressed="${h === Q.color}" style="background:${h}"></button>`).join('')}</div></div><label>Logo ở giữa<input id="qlogo" type="file" accept="image/*" data-f="qlogo"></label>${Q.logo ? '<button class="txt" data-a="nologo" style="justify-self:start">Bỏ logo</button>' : ''}<label>Dạng tệp<select data-c="qfmt">${opts([['pdf', 'Poster A4 (PDF)'], ['poster', 'Poster A4 (PNG)'], ['png', 'Chỉ mã QR (PNG)']], Q.fmt)}</select></label><div class="row"><button class="go" data-a="qsave">Tải mã QR</button><a class="btn" id="qopen" target="_blank" rel="noopener">Mở thử link</a></div></div>`, false, true);
  }
};
for (const k of Object.keys(V)) { const f = V[k]; V[k] = () => B ? f() : needBiz('Google Maps'); }

/* Mã QR và poster */
const typed = () => ($('#qlink')?.value ?? ch()?.data.reviewLink ?? '').trim(), good = t => /^https:\/\/\S+\.\S+/.test(t);
const link = () => good(typed()) ? typed() : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(B.name + ' ' + B.info.addr);
function drawQR(cv) {
  const q = qrcode(0, 'H'); q.addData(link()); q.make();
  const n = q.getModuleCount(), g = cv.getContext('2d'), s = Math.floor(cv.width / (n + 8)), o = Math.floor((cv.width - s * n) / 2);
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = Q.color;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(o + c * s, o + r * s, s, s);
  if (Q.logo) { const z = s * n * .2, x = (cv.width - z) / 2, k = Math.min(z / Q.logo.width, z / Q.logo.height) * .9, w = Q.logo.width * k, h = Q.logo.height * k; g.fillStyle = '#fff'; g.fillRect(x, x, z, z); g.drawImage(Q.logo, (cv.width - w) / 2, (cv.width - h) / 2, w, h); }
}
function after() {
  if (!$('#qc')) return; drawQR($('#qc')); $('#qt').textContent = Q.text; $('#qopen').href = link();
  $('#qn').textContent = !typed() ? 'Đang trỏ tới trang tìm kiếm. Dán link lấy trong Google Maps, mục Yêu cầu đánh giá, để khách mở thẳng ô viết đánh giá.' : good(typed()) ? 'Mã đang trỏ tới link này. Quét thử trước khi in.' : 'Link phải bắt đầu bằng https://';
}
const wrapText = (g, t, w) => { const L = ['']; for (const x of t.split(' ')) { const s = (L[L.length - 1] + ' ' + x).trim(); if (g.measureText(s).width > w && L[L.length - 1]) L.push(x); else L[L.length - 1] = s; } return L; };
function poster() {
  const cv = document.createElement('canvas'); cv.width = 1654; cv.height = 2339; const g = cv.getContext('2d'), ff = '"Be Vietnam Pro",sans-serif';
  g.fillStyle = Q.color; g.fillRect(0, 0, 1654, 2339); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(227, 760, 1200, 1200, 60); g.fill(); g.textAlign = 'center';
  g.font = `700 104px ${ff}`; const L = wrapText(g, Q.text, 1340); L.forEach((t, i) => g.fillText(t, 827, 430 - (L.length - 1) * 65 + i * 130));
  const q = document.createElement('canvas'); q.width = q.height = 1100; drawQR(q); g.drawImage(q, 277, 810);
  g.fillStyle = '#fff'; g.font = `600 62px ${ff}`; wrapText(g, B.name, 1400).forEach((t, i) => g.fillText(t, 827, 2110 + i * 76)); return cv;
}
const blobOf = (cv, t) => new Promise(r => cv.toBlob(r, t, .92));
async function pdf(cv) {
  const j = new Uint8Array(await (await blobOf(cv, 'image/jpeg')).arrayBuffer()), e = new TextEncoder(), parts = [], off = []; let n = 0;
  const add = x => { const b = typeof x === 'string' ? e.encode(x) : x; parts.push(b); n += b.length; }, obj = (i, x) => { off[i] = n; add(`${i} 0 obj\n${x}`); }, cs = 'q 595 0 0 842 0 0 cm /I Do Q';
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n'); obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>\nendobj\n'); obj(4, `<</Length ${cs.length}>>stream\n${cs}\nendstream\nendobj\n`);
  obj(5, `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); add(j); add('\nendstream\nendobj\n');
  const x = n; add('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(i => String(off[i]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

function reportText() {
  const m = F.m < 0 ? now.getMonth() : F.m, R = revs().filter(r => r.date.getFullYear() === F.y && r.date.getMonth() === m), py = m ? F.y : F.y - 1, pm = m ? m - 1 : 11;
  return `Báo cáo Google Maps tháng ${m + 1}/${F.y}\n${B.name}\n\n` + METRICS.map((t, i) => { const p = met(py, pm, i); return `${t[1]}: ${nf(met(F.y, m, i))}${p ? ` (tháng trước ${nf(p)})` : ''}`; }).join('\n') + `\nĐánh giá mới: ${R.length}${R.length ? `, trung bình ${nf(avg(R), 1)} sao` : ''}\nĐã trả lời: ${R.filter(r => r.reply).length}/${R.length}\nĐiểm SEO hiện tại: ${total()}/100`;
}
/* Danh mục phụ, giờ ngày lễ, ảnh: gửi thẳng lên hồ sơ */
const viec = (ten, body = {}) => api(`channels/${ch1().id}/viec/${ten}`, 'POST', body);
let DM = { phu: [], ds: null }, LE = [];
const LE_CO_DINH = [['01-01', 'Tết Dương lịch'], ['04-30', 'Giải phóng miền Nam'], ['05-01', 'Quốc tế Lao động'], ['09-02', 'Quốc khánh']];
const leToi = () => { const h = iso(new Date()), y = new Date().getFullYear(); return LE_CO_DINH.map(([d, t]) => [`${y}-${d}` >= h ? `${y}-${d}` : `${y + 1}-${d}`, t]).sort().filter(([d]) => !LE.some(x => x.ngay === d)); };
const veDM = () => dlg(`<h2>Danh mục phụ</h2><p><strong>${esc(dn().name)}</strong></p><p class="m">Danh mục chính: ${esc(DM.chinh)}. Chỉ thêm danh mục đúng với việc bạn đang kinh doanh, tối đa 9.</p><div class="list">${DM.phu.map((x, i) => `<div class="line"><span>${esc(x.ten)}</span><button type="button" class="txt" data-a="bodm" data-v="${i}">Bỏ</button></div>`).join('') || empty('Chưa có danh mục phụ.')}</div>
<form class="form" data-form="timdm"><label>Tìm danh mục<input id="dmq" value="${esc(DM.tim || '')}" placeholder="Ví dụ: Cửa hàng mũ" required minlength="2"></label><button style="justify-self:start">Tìm</button></form>${DM.ds ? `<div class="chips" style="flex-wrap:wrap">${DM.ds.map((x, i) => `<button data-a="themdm" data-v="${i}">+ ${esc(x.ten)}</button>`).join('') || empty('Không thấy danh mục nào. Google chỉ tìm theo chữ đầu của tên, bạn thử từ khác, ví dụ "Cửa hàng", "Nhà sản xuất".')}</div>` : ''}<div class="row foot"><button class="go" data-a="luudm">Lưu lên Google</button><button data-a="close">Hủy</button></div>`);
const docLe = () => { LE = $$('[data-le]').map(x => ({ ngay: x.querySelector('[type=date]').value, nghi: x.querySelector('select').value === '1', mo: x.querySelectorAll('[type=time]')[0]?.value || '08:00', dong: x.querySelectorAll('[type=time]')[1]?.value || '17:00' })); };
const veLe = () => dlg(`<h2>Giờ mở cửa ngày lễ</h2><p><strong>${esc(dn().name)}</strong></p><p class="m">Khách xem Google Maps sẽ biết ngày đó bạn nghỉ hay mở. Tết Nguyên đán và ngày nghỉ khác thì bấm Thêm ngày.</p><div class="list">${LE.map((x, i) => `<div data-le class="row"><input type="date" aria-label="Ngày" value="${esc(x.ngay)}" min="${iso(new Date())}" style="width:auto"><select data-c="lenghi" aria-label="Nghỉ hay mở" style="width:auto">${opts([['1', 'Nghỉ cả ngày'], ['0', 'Mở cửa']], x.nghi ? '1' : '0')}</select>${x.nghi ? '' : `<input type="time" aria-label="Giờ mở" value="${esc(x.mo)}" style="width:auto"><input type="time" aria-label="Giờ đóng" value="${esc(x.dong)}" style="width:auto">`}<button type="button" class="txt" data-a="bole" data-v="${i}">Bỏ</button></div>`).join('') || empty('Chưa đặt ngày nào.')}</div><div class="chips" style="flex-wrap:wrap">${leToi().map(([d, t]) => `<button data-a="themle" data-v="${d}">+ ${t} ${day(d + 'T00:00')}</button>`).join('')}<button data-a="themle" data-v="">+ Thêm ngày</button></div><div class="row foot"><button class="go" data-a="luule">Lưu lên Google</button><button data-a="close">Hủy</button></div>`);
/** Xem trước video có hợp với giới hạn của Google không, để khỏi chờ tải lên rồi mới bị từ chối. */
const xetVideo = f => new Promise((ok, no) => {
  if (f.size > 75 * 1048576) return no(new Error('video nặng quá 75 MB.'));
  const v = document.createElement('video'), u = URL.createObjectURL(f), xong = l => { URL.revokeObjectURL(u); l ? no(new Error(l)) : ok(); };
  v.preload = 'metadata'; v.onerror = () => xong('trình duyệt không đọc được video này, bạn thử dạng MP4.');
  v.onloadedmetadata = () => xong(Number.isFinite(v.duration) && v.duration > 30.5 ? `video dài ${Math.round(v.duration)} giây, Google chỉ nhận tối đa 30 giây.` : Math.min(v.videoWidth, v.videoHeight) < 720 ? 'video chưa đủ nét, cần từ 720p.' : ''); v.src = u;
});
const canNoi = () => { if (!ch1()?.connected) throw new Error('Hồ sơ này chưa kết nối tài khoản Google.'); };

const re = async () => { await openBiz(B.id); render(); };
export const googleMaps = {
  id: ID, name: 'Google Maps', icon: 'pin', views: V, after,
  nutSua: [['danhmuc', 'Sửa danh mục phụ'], ['giole', 'Đặt giờ ngày lễ'], ['themanh', 'Thêm ảnh, video'], ['khaisp', 'Khai số sản phẩm đang có'], ['gbp', 'Mở trang quản lý của Google']],
  pages: [{ id: 'maps-hieu-qua', title: 'Hiệu quả', icon: 'bars' }, { id: 'maps-diem-seo', title: 'Điểm SEO', icon: 'score' }, { id: 'maps-doi-thu', title: 'Đối thủ', icon: 'vs' }, { id: 'maps-ma-qr', title: 'Mã QR', icon: 'qr' }],
  canMot: ['khaisp', 'themanh', 'danhmuc', 'giole', 'maps', 'addrival'],
  actions: {
    async xemmap(v) { await openBiz(v); render(); scrollTo(0, 0); },
    metric(v) { F.k = +v; render(); }, month(v) { F.m = F.m === +v ? -1 : +v; render(); }, score() { go('maps-diem-seo'); }, qr() { go('maps-ma-qr'); },
    gmreviews(_, b, d) { filterReviews({ dn: B.all && d ? d.id : '', ve: location.hash.slice(1), st: revs().some(r => !r.reply) ? 'cho' : '' }); go('tuong-tac'); }, gmlow() { filterReviews({ ve: location.hash.slice(1), star: '1' }); go('tuong-tac'); },
    maps() { window.open(ch1()?.data.mapsLink || 'https://business.google.com/', '_blank', 'noopener'); },
    gbp() { window.open('https://business.google.com/locations', '_blank', 'noopener'); },
    danhmuc: (_, b) => busy(b, 'Đang tải…', async () => { canNoi(); DM = { ds: null, ...await viec('docDanhMuc') }; veDM(); }),
    themdm(v) { const x = DM.ds[v]; if (DM.phu.length >= 9) return toast('Google cho tối đa 9 danh mục phụ.'); if (!DM.phu.some(p => p.id === x.id) && x.ten !== DM.chinh) DM.phu.push(x); veDM(); }, bodm(v) { DM.phu.splice(v, 1); veDM(); },
    luudm: (_, b) => busy(b, 'Đang gửi…', async () => { await viec('luuDanhMuc', { phu: DM.phu }); closeDlg(); await re(); toast('Đã gửi danh mục phụ lên Google. Google có thể duyệt trước khi hiện.'); }),
    giole: (_, b) => busy(b, 'Đang tải…', async () => { canNoi(); LE = (await viec('docGioLe')).ds; veLe(); }),
    themle(v) { docLe(); LE.push({ ngay: v, nghi: true, mo: '08:00', dong: '17:00' }); veLe(); }, bole(v) { docLe(); LE.splice(v, 1); veLe(); },
    luule: (_, b) => busy(b, 'Đang gửi…', async () => { docLe(); await viec('luuGioLe', { ds: LE }); closeDlg(); await re(); toast('Đã gửi giờ ngày lễ lên Google.'); }),
    khaisp() { const n = trong(dn(), soSP); dlg(`<h2>Số sản phẩm đang có trên Google</h2><p><strong>${esc(dn().name)}</strong></p><p class="m">Google không cho phần mềm đọc danh sách sản phẩm. Bạn mở hồ sơ trên Google, đếm số sản phẩm rồi điền vào đây. Sau này bạn đăng thêm và bấm Đã đăng tay thì phần mềm tự cộng.</p><form class="form" data-form="khaisp">${field('spn', 'Số sản phẩm', n, 'type="number" inputmode="numeric" min="0" max="10000" required')}<div class="row foot"><button class="go">Lưu</button><button type="button" data-a="gbp">Mở trang quản lý của Google</button><button type="button" data-a="close">Hủy</button></div></form>`); },
    themanh() { canNoi(); dlg(`<h2>Thêm ảnh, video vào hồ sơ</h2><form class="form" data-form="anhmaps"><label>Chọn ảnh hoặc video, tối đa 10 tệp mỗi lần<input id="manh" type="file" accept="image/*,video/*" multiple required></label><p class="m">Ảnh và video sẽ hiện công khai trên Google Maps của ${esc(dn().name)}. Ảnh có cạnh ngắn từ 250 điểm. Video dài tối đa 30 giây, nặng tối đa 75 MB, độ nét từ 720p.</p><div class="row foot"><button class="go">Đưa lên Google</button><button type="button" data-a="close">Hủy</button></div></form>`); },
    gmsync: (_, b) => busy(b, 'Đang cập nhật…', () => capNhat(chs().filter(c => c.connected), b)),
    report() { dlg(`<h2>Báo cáo tháng</h2><div class="rep">${esc(reportText())}</div><div class="row foot"><button class="go" data-a="copyrep">Sao chép</button><button data-a="csv">Tải bảng cả năm (CSV)</button><button data-a="close">Đóng</button></div>`); }, copyrep() { copy(reportText()); },
    csv() { const rows = [['Tháng', ...METRICS.map(m => m[1]), 'Đánh giá mới'], ...Array.from({ length: 12 }, (_, i) => [`${i + 1}/${F.y}`, ...METRICS.map((_, k) => met(F.y, i, k)), revs().filter(r => r.date.getFullYear() === F.y && r.date.getMonth() === i).length])]; save(new Blob(['\ufeff' + rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }), `bao-cao-${F.y}.csv`); },
    rescore: (_, b) => busy(b, 'Đang lưu…', async () => { for (const d of B.all ? tung() : [B]) await trong(d, () => api(`channels/${ch().id}/score`, 'POST', { total: total() })); await re(); toast('Đã lưu điểm.'); }),
    addrival() { dlg(`<h2>Thêm đối thủ</h2><form class="form" data-form="rival">${field('vname', 'Tên trên Google Maps', '', 'required maxlength="120"')}<div class="pair">${field('vstar', 'Điểm trung bình', '4.5', 'type="number" step="0.1" min="1" max="5" required')}${field('vn', 'Số đánh giá', '', 'type="number" min="0" required')}</div><div class="pair">${field('vfresh', 'Đánh giá mới 30 ngày', '0', 'type="number" min="0"')}${field('vphotos', 'Số ảnh', '0', 'type="number" min="0"')}${field('vposts', 'Bài đăng 30 ngày', '0', 'type="number" min="0"')}${field('vkm', 'Cách bạn (km)', '1', 'type="number" step="0.1" min="0"')}</div><div class="row foot"><button class="go">Thêm</button><button type="button" data-a="close">Hủy</button></div></form>`); },
    async delrival(v, b) { if (await ask('Bỏ đối thủ này?', 'Số liệu đã nhập của họ sẽ mất.', 'Bỏ')) await busy(b, 'Đang bỏ…', async () => { await api('competitors/' + v, 'DELETE'); await re(); }); },
    qcol(v) { Q.color = v; render(); }, nologo() { Q.logo = null; render(); },
    savelink: (_, b) => busy(b, 'Đang lưu…', async () => { await api(`channels/${ch().id}/data`, 'PUT', { reviewLink: typed() }); ch().data.reviewLink = typed(); toast('Đã lưu link.'); }),
    qsave: (_, b) => busy(b, 'Đang tạo…', async () => { await document.fonts?.load('700 104px "Be Vietnam Pro"', Q.text).catch(() => {}); let cv; if (Q.fmt === 'png') { cv = document.createElement('canvas'); cv.width = cv.height = 1200; drawQR(cv); } else cv = poster(); await save(Q.fmt === 'pdf' ? await pdf(cv) : await blobOf(cv, 'image/png'), 'ma-qr.' + (Q.fmt === 'pdf' ? 'pdf' : 'png')); })
  },
  changes: { lenghi() { docLe(); veLe(); }, gmo(v) { F.m = +v; }, gyr(v) { F.y = +v; }, qfmt(v) { Q.fmt = v; } },
  inputs: { qtext(v) { Q.text = v; after(); }, qlink() { after(); } },
  files: { async qlogo(f) { Q.logo = await shrink(f, 600); } },
  forms: {
    khaisp: (g, b) => busy(b, 'Đang lưu…', async () => { await api(`channels/${ch1().id}/san-pham`, 'PUT', { n: g('spn') }); closeDlg(); await re(); toast('Đã lưu số sản phẩm.'); }),
    timdm: (g, b) => busy(b, 'Đang tìm…', async () => { DM.tim = g('dmq'); DM.ds = (await viec('timDanhMuc', { tim: DM.tim })).ds; veDM(); }),
    anhmaps: (_, b) => busy(b, 'Đang gửi…', async () => {
      const kenh = ch1().id, L = [...$('#manh').files].slice(0, 10), loi = []; let ok = 0;
      for (const f of L) {
        b.textContent = `Đang gửi ${ok + loi.length + 1}/${L.length}…`; let tep;
        try { if (f.type.startsWith('video/')) { await xetVideo(f); tep = f; } else { const c = await shrink(f, 2048); if (Math.min(c.width, c.height) < 250) throw new Error('ảnh nhỏ quá, cần từ 250 điểm.'); tep = await blobOf(c, 'image/jpeg'); } }
        catch (e) { loi.push(`${f.name}: ${e.message}`); continue; }
        try { await api(`channels/${kenh}/media/${encodeURIComponent(f.name)}`, 'POST', tep); ok++; } catch (e) { loi.push(`${f.name}: ${e.message}`); if (/kết nối|hạn mức|lượt|Phiên/.test(e.message)) break; }
      }
      closeDlg(); quenNhatKy(); await re();
      if (loi.length) dlg(`<h2>Đã gửi ${ok}/${L.length} tệp</h2><div class="list">${loi.map(t => `<p style="overflow-wrap:anywhere">${esc(t)}</p>`).join('')}</div><button data-a="close">Đóng</button>`); else toast(`Đã gửi ${ok} tệp lên Google. Xem ở mục Nhật ký.`);
    }),
    rival: (g, b) => busy(b, 'Đang thêm…', async () => { await api(`businesses/${dn().id}/competitors`, 'POST', { platform: ID, name: g('vname'), ...Object.fromEntries(['star', 'n', 'fresh', 'photos', 'posts', 'km'].map(k => [k, g('v' + k)])) }); closeDlg(); await re(); toast('Đã thêm đối thủ.'); }) }
};
