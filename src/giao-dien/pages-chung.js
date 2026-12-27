// Các trang dùng chung cho mọi nền tảng: Tổng quan, Nội dung, Tương tác.
import { cuaAi, anhCua, $, $$, esc, nf, at, day, iso, money, stars, opts, empty, hero, sec, api, S, B, platform, toast, dlg, closeDlg, ask, copy, busy, shrink, go, render, refresh, openBiz } from './core.js';
import { UI } from './nen-tang/index.js';

const F = { st: 'cho', star: '', ch: 'google-maps', // mã nền tảng đang lọc, '' là mọi nền tảng
  dn: '', ve: '', q: '', show: 10, open: '', tab: 'post' }; // dn: chỉ xem đánh giá của một doanh nghiệp khi đang ở Tất cả. ve: trang để quay lại
/** Đánh giá này có thuộc nền tảng đang lọc không. Doanh nghiệp không có nền tảng đó thì hiện hết. */
const dungNen = r => { if (B.all && F.dn && r.biz !== F.dn) return false; const K = B.channels.filter(c => c.platform === F.ch); return !K.length || K.some(c => c.id === r.channel_id); };
export const filterReviews = o => Object.assign(F, { st: '', star: '', ch: 'google-maps', dn: '', ve: '', q: '', show: 10, open: '' }, o);
/** Vào thẻ từ menu thì bỏ lọc theo một map và bỏ nút quay lại. */
export const quenLoc = () => Object.assign(F, { dn: '', ve: '' });
const trangNay = () => location.hash.slice(1);
/** Đang ở trang của một nền tảng (Điểm SEO, Hiệu quả) thì soạn xong quay lại đúng trang đó. */
const tuTrang = () => UI.some(u => u.pages.some(p => p.id === trangNay())) ? trangNay() : '';
const TYPE = { post: 'Bài đăng', product: 'Sản phẩm', service: 'Dịch vụ' };
const ST = { draft: ['Bản nháp', ''], publishing: ['Đang đăng', 'hot'], published: ['Đã đăng', 'ok'], failed: ['Chưa đăng được', 'hot'], manual: ['Cần đăng tay', 'hot'] };
const TT = { cho: ['Đã gửi, chờ Google', ''], len: ['Đã hiện trên Google', 'ok'], tuchoi: ['Google từ chối', 'hot'], loi: ['Chưa gửi được', 'hot'], mat: ['Không còn trên Google', 'hot'], tay: ['Bạn tự đăng tay', ''], xong: ['Đã gỡ', ''] };
const VIEC = { bai: 'Đăng bài', 'dich-vu': 'Thêm dịch vụ', 'san-pham': 'Sản phẩm', 'tra-loi': 'Trả lời đánh giá', anh: 'Thêm ảnh', video: 'Thêm video', 'thong-tin': 'Sửa thông tin', 'danh-muc': 'Sửa danh mục phụ', 'gio-le': 'Đặt giờ ngày lễ', 'go-bai': 'Gỡ bài' };
let O = null, D = null, NK = null;
export const quenNhatKy = () => { NK = null; };
const nkXem = () => NK.filter(m => !B || B.all || m.business_id === B.id);
async function taiNK() { NK = await api('nhat-ky'); render(); }

/** Bài lấy từ nền tảng về, trừ các bài đã nằm trong danh sách của phần mềm. */
const coSan = () => { const co = new Set(B.contents.flatMap(c => c.publications).map(p => p.external_id?.split('/').pop())); return B.channels.flatMap(c => (c.data.bai || []).map(b => ({ ...b, biz: c.biz }))).filter(b => !co.has(b.id)).sort((a, b) => (b.t || '').localeCompare(a.t || '')).slice(0, B.all ? 20 : 10); };
/** Tên doanh nghiệp kèm mỗi mục khi đang xem Tất cả. */
const tenAi = x => B.all ? esc(cuaAi(x)?.name) + ', ' : '';
export const template = r => {
  const b = cuaAi(r), n = r.author.split(' ').at(-1), i = [...r.id].reduce((a, c) => a + c.charCodeAt(0), 0), p = a => a[i % a.length], sign = S.workspace.signature ? '\n' + S.workspace.signature : '', who = /khách/i.test(r.author) ? 'bạn' : 'bạn ' + n;
  if ((r.rating ?? 5) >= 4) return p([`Cảm ơn ${who} đã dành thời gian chia sẻ. Rất vui vì bạn hài lòng, hẹn gặp lại bạn!`, `Cảm ơn ${who} đã tin tưởng ${b.name}. Đánh giá của bạn là động lực để chúng tôi làm tốt hơn mỗi ngày.`, `${b.name} cảm ơn ${who} nhiều. Khi cần gì thêm, bạn cứ nhắn chúng tôi nhé!`]) + sign;
  const tel = b.info.phone ? ` Bạn gọi giúp số ${b.info.phone} để chúng tôi hỏi rõ và xử lý nhé.` : ' Bạn liên hệ lại giúp để chúng tôi hỏi rõ và xử lý nhé.';
  return (r.rating === 3 ? `Cảm ơn ${who} đã góp ý. Chúng tôi xin ghi nhận và sẽ sửa điểm bạn chưa hài lòng.` : `Chúng tôi xin lỗi vì trải nghiệm chưa tốt của ${who}.`) + tel + sign;
};
const tuDong = (c, type) => platform(c.platform)?.tuDong.includes(type);
const waiting = () => B.interactions.filter(r => !r.reply);
const kenh = p => B.channels.find(c => c.id === p.channel_id) || {};
/** Mục từng phải đăng tay, nay đăng thẳng được: vì đã kết nối, hoặc vì phần mềm vừa hỗ trợ thêm loại đó. */
const dangDuoc = (c, p) => p.status === 'manual' && !B.sample && !!kenh(p).connected && tuDong(kenh(p), c.type);
const nameOf = c => platform(c.platform)?.name || c.platform;
export const needBiz = title => hero(title, `<h1>Chưa có doanh nghiệp nào</h1><p class="m">Kết nối tài khoản để lấy hồ sơ thật, hoặc thêm dữ liệu mẫu để xem thử.</p><div class="row"><button class="go" data-a="go" data-v="ket-noi">Kết nối nền tảng</button><button data-a="addbiz">Thêm bằng tay</button><button data-a="sample">Dùng dữ liệu mẫu</button></div>`);

export const pages = {
  'tong-quan'() {
    if (!S.businesses.length) return needBiz('Tổng quan');
    if (!O) { loadOverview(); return hero('Tổng quan', '<h1>Đang tải…</h1>'); }
    const { channels: K, todo, businesses } = trongXem(), w = K.reduce((s, c) => s + c.waiting, 0), bad = todo.filter(t => t.status !== 'draft'), sch = todo.filter(t => t.status === 'draft'), err = K.filter(c => c.sync_error), duoc = t => t.status === 'manual' && t.connected && tuDong(t, t.type);
    const cnt = K.reduce((s, c) => s + c.count, 0), real = businesses.filter(b => !b.is_sample).length;
    return hero('Tổng quan', `<h1>${w ? `${nf(w)} đánh giá đang chờ trả lời` : bad.length ? `${bad.length} bài cần bạn xử lý` : 'Mọi việc đã xong'}</h1><p class="m">${real || businesses.length} doanh nghiệp${real ? '' : ' mẫu'}, ${nf(cnt)} đánh giá, ${sch.length} bài nháp.</p><div class="row"><button class="go" data-a="new">Soạn bài đăng</button><button data-a="syncall">${B.all ? 'Cập nhật tất cả' : 'Cập nhật'}</button></div>`)
      + (S.workspace.backup_error ? sec(`<div class="warn"><strong>Lần sao lưu gần nhất chưa thành công</strong><span>${esc(S.workspace.backup_error)}</span><button data-a="go" data-v="sao-luu">Xem</button></div>`) : '')
      + sec(`<div><h2>Theo doanh nghiệp</h2><div class="list">${businesses.map(b => { const C = K.filter(c => c.business_id === b.id); return `<div class="line"><div><h3>${esc(b.name)}</h3>${C.map(c => `<p class="m">${esc(nameOf(c))}: ${c.count ? `★ ${nf(c.rating, 1)}, ${nf(c.count)} đánh giá${c.waiting ? `, <strong style="color:var(--hot)">${c.waiting} chờ trả lời</strong>` : ''}` : !c.connected ? 'chưa kết nối' : c.synced_at ? 'chưa có đánh giá nào' : 'chưa lấy dữ liệu, bạn bấm Cập nhật'}</p>`).join('')}</div><button data-a="openbiz" data-v="${b.id}">Mở</button></div>`; }).join('')}</div></div>
<div><h2>Bài cần để ý</h2><div class="list">${[...bad, ...sch].slice(0, 12).map(t => `<div class="line"><div><h3>${esc(t.title || TYPE[t.type])}</h3><p class="m">${esc(t.business)}, ${esc(nameOf(t))}${duoc(t) ? '. Phần mềm đăng được mục này, bạn bấm Xem rồi bấm nút đăng' : t.error ? '. ' + esc(t.error) : ''}</p></div><div class="row"><span class="tag ${ST[t.status][1]}">${duoc(t) ? 'Chưa đăng' : ST[t.status][0]}</span><button data-a="mobai" data-v="${t.type}">Xem</button></div></div>`).join('') || empty('Không có bài nào đang dở.')}</div></div>`, false, true)
      + (err.length ? sec(`<h2>Kênh cập nhật chưa được</h2><div class="list">${err.map(c => `<div class="line"><div><h3>${esc(O.businesses.find(b => b.id === c.business_id).name)}</h3><p class="m">${esc(c.sync_error)}</p></div><button data-a="go" data-v="ket-noi">Xem kết nối</button></div>`).join('')}</div>`, true) : '');
  },
  'tuong-tac'() {
    if (!B) return needBiz('Đánh giá');
    const R = B.interactions.filter(dungNen), rated = R.filter(r => r.rating), w = R.filter(r => !r.reply).length, avg = rated.reduce((s, r) => s + r.rating, 0) / (rated.length || 1);
    return hero('Đánh giá', `${F.ve ? '<div class="row"><button data-a="quaylai">Quay lại</button></div>' : ''}<p class="m">Đánh giá của khách trên nền tảng tự đổ về đây mỗi lần bạn bấm Cập nhật. Bạn trả lời ngay tại đây, câu trả lời hiện công khai cho mọi người.</p><div class="two"><div style="display:grid;gap:12px"><div class="big">${rated.length ? nf(avg, 2) : '–'}</div><p>${R.length ? nf(R.length) + ' đánh giá.' : rong(F.ch)} ${w ? `<strong>${w} chưa trả lời.</strong>` : R.length ? 'Đã trả lời hết.' : ''}</p><div class="row">${w ? `<button class="go" data-a="batch">Trả lời hàng loạt</button>` : ''}${!R.length ? '<button class="go" data-a="qr">Mời khách bằng mã QR</button>' : ''}${B.channels.some(c => c.connected) ? '<button data-a="syncbiz">Cập nhật</button>' : ''}</div></div>
<div class="dist">${[5, 4, 3, 2, 1].map(s => { const n = rated.filter(r => r.rating === s).length; return `<div><span>${s} ★</span><i style="--w:${rated.length ? n / rated.length * 100 : 0}%"></i><span>${nf(n)}</span></div>`; }).join('')}</div></div>`)
      + sec(`<div class="pair flt"><label><span class="sr">Tìm</span><input id="rq" data-i="rq" type="search" placeholder="Nội dung, tên khách" value="${esc(F.q)}"></label><select data-c="rst" aria-label="Trạng thái">${opts([['cho', 'Chưa trả lời'], ['roi', 'Đã trả lời'], ['', 'Tất cả']], F.st)}</select><select data-c="rs" aria-label="Số sao">${opts([['', 'Mọi số sao'], ...[5, 4, 3, 2, 1].map(n => [n, n + ' sao'])], F.star)}</select><select data-c="rch" aria-label="Nền tảng">${opts([...new Map(B.channels.map(c => [c.platform, nameOf(c)])), ['', 'Mọi nền tảng']], F.ch)}</select>${B.all ? `<select data-c="rdn" aria-label="Doanh nghiệp">${opts([['', 'Mọi doanh nghiệp'], ...B.ds.map(d => [d.id, d.name])], F.dn)}</select>` : ''}</div><div id="rl">${revList()}</div>`);
  },
  'noi-dung'() {
    if (!B) return needBiz('Nội dung');
    const all = B.contents, L = all.filter(c => c.type === F.tab), live = all.filter(c => c.type === 'post').flatMap(c => c.publications).filter(p => p.status === 'published').map(p => +new Date(p.published_at)).concat(B.channels.flatMap(c => (c.data.posts || []).map(x => +new Date(x)))), days = live.length ? Math.floor((Date.now() - Math.max(...live)) / 864e5) : null, nhap = all.filter(c => c.publications.every(p => p.status === 'draft')).length;
    return hero('Nội dung', `<h1>${days === null ? 'Chưa có bài đăng nào' : days <= 0 ? 'Bạn vừa đăng bài hôm nay' : `Bài gần nhất đăng cách đây ${days} ngày`}</h1><p class="m">${nhap ? `${nhap} nội dung còn để nháp.` : 'Bạn soạn rồi bấm đăng khi nào muốn, phần mềm không tự đăng.'}</p><div class="row"><button class="go" data-a="new">Soạn bài đăng</button><button data-a="newdv">Thêm dịch vụ</button><button data-a="newitem">Thêm sản phẩm</button></div>`)
      + sec(`<div class="chips" role="group" aria-label="Loại">${Object.entries(TYPE).map(([k, t]) => `<button data-a="tab" data-v="${k}" aria-pressed="${k === F.tab}">${t} (${all.filter(c => c.type === k).length})</button>`).join('')}</div><div class="list">${L.map(c => { const lock = c.publications.some(p => ['published', 'publishing'].includes(p.status)); return `<article><div class="line" style="display:grid"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${B.hinh[anhCua(c)[0]] ? `<img class="thumb" src="${B.hinh[anhCua(c)[0]]}" alt="">` : ''}<div><h3>${esc(c.title || c.body.slice(0, 60))}</h3><p class="m">${c.options.price ? money(c.options.price) + ', ' : ''}${c.options.kind && c.type === 'post' ? esc(c.options.kind) + ', ' : ''}${anhCua(c).length > 1 ? anhCua(c).length + ' ảnh, ' : ''}${tenAi(c)}tạo ${day(c.created_at)}</p>${c.title && c.body ? `<p>${esc(c.body.length > 150 ? c.body.slice(0, 150) + '…' : c.body)}</p>` : ''}</div></div><div class="row">${lock ? `<button data-a="dup" data-v="${c.id}">Nhân bản</button>` : `<button data-a="editc" data-v="${c.id}">Sửa</button>`}${c.type === 'post' ? '' : `<button data-a="baianh" data-v="${c.id}">Soạn bài có ảnh</button>`}<button class="txt" data-a="delc" data-v="${c.id}">Xóa</button></div></div>
${c.publications.map(p => `<div class="row"><span class="tag ${ST[p.status][1]}">${esc(nameOf(kenh(p)))}: ${dangDuoc(c, p) ? 'Chưa đăng' : ST[p.status][0]}</span><span class="m">${p.published_at ? at(p.published_at) : dangDuoc(c, p) ? 'Phần mềm đăng được mục này, bạn bấm nút bên cạnh.' : esc(p.error || '')}</span>${dangDuoc(c, p) ? `<button data-a="retry" data-v="${p.id}">Đăng lên ${esc(nameOf(kenh(p)))}</button>` : ''}${p.status === 'failed' ? `<button data-a="retry" data-v="${p.id}">Thử lại</button>` : ''}${p.status === 'manual' && !dangDuoc(c, p) ? `<button data-a="copyc" data-v="${c.id}">Sao chép nội dung</button><button data-a="gbp">Mở trang quản lý của Google</button><button data-a="done" data-v="${p.id}">Đã đăng tay</button>` : ''}</div>`).join('')}</article>`; }).join('') || empty(F.tab === 'post' && coSan().length ? 'Chưa có bài nào soạn trong phần mềm.' : `Chưa có ${TYPE[F.tab].toLowerCase()} nào.`)}</div>`)
      + (F.tab === 'post' && coSan().length ? sec(`<h2>Bài đang có trên nền tảng</h2><div class="list">${coSan().map(b => `<div class="line"><div><p style="overflow-wrap:anywhere">${esc(b.chu) || 'Bài chỉ có ảnh'}</p><p class="m">${tenAi(b)}${b.t ? day(b.t) : ''}${b.tuChoi ? ', bị từ chối nên khách không thấy' : ''}</p></div>${b.link ? `<a class="btn" target="_blank" rel="noopener" href="${esc(b.link)}">Xem</a>` : ''}</div>`).join('')}</div>`, true) : F.tab === 'service' && !B.all && B.channels.some(c => c.data.khoaDV) ? sec('<p class="m">Google chưa xác nhận hồ sơ này được thêm dịch vụ. Bạn vẫn bấm đăng thử được, nếu Google từ chối thì phần mềm sẽ báo lý do.</p>', true) : F.tab === 'service' && B.channels.some(c => c.data.dichVu?.length) ? sec(`<h2>Dịch vụ đang có trên nền tảng</h2><div class="list">${B.channels.flatMap(c => (c.data.dichVu || []).map(t => `<div>${esc(t.replace(/^job_type_id:/, '').replaceAll('_', ' '))}${B.all ? `<p class="m">${esc(cuaAi(c).name)}</p>` : ''}</div>`)).join('')}</div>`, true) : '');
  },
  'nhat-ky'() {
    if (!NK) { taiNK().catch(e => toast(e.message)); return hero('Nhật ký', '<h1>Đang tải…</h1>'); }
    const N = nkXem(), L = N.filter(m => !F.nktt || m.tt === F.nktt), cho = N.filter(m => m.xemDuoc && m.tt === 'cho').length;
    return hero('Nhật ký', `<h1>${N.length ? cho ? `${cho} mục chưa rõ đã hiện trên Maps chưa` : 'Các việc đã làm trên Google Maps' : 'Chưa có việc nào'}</h1><p class="m">Mỗi lần bạn đăng bài, trả lời đánh giá hay sửa hồ sơ, phần mềm ghi lại một dòng ở đây. Bấm Kiểm tra để hỏi Google, bấm Mở xem để tự nhìn trên Google Maps. Bài mới có thể mất một lúc mới hiện.</p>${cho ? '<div class="row"><button class="go" data-a="kiemhet">Kiểm tra các mục đang chờ</button></div>' : ''}`)
      + sec(`<select data-c="nktt" aria-label="Trạng thái" style="max-width:320px">${opts([['', 'Mọi trạng thái'], ...Object.entries(TT).map(([k, t]) => [k, t[0]])], F.nktt)}</select>
<div class="list">${L.slice(0, F.nkshow || 30).map(m => `<div class="line"><div><h3>${VIEC[m.loai] || 'Việc khác'}</h3><p style="overflow-wrap:anywhere">${esc(m.ten)}</p><p class="m">${at(m.at)}, ${esc(m.business)}${m.xem ? `. Kiểm tra lúc ${at(m.xem)}` : ''}</p>${m.ghi ? `<p class="m">${esc(m.ghi)}</p>` : ''}</div><div class="row"><span class="tag ${TT[m.tt][1]}">${TT[m.tt][0]}</span>${m.link ? `<a class="btn" target="_blank" rel="noopener" href="${esc(m.link)}">Mở xem</a>` : ''}${m.xemDuoc ? `<button data-a="kiemnk" data-v="${m.id}">Kiểm tra</button>` : ''}</div></div>`).join('') || empty(N.length ? 'Không có mục nào khớp bộ lọc.' : 'Khi bạn đăng bài hoặc trả lời đánh giá, việc đó sẽ hiện ở đây.')}</div>${L.length > (F.nkshow || 30) ? '<button data-a="themnk">Xem thêm</button>' : ''}`);
  },
  soan() {
    if (!B) return needBiz('Soạn nội dung');
    if (!D || D.biz !== B.id) { const m = blank(D && !D.id ? D.type : 'post'); D = D && !D.id ? { ...D, biz: m.biz, channels: m.channels, others: m.others } : m; } // đổi doanh nghiệp khi đang soạn thì giữ chữ đã gõ
    const isP = D.type === 'post', ofr = isP && D.kind !== 'Tin cập nhật', others = B.all ? B.ds : S.businesses.filter(b => b.id !== B.id && !b.is_sample);
    return hero('Soạn nội dung', `<div class="row"><button data-a="contents">Quay lại</button><h1>${D.id ? 'Sửa' : 'Soạn'} ${TYPE[D.type].toLowerCase()}</h1></div>`)
      + `<section class="sec"><div class="wrap two"><div class="form">
<div class="pair"><label>Loại<select id="dtype" data-c="dtype">${opts(Object.entries(TYPE), D.type)}</select></label>${isP ? `<label>Kiểu bài<select id="dkind" data-c="dkind">${opts(['Tin cập nhật', 'Ưu đãi', 'Sự kiện'], D.kind)}</select></label>` : `<label>Giá (đồng)<input id="dprice" data-d="price" inputmode="numeric" value="${esc(D.price || '')}"></label>`}</div>
<label>Tiêu đề${isP && !ofr ? ' (không bắt buộc)' : ''}<input id="dtitle" data-d="title" maxlength="${ofr ? 58 : 100}" value="${esc(D.title)}"></label>
<label>Nội dung<textarea id="dbody" data-d="body" rows="8" ${D.type === 'service' ? '' : 'maxlength="1500"'}>${esc(D.body)}</textarea></label><p class="m" id="cnt" style="margin-top:-12px"></p>
${ofr ? `<div class="pair"><label>Từ ngày<input type="date" id="dstart" data-d="start" value="${esc(D.start)}"></label><label>Đến ngày<input type="date" id="dend" data-d="end" value="${esc(D.end)}"></label></div>` : ''}${D.kind === 'Ưu đãi' && isP ? `<label>Mã giảm giá (không bắt buộc)<input id="dcoupon" data-d="coupon" maxlength="58" value="${esc(D.coupon)}"></label>` : ''}
${isP && D.kind !== 'Ưu đãi' ? `<label>Nút trên bài<select id="dcta" data-c="dcta">${opts(['Không có nút', 'Gọi ngay', 'Đặt lịch', 'Đặt hàng', 'Mua ngay', 'Tìm hiểu thêm', 'Đăng ký'], D.cta)}</select></label>` : ''}
${isP && (D.kind === 'Ưu đãi' || !['Không có nút', 'Gọi ngay'].includes(D.cta)) ? `<label>Link khi khách bấm<input id="durl" data-d="url" type="url" inputmode="url" placeholder="${esc(B.info.web || 'https://')}" value="${esc(D.url)}"></label>` : ''}
${D.type === 'service' ? '<p class="m">Google không cho gắn ảnh vào dịch vụ, chỉ có tên, giá và mô tả. Muốn khách thấy ảnh, sau khi đăng dịch vụ bạn bấm nút Soạn bài có ảnh ở mục đó, phần mềm chép sẵn nội dung sang bài đăng.</p>' : `<label>Ảnh kèm theo, chọn được nhiều ảnh (tối đa ${ANH_TOI_DA})<input id="dimg" type="file" accept="image/*" multiple data-f="dimg"></label>${D.anh.length ? `<div class="anhs">${D.anh.map((x, i) => `<div><img src="${esc(nguon(x))}" alt="Ảnh ${i + 1}"><button type="button" class="txt" data-a="noimg" data-v="${i}" aria-label="Bỏ ảnh ${i + 1}">Bỏ</button></div>`).join('')}</div>` : ''}${isP ? '<p class="m">Ảnh đầu tiên là ảnh bìa. Google chưa cho phần mềm gắn video vào bài đăng, nhưng bạn đưa video vào mục Ảnh và video của hồ sơ được.</p>' + (B.all ? '' : '<button type="button" data-a="themanh" style="justify-self:start">Thêm video vào hồ sơ</button>') : '<p class="m">Google không cho phần mềm đăng sản phẩm. Phần mềm giữ nội dung để bạn chép sang trang quản lý của Google.</p>'}`}
<div class="shots"><h3>Đăng lên</h3>${B.all ? nenCo().map(n => `<label class="pick"><input type="checkbox" data-pc="${n}" ${D.channels.includes(n) ? 'checked' : ''}><span>${esc(platform(n)?.name || n)}<span class="m">${B.sample ? 'Doanh nghiệp mẫu, chỉ lưu trong phần mềm' : tuDong({ platform: n }, D.type) ? `Đưa thẳng lên ${esc(platform(n).name)}` : 'Nền tảng không cho đăng tự động loại này, phần mềm soạn sẵn để bạn chép sang'}</span></span></label>`).join('') : B.channels.map(c => `<label class="pick"><input type="checkbox" data-pc="${c.id}" ${D.channels.includes(c.id) ? 'checked' : ''}><span>${esc(nameOf(c))}<span class="m">${B.sample ? 'Doanh nghiệp mẫu, chỉ lưu trong phần mềm' : !c.connected ? 'Chưa kết nối, bạn sẽ phải đăng tay' : tuDong(c, D.type) ? 'Đưa thẳng lên ' + esc(nameOf(c)) : 'Nền tảng không cho đăng tự động loại này, phần mềm soạn sẵn để bạn chép sang'}</span></span></label>`).join('')}
${(B.all || !B.sample) && others.length ? `<h3>${B.all ? 'Đăng cho doanh nghiệp nào' : 'Đăng cùng nội dung cho doanh nghiệp khác'}</h3>${others.map(b => `<label class="pick"><input type="checkbox" data-po="${b.id}" ${D.others.includes(b.id) ? 'checked' : ''}><span>${esc(b.name)}</span></label>`).join('')}` : ''}</div>
<h2>Xem trước</h2><div class="post" id="pv"></div>
<div class="row foot"><button class="go" data-a="publish">Đăng ngay</button><button data-a="draft">Lưu nháp</button></div></div>
<div class="ai"><h2>Viết bằng AI</h2><h3>Chọn điều muốn viết</h3><div class="chips">${B.info.topics.map(t => `<button data-a="topic" data-v="${esc(t)}" aria-pressed="${D.topic === t}">${esc(t)}</button>`).join('')}</div>
<label><span class="sr">Hoặc tự nhập</span><input id="dtopic" data-d="topic" placeholder="Hoặc tự nhập chủ đề" value="${esc(D.topic)}"></label>
<p class="m">Phần mềm soạn sẵn câu lệnh có thông tin doanh nghiệp. Bạn sao chép, dán vào Claude hoặc ChatGPT, rồi dán kết quả về đây.</p><div class="row"><button data-a="copyp">Sao chép câu lệnh</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Mở Claude</a><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">Mở ChatGPT</a></div>
<textarea id="paste" rows="5" aria-label="Kết quả" placeholder="Dán kết quả vào đây">${esc(D.paste)}</textarea><button data-a="usepaste">Đưa vào bài</button></div></div></section>`;
  }
};
/** Phân biệt hồ sơ thật sự chưa có đánh giá với hồ sơ chưa lấy được dữ liệu. */
function rong(nen) {
  const L = B.channels.filter(c => c.platform === nen), C = L.length ? L : B.channels, loi = C.find(c => c.sync_error);
  if (loi) return esc(loi.sync_error); if (B.sample || !C.some(c => c.connected)) return 'Chưa có đánh giá nào.';
  const t = C.map(c => c.synced_at).filter(Boolean).sort().at(-1); return t ? `${B.all ? 'Các hồ sơ' : 'Hồ sơ này'} chưa có khách nào đánh giá trên Google Maps (cập nhật lúc ${at(t)}).` : 'Chưa lấy đánh giá từ Google. Bạn bấm Cập nhật nhé.';
}
export const waitCount = () => B ? waiting().length : 0;
export const resetOverview = () => { O = null; };
/** Phần của Tổng quan ứng với lựa chọn đang xem. */
const trongXem = () => B.all ? O : { businesses: O.businesses.filter(b => b.id === B.id), channels: O.channels.filter(c => c.business_id === B.id), todo: O.todo.filter(t => t.business_id === B.id) };
async function loadOverview() { try { O = await api('overview'); render(); } catch (e) { $('#main h1').textContent = e.message; } }

function revList() {
  const q = F.q.trim().toLowerCase(), L = B.interactions.filter(r => dungNen(r) && (!F.star || r.rating === +F.star) && (!F.st || (F.st === 'cho') === !r.reply) && (!q || (r.author + ' ' + r.body).toLowerCase().includes(q)));
  return `<p class="m">${nf(L.length)} đánh giá</p><div class="list">${L.slice(0, F.show).map(r => `<article><div class="row sp"><div class="row"><h3>${esc(r.author)}</h3>${stars(r.rating)}</div><span class="m">${tenAi(r)}${day(r.date)}</span></div><p style="white-space:pre-line;overflow-wrap:anywhere">${esc(r.body) || '<span class="m">Khách chỉ chấm sao, không viết nội dung.</span>'}</p>${F.open === r.id ? `<textarea id="rt" rows="4" maxlength="4000" aria-label="Trả lời ${esc(r.author)}">${esc(r.reply || template(r))}</textarea><div class="row"><button class="go" data-a="send" data-v="${r.id}">${r.reply ? 'Lưu câu trả lời' : 'Gửi trả lời'}</button><button data-a="closer">Hủy</button></div>` : r.reply ? `<div class="rep"><strong>Đã trả lời</strong>\n${esc(r.reply)}</div><button class="txt" style="justify-self:start" data-a="openr" data-v="${r.id}">Sửa câu trả lời</button>` : `<button style="justify-self:start" data-a="openr" data-v="${r.id}">Trả lời</button>`}</article>`).join('') || empty(!B.interactions.length ? rong('') : F.st === 'cho' && !q && !F.star ? 'Không còn đánh giá nào chờ trả lời.' : 'Không có đánh giá nào khớp bộ lọc.')}</div>${L.length > F.show ? `<button data-a="morer">Xem thêm (${nf(L.length - F.show)})</button>` : ''}`;
}
const list = () => { $('#rl').innerHTML = revList(); };

/** Các nền tảng có trong những gì đang xem. */
const nenCo = () => [...new Set(B.channels.map(c => c.platform))];
// Đang xem Tất cả thì channels giữ mã nền tảng, others giữ các doanh nghiệp sẽ đăng. Xem một doanh nghiệp thì channels giữ mã kênh.
const blank = (type, o = {}) => ({ biz: B.id, type, title: '', body: '', kind: 'Tin cập nhật', cta: 'Gọi ngay', url: '', coupon: '', start: iso(new Date()), end: iso(new Date(Date.now() + 14 * 864e5)), price: '', topic: '', anh: [], paste: '', channels: B.all ? nenCo() : B.channels.map(c => c.id), others: B.all ? B.ds.map(d => d.id) : [], ...o });
const ANH_TOI_DA = 10, nguon = x => x.src || B.hinh[x.id] || ''; // mỗi ảnh là { src } nếu vừa chọn, { id } nếu đã lưu
const fromContent = (c, keep) => blank(c.type, { ...(keep && { id: c.id, channels: c.publications.map(p => p.channel_id) }), title: c.title, body: c.body, anh: anhCua(c).map(id => ({ id })), ...Object.fromEntries(['kind', 'cta', 'url', 'coupon', 'price', 'start', 'end'].filter(k => c.options[k]).map(k => [k, c.options[k]])) });
export function preview() {
  if (!$('#pv')) return;
  const tel = D.type === 'post' && /(\+84|0)[\d .-]{8,}/.test(D.body);
  const dai = D.type === 'service' && D.body.length > 300;
  $('#cnt').textContent = `${nf(D.body.length)}/${D.type === 'service' ? 300 : '1.500'} ký tự.` + (dai ? ` Dài quá ${D.body.length - 300} ký tự, bạn rút ngắn lại nhé.` : '') + (tel ? ' Bài có số điện thoại, Google dễ từ chối. Hãy dùng nút Gọi ngay.' : ''); $('#cnt').style.color = tel || dai ? 'var(--hot)' : '';
  $('#pv').innerHTML = `${D.type !== 'service' && D.anh.length && nguon(D.anh[0]) ? `<img src="${esc(nguon(D.anh[0]))}" alt="Ảnh kèm bài">` : ''}<div><span class="m">${esc(B.all ? B.ds.find(d => D.others.includes(d.id))?.name || '' : B.name)}</span>${D.title ? `<strong>${esc(D.title)}</strong>` : ''}${D.type !== 'post' && +D.price ? `<span>${money(D.price)}</span>` : ''}<span>${esc(D.body || 'Nội dung sẽ hiện ở đây.')}</span>${D.type === 'post' && D.kind === 'Ưu đãi' && D.coupon ? `<span>Mã: ${esc(D.coupon)}</span>` : ''}${D.type === 'post' && D.kind !== 'Ưu đãi' && D.cta !== 'Không có nút' ? `<strong style="color:var(--hot)">${esc(D.cta)}</strong>` : ''}</div>`;
}
function intoPost(t) { const L = t.replace(/[*#]+/g, '').trim().split('\n'); D.title = L[0].replace(/^tiêu đề:\s*/i, '').slice(0, 58); D.body = L.slice(1).join('\n').replace(/^\s*nội dung:\s*/i, '').trim().slice(0, 1500); if (!D.body) { D.body = L[0]; D.title = ''; } }
const payload = () => ({ type: D.type, title: D.title, body: D.body, options: { kind: D.type === 'post' ? D.kind : '', cta: D.type === 'post' ? D.cta : '', url: D.url, coupon: D.coupon, start: D.start, end: D.end, price: +String(D.price).replace(/\D/g, '') || 0 }, media_ids: D.type === 'service' ? [] : D.anh.map(x => x.id) });
async function saveContent(mode, btn) {
  if (!D.title.trim() && !D.body.trim()) return toast('Bạn điền tiêu đề hoặc nội dung trước nhé.');
  if (!D.channels.length) return toast('Bạn chọn ít nhất một nơi đăng.');
  if (B.all && !D.others.length) return toast('Bạn chọn ít nhất một doanh nghiệp để đăng.');
  const cungLen = c => B.all ? D.channels.includes(c.platform) && D.others.includes(c.biz) : D.channels.includes(c.id);
  if (mode === 'now' && !B.sample && B.channels.some(c => cungLen(c) && c.connected && tuDong(c, D.type))) { const n = D.others.length, ai = B.all ? `${n} doanh nghiệp: ${B.ds.filter(d => D.others.includes(d.id)).map(d => d.name).join('; ')}` : `${B.name}${n ? ` và ${n} doanh nghiệp khác` : ''}`; if (!await ask(D.type === 'post' ? 'Đăng bài này?' : 'Thêm dịch vụ này?', `${D.type === 'post' ? 'Bài' : 'Dịch vụ'} sẽ hiện công khai trên ${[...new Set(B.channels.filter(cungLen).map(nameOf))].join(', ')} của ${ai}.`, 'Đăng ngay')) return; }
  await busy(btn, 'Đang gửi…', async () => {
    for (const x of D.anh) if (!x.id) x.id = (await api('media', 'POST', await (await fetch(x.src)).blob())).id;
    const plats = B.channels.filter(cungLen).map(c => c.platform), { id, ve, tat } = D, all = [];
    if (!B.all) all.push(...(await api('contents' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', { ...payload(), business_id: B.id, channels: D.channels, mode })).publications.map(p => ({ ...p, biz: B.name })));
    const others = mode === 'draft' && !B.all ? [] : D.others, body = payload(); 
    for (const o of others) { const name = S.businesses.find(b => b.id === o).name; try { const d = await api(`businesses/${o}/data`), ch = d.channels.filter(c => plats.includes(c.platform)).map(c => c.id); all.push(...(await api('contents', 'POST', { ...body, business_id: o, channels: ch, mode })).publications.map(p => ({ ...p, biz: name }))); } catch (e) { all.push({ biz: name, status: 'failed', error: e.message, chuaLuu: true }); } }
    if (B.all && all.every(p => p.chuaLuu)) throw new Error(all[0].error); // chưa lưu được ở đâu thì giữ nguyên bài đang soạn
    const bad = all.filter(p => ['failed', 'manual'].includes(p.status)); // có bài chưa lên thì sang Nội dung để thử lại
    O = null; F.tab = body.type; await openBiz(tat ? '' : B.id); D = null; go(ve && !bad.length ? ve : 'noi-dung');
    if (bad.length) dlg(`<h2>${bad.length === all.length ? 'Bài chưa lên' : `${all.length - bad.length}/${all.length} bài đã xong`}</h2><div class="list">${bad.map(p => `<div><h3>${esc(p.biz)}</h3><p class="m">${esc(p.error)}</p></div>`).join('')}</div><button data-a="close">Đóng</button>`);
    else toast(mode === 'draft' ? 'Đã lưu nháp.' : `Đã đăng ${all.length} bài. Xem link ở mục Nhật ký.`);
  });
}
async function syncAll(btn) {
  const C = trongXem().channels.filter(c => c.connected); if (!C.length) return toast('Chưa có kênh nào được kết nối.');
  await busy(btn, 'Đang cập nhật…', () => capNhat(C, btn));
}
/** Cập nhật lần lượt các kênh. Một kênh lỗi thì vẫn làm tiếp các kênh sau. */
export async function capNhat(C, btn) {
  const bad = []; for (const [i, c] of C.entries()) { btn.textContent = `Đang cập nhật ${i + 1}/${C.length}…`; try { await syncChannel(c.id); } catch (e) { bad.push(e.message); if (/kết nối/.test(e.message)) break; } }
  O = null; await refresh(); toast(bad.length ? `${bad.length} kênh chưa cập nhật được: ${bad[0]}` : 'Đã cập nhật xong.');
}
export async function syncChannel(id) { for (let i = 0; i < 400; i++) if (!(await api(`channels/${id}/sync`, 'POST', {})).more) return; }

const cntB = () => { const n = $$('[data-b]:checked').length, b = $('#sa'); if (b) { b.textContent = `Gửi ${n} câu trả lời`; b.disabled = !n; } };
/** Soạn mới. Có d thì chỉ chọn sẵn doanh nghiệp đó, màn hình vẫn ở Tất cả. */
const soanMoi = (type, d) => { D = B && blank(type, { ve: tuTrang(), ...(d && B.all && { others: [d.id] }) }); go('soan'); };
/** Sửa hay nhân bản một bài thì tạm mở doanh nghiệp của bài đó. tat = true thì xong việc quay về Tất cả. */
const moBai = async (id, lam) => { const c = B.contents.find(c => c.id === id), tat = !!B.all; if (tat) await openBiz(c.biz); D = { ...lam(c), tat }; go('soan'); };
export const actions = {
  async openbiz(v) { await openBiz(v); const w = waitCount(); if (w) { filterReviews({ st: 'cho' }); go('tuong-tac'); } else go(UI[0].pages[0].id); },
  mobai(v) { F.tab = v; go('noi-dung'); }, quaylai() { const v = F.ve; quenLoc(); go(v || 'tong-quan'); },
  syncall: (_, b) => syncAll(b), async contents() { const v = D?.ve; if (D?.tat && !B.all) await openBiz(''); go(v && trangNay() === 'soan' ? v : 'noi-dung'); }, themnk() { F.nkshow = (F.nkshow || 30) + 30; render(); },
  async sample(_, b) { await busy(b, 'Đang thêm…', async () => { const { id } = await api('sample', 'POST', {}); O = null; await refresh(id); toast('Đã thêm hai doanh nghiệp mẫu.'); }); },
  tab(v) { F.tab = v; render(); }, new: (_, b, d) => soanMoi('post', d), newitem: (_, b, d) => soanMoi('product', d), newdv: (_, b, d) => soanMoi('service', d),
  syncbiz: (_, b) => busy(b, 'Đang cập nhật…', async () => { const C = B.channels.filter(c => c.connected); if (!C.length) throw new Error('Hồ sơ này chưa kết nối tài khoản.'); await capNhat(C, b); }),
  baianh: v => moBai(v, c => blank('post', { title: c.title, body: c.body + (c.options.price ? `\n\nGiá: ${money(c.options.price)}` : ''), anh: anhCua(c).map(id => ({ id })) })),
  editc: v => moBai(v, c => fromContent(c, true)), dup: v => moBai(v, c => fromContent(c)),
  async delc(v, b) { const c = B.contents.find(c => c.id === v), ext = c.publications.some(p => p.external_id); if (!await ask('Xóa nội dung này?', ext ? 'Bài cũng bị gỡ khỏi nền tảng đã đăng. Không lấy lại được.' : 'Không lấy lại được.', 'Xóa')) return; await busy(b, 'Đang xóa…', async () => { await api('contents/' + v, 'DELETE'); await openBiz(B.id); render(); toast('Đã xóa.'); }); },
  async retry(v, b) { await busy(b, 'Đang đăng…', async () => { const r = await api(`publications/${v}/retry`, 'POST', {}); await openBiz(B.id); render(); toast(r.status === 'published' ? 'Đã đăng.' : r.error); }); },
  async done(v, b) { await busy(b, 'Đang lưu…', async () => { await api(`publications/${v}/done`, 'POST', {}); await openBiz(B.id); render(); }); },
  copyc(v) { const c = B.contents.find(c => c.id === v); copy([c.title, c.options.price ? money(c.options.price) : '', c.body].filter(Boolean).join('\n')); },
  openr(v) { F.open = v; list(); $('#rt').focus(); }, closer() { F.open = ''; list(); }, morer() { F.show += 20; list(); },
  async send(v, b) { const text = $('#rt').value.trim(); if (!text) return toast('Câu trả lời đang trống.'); await busy(b, 'Đang gửi…', async () => { await api(`interactions/${v}/reply`, 'POST', { text }); B.interactions.find(r => r.id === v).reply = text; F.open = ''; O = null; render(); toast('Đã gửi trả lời.'); }); },
  batch() {
    const L = waiting().filter(dungNen).slice(0, 40);
    dlg(`<h2>Trả lời hàng loạt</h2><p class="m">Câu trả lời đã soạn sẵn, bạn sửa được từng câu. Đánh giá từ 3 sao trở xuống để trống ô chọn vì nên đọc kỹ trước khi gửi.</p><div class="list">${L.map(r => `<div style="display:flex;gap:12px"><input type="checkbox" data-b="${r.id}" ${(r.rating ?? 0) > 3 ? 'checked' : ''} aria-label="Chọn ${esc(r.author)}"><div style="flex:1;display:grid;gap:6px"><div class="row"><h3>${esc(r.author)}</h3>${stars(r.rating)}</div>${B.all ? `<p class="m">${esc(cuaAi(r).name)}</p>` : ''}${r.body ? `<p class="m">${esc(r.body)}</p>` : ''}<textarea id="t${r.id}" rows="3" aria-label="Trả lời ${esc(r.author)}">${esc(template(r))}</textarea></div></div>`).join('')}</div><div class="row foot"><button class="go" data-a="sendall" id="sa"></button><button data-a="close">Hủy</button></div>`); cntB();
  },
  async sendall(_, b) {
    const L = $$('[data-b]:checked').map(x => [x.dataset.b, $('#t' + x.dataset.b).value.trim()]).filter(x => x[1]); let ok = 0, err = '';
    await busy(b, 'Đang gửi…', async () => { for (const [id, text] of L) { try { await api(`interactions/${id}/reply`, 'POST', { text }); B.interactions.find(r => r.id === id).reply = text; ok++; b.textContent = `Đã gửi ${ok}/${L.length}`; } catch (e) { err = e.message; if (/kết nối|mạng|hạn mức/.test(err)) break; } } });
    closeDlg(); O = null; render(); toast(err ? `Đã gửi ${ok}/${L.length}. ${err}` : `Đã trả lời ${ok} đánh giá.`);
  },
  topic(v) { D.topic = v; render(); }, noimg(v) { D.anh.splice(v, 1); render(); },
  kiemnk: (v, b) => busy(b, 'Đang hỏi…', async () => { const { tt } = await api('nhat-ky/' + v, 'POST', {}); await taiNK(); toast(TT[tt][0] + '.'); }),
  kiemhet: (_, b) => busy(b, 'Đang hỏi…', async () => { const L = nkXem().filter(m => m.xemDuoc && m.tt === 'cho').slice(0, 30); let len = 0; for (const [i, m] of L.entries()) { b.textContent = `Đang hỏi ${i + 1}/${L.length}…`; if ((await api('nhat-ky/' + m.id, 'POST', {})).tt === 'len') len++; } await taiNK(); toast(`Đã kiểm tra ${L.length} mục, ${len} mục đã hiện.`); }),
  async copyp(_, b) { if (!D.topic && !D.title) return toast('Bạn chọn chủ đề trước nhé.'); await busy(b, 'Đang soạn…', async () => copy((await api('ai', 'POST', { business_id: B.id || D.others[0] || B.ds[0].id, type: D.type, topic: D.topic || D.title, options: { kind: D.kind } })).prompt)); },
  usepaste() { const t = $('#paste').value; if (!t.trim()) return toast('Bạn dán kết quả vào ô trước nhé.'); D.paste = ''; intoPost(t); render(); toast('Đã đưa vào bài.'); },
  publish: (_, b) => saveContent('now', b), draft: (_, b) => saveContent('draft', b)
};
export const changes = {
  rst(v) { F.st = v; F.show = 10; }, rs(v) { F.star = v; F.show = 10; }, rch(v) { F.ch = v; F.show = 10; }, rdn(v) { F.dn = v; F.show = 10; },
  dtype(v) { D.type = v; }, dkind(v) { D.kind = v; if (v !== 'Tin cập nhật') D.title = D.title.slice(0, 58); }, dcta(v) { D.cta = v; }
};
Object.assign(changes, { nktt(v) { F.nktt = v; } });
export const inputs = { rq(v) { F.q = v; F.show = 10; list(); } };
export const files = { async dimg(fs) {
  const loi = [], thua = Math.max(0, fs.length - (ANH_TOI_DA - D.anh.length));
  for (const f of fs.slice(0, ANH_TOI_DA - D.anh.length)) {
    try { const c = await shrink(f, 1600); if (Math.min(c.width, c.height) < 250) throw new Error('Ảnh nhỏ quá, cần ít nhất 250 x 250 điểm.'); let q = .86, src; do { src = c.toDataURL('image/jpeg', q); q -= .14; } while (src.length > 1.7e6 && q > .3); D.anh.push({ src }); }
    catch (e) { loi.push(`${f.name}: ${e.message}`); }
  }
  if (loi.length || thua) toast([...loi, thua && `Mỗi bài tối đa ${ANH_TOI_DA} ảnh, đã bỏ bớt ${thua} ảnh.`].filter(Boolean).join(' '));
} };
export function onField(t) {
  const d = t.dataset;
  if (d.d) { D[d.d] = t.value; preview(); }
  else if (t.id === 'paste') D.paste = t.value;
  else if (d.b) cntB();
  else for (const [k, a] of [['pc', 'channels'], ['po', 'others']]) if (d[k]) D[a] = t.checked ? [...D[a], d[k]] : D[a].filter(x => x !== d[k]);
}
