// Các trang quản lý: Doanh nghiệp, Nền tảng & kết nối, Sao lưu, Cài đặt.
import { $, $$, esc, nf, at, empty, field, hero, sec, api, S, B, platform, toast, dlg, closeDlg, ask, busy, save, render, refresh, openBiz, docDN, dn, datDich } from './core.js';
import { resetOverview, syncChannel } from './pages-chung.js';
import { UI } from './nen-tang/index.js';

const X = {}; // dữ liệu của từng trang, tải khi mở
const need = (k, path) => { if (k in X) return true; X[k] = null; api(path).then(v => { X[k] = v; render(); }).catch(e => { delete X[k]; toast(e.message); }); return true; };
const again = async k => { for (const x of [].concat(k)) delete X[x]; render(); };

export const pages = {
  'doanh-nghiep'() {
    return hero('Doanh nghiệp', `<h1>${S.businesses.length} doanh nghiệp đang quản lý</h1><div class="row"><button class="go" data-a="addbiz">Thêm doanh nghiệp</button>${S.businesses.some(b => b.is_sample) ? '<button data-a="unsample">Xóa dữ liệu mẫu</button>' : '<button data-a="sample">Thêm dữ liệu mẫu</button>'}</div>`)
      + sec(`<div class="list">${S.businesses.filter(b => !B || B.all || b.id === B.id).map(b => `<div class="line"><div><h3>${esc(b.name)}</h3>${b.is_sample ? '<p class="m">Dữ liệu mẫu hư cấu</p>' : ''}</div><div class="row"><button data-a="editbiz" data-v="${b.id}">Sửa thông tin</button><button class="txt" data-a="delbiz" data-v="${b.id}">Xóa</button></div></div>`).join('') || empty('Chưa có doanh nghiệp nào.')}</div>`);
  },
  'ket-noi'() {
    need('conn', 'connections'); const C = X.conn || [];
    return hero('Nền tảng & kết nối', `<h1>${C.length ? 'Các tài khoản đã kết nối' : 'Kết nối tài khoản để lấy dữ liệu thật'}</h1><p class="m">Phần mềm nối thẳng tới nền tảng bằng quyền bạn cấp, không qua bên trung gian. Google cho mỗi phiên khoảng một giờ, hết thì phần mềm mời bạn nối lại.</p>`)
      + sec(S.platforms.map(p => { const L = C.filter(c => c.purpose === p.id); return `<div><div class="row sp"><h2>${esc(p.name)}</h2>${p.ready ? `<button class="go" data-a="connect" data-v="${p.id}">${L.length ? 'Thêm tài khoản' : 'Kết nối ' + esc(p.providerName)}</button>` : ''}</div><div class="list">${!p.ready ? empty('Phần mềm chưa cài mã Google nên chưa kết nối được. Bạn vẫn dùng thử bằng dữ liệu mẫu, hoặc thêm doanh nghiệp bằng tay.') : L.map(c => `<div class="line"><div><h3>${esc(c.label)}</h3><p class="m">${c.channels} hồ sơ đang dùng${c.status === 'ok' ? '' : ', phiên đã hết, dùng tới sẽ mời nối lại'}</p></div><div class="row"><button data-a="choose" data-v="${c.id}">Chọn hồ sơ</button><button class="txt" data-a="unlink" data-v="${c.id}">Ngắt</button></div></div>`).join('') || empty(X.conn ? 'Chưa có tài khoản nào.' : 'Đang tải…')}</div></div>`; }).join(''))
      + sec('<h2>Làm được gì trên Google Maps</h2><div class="list">' + [['Trả lời đánh giá', 1], ['Bài đăng: tin, ưu đãi, sự kiện, có nhiều ảnh', 1], ['Số liệu theo tháng', 1], ['Sửa mô tả, số điện thoại, website', 1], ['Danh mục phụ, giờ ngày lễ', 1], ['Thêm dịch vụ', 1], ['Thêm ảnh, video vào hồ sơ', 1], ['Gắn video vào bài đăng', 0], ['Sản phẩm', 0], ['Tên, địa chỉ, danh mục chính, giờ mở cửa', 0], ['Số liệu đối thủ', 0]].map(([t, a]) => `<div class="line" style="grid-template-columns:minmax(0,1fr) auto"><span>${t}</span><span class="tag ${a ? 'ok' : 'hot'}">${a ? 'Tự động' : 'Làm tay'}</span></div>`).join('') + '</div><p class="m">Google không cho phần mềm đăng sản phẩm hay lấy số liệu của người khác.</p>', true);
  },
  'sao-luu'() {
    need('bk', 'backup'); const b = X.bk; if (b?.status === 'ok') need('files', 'backup/files');
    return hero('Sao lưu', `<h1>${!b ? 'Đang tải…' : !b.connected ? 'Chưa sao lưu sang Google Drive' : b.error ? 'Lần sao lưu gần nhất chưa thành công' : b.at ? `Sao lưu gần nhất lúc ${at(b.at)}` : 'Chưa có bản sao lưu nào'}</h1><p class="m">Dữ liệu nằm trong trình duyệt của máy này. Mỗi ngày, khi bạn đang mở phần mềm và Google còn phiên, phần mềm tự chép một bản sang Drive của bạn và giữ 30 bản gần nhất. Sang máy khác, bạn kết nối cùng Drive rồi bấm Khôi phục. Phần mềm chỉ thấy các tệp do nó tạo, không xem được tệp khác trong Drive.</p>
${b?.error ? `<p>${esc(b.error)}</p>` : ''}<div class="row">${b?.connected ? `<button class="go" data-a="bknow">Sao lưu ngay</button>${b.folder ? `<a class="btn" target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${esc(b.folder)}">Mở thư mục</a>` : ''}` : b?.ready ? '<button class="go" data-a="connect" data-v="backup">Kết nối Google Drive</button>' : ''}<button data-a="bkfile">Tải tệp về máy</button></div>`)
      + (b?.connected ? sec(`<h2>Các bản đã lưu</h2><div class="list">${b.status !== 'ok' ? '<button style="justify-self:start" data-a="reconnect">Xem các bản đã lưu</button>' : !X.files ? empty('Đang tải…') : X.files.map(f => `<div class="line"><div><h3>${at(f.createdTime)}</h3><p class="m">${nf(Math.max(1, f.size / 1024))} KB</p></div><button data-a="restore" data-v="${esc(f.id)}">Khôi phục</button></div>`).join('') || empty('Chưa có bản nào.')}</div><p class="m">Tài khoản: ${esc(b.label)}</p><div class="row"><button class="txt" data-a="bkoff">Ngắt Google Drive</button></div>`) : '')
      + sec('<h2>Khôi phục từ tệp trên máy</h2><label>Chọn tệp sao lưu<input type="file" accept=".json,application/json" id="rfile" data-f="rfile"></label><p class="m">Bản sao lưu có thông tin doanh nghiệp, đánh giá, bài đăng, số liệu và cài đặt. Ảnh trong bài nháp và phiên đăng nhập không nằm trong tệp.</p>', true);
  },
  'cai-dat'() {
    return hero('Cài đặt', `<h1>Tên phần mềm và chữ ký</h1><p class="m">Cài đặt và dữ liệu nằm trong trình duyệt của máy này, mỗi người dùng một bản riêng.</p>`)
      + sec(`<form class="form" data-form="ws" style="max-width:560px">${field('sapp', 'Tên phần mềm', S.workspace.app_name, 'maxlength="24" required')}${field('ssign', 'Chữ ký cuối câu trả lời đánh giá', S.workspace.signature, 'maxlength="80" placeholder="Ví dụ: Quản lý cửa hàng"')}<button class="go" style="justify-self:start">Lưu</button></form>`)
      + sec('<h2>Tạo lối tắt trên điện thoại</h2><div class="list"><div><h3>iPhone</h3><p class="m">Mở trang này bằng Safari, bấm nút Chia sẻ, chọn “Thêm vào MH chính”.</p></div><div><h3>Android</h3><p class="m">Mở bằng Chrome, bấm nút ba chấm, chọn “Thêm vào màn hình chính”.</p></div></div>', true);
  }
};

async function editDlg(id) {
  let b = { id: '', name: '', info: { cat: '', cats2: [], addr: '', phone: '', web: '', hours: '', holiday: false, desc: '', topics: ['Giới thiệu doanh nghiệp', 'Giới thiệu một sản phẩm', 'Lịch nghỉ dịp lễ'] } }, live = [];
  if (id) { b = B?.id === id ? B : await docDN(id); datDich(b); live = b.channels.filter(c => c.connected); }
  const c = b.info, free = new Set(live.flatMap(x => platform(x.platform).editable)), ro = k => live.length && !free.has(k) ? 'readonly' : '';
  dlg(`<h2>${id ? 'Sửa thông tin' : 'Thêm doanh nghiệp'}</h2>${live.length ? '<p class="m">Hồ sơ này đã kết nối. Mô tả, số điện thoại và website khi lưu sẽ gửi lên nền tảng. Các ô mờ thì bạn sửa trên nền tảng hoặc bằng nút bên dưới, phần mềm tự lấy về.</p><div class="row">' + UI.filter(u => live.some(c => c.platform === u.id)).flatMap(u => u.nutSua || []).map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('') + '</div>' : ''}<form class="form" data-form="biz" data-v="${esc(id || '')}">${field('cname', 'Tên', b.name, `required maxlength="120" ${ro('name')}`)}<div class="pair">${field('ccat', 'Danh mục chính', c.cat, ro('cat'))}${field('ccat2', 'Danh mục phụ (cách nhau bằng dấu phẩy)', c.cats2.join(', '), ro('cats2'))}</div>${field('caddr', 'Địa chỉ', c.addr, ro('addr'))}<div class="pair">${field('cphone', 'Số điện thoại', c.phone, 'inputmode="tel" ' + ro('phone'))}${field('cweb', 'Website', c.web, 'inputmode="url" placeholder="https://" ' + ro('web'))}</div>${field('chours', 'Giờ mở cửa', c.hours, ro('hours'))}<label class="pick"><input type="checkbox" id="chol" ${c.holiday ? 'checked' : ''} ${live.length ? 'disabled' : ''}><span>Đã đặt giờ cho ngày lễ sắp tới</span></label><label>Mô tả<textarea id="cdesc" rows="6" maxlength="750" ${ro('desc')}>${esc(c.desc)}</textarea></label><label>Chủ đề hay viết bài (mỗi dòng một chủ đề)<textarea id="ctopics" rows="4">${esc(c.topics.join('\n'))}</textarea></label><div class="row foot"><button class="go">Lưu</button><button type="button" data-a="close">Hủy</button></div></form>`);
}
/** Đọc tệp sao lưu, cho xem trong đó có gì rồi mới hỏi khôi phục. */
async function restoreText(text) {
  const n = await api('restore/xem', 'POST', text);
  if (!await ask('Khôi phục dữ liệu?', `Bản này lưu lúc ${at(n.at)}, có ${n.businesses} doanh nghiệp, ${nf(n.interactions)} đánh giá và ${n.contents} nội dung.\n\nDữ liệu đang có trong phần mềm sẽ được thay bằng bản này. ${X.bk?.connected ? 'Phần mềm lưu bản hiện tại sang Google Drive trước khi thay.' : 'Bạn nên bấm "Tải tệp về máy" trước để giữ bản hiện tại.'}`, 'Khôi phục')) return;
  toast('Đang khôi phục…'); if (X.bk?.connected) await api('backup', 'POST', {});
  await api('restore', 'POST', text); resetOverview(); await refresh(); await again(['bk', 'files']); toast('Đã khôi phục xong.');
}
const g = id => $('#' + id).value.trim();

export const actions = {
  addbiz: () => editDlg(''), editbiz: (v, b) => busy(null, '', () => editDlg(v || dn().id)),
  async delbiz(v, b) { const x = S.businesses.find(s => s.id === v); if (await ask(`Xóa ${x.name}?`, 'Đánh giá, bài đăng và số liệu của doanh nghiệp này trong phần mềm sẽ mất. Hồ sơ trên Google không bị ảnh hưởng.', 'Xóa')) await busy(b, 'Đang xóa…', async () => { await api('businesses/' + v, 'DELETE'); resetOverview(); await refresh(); toast('Đã xóa.'); }); },
  unsample: (_, b) => busy(b, 'Đang xóa…', async () => { await api('sample', 'DELETE'); resetOverview(); await refresh(); toast('Đã xóa dữ liệu mẫu.'); }),
  choose: (v, b) => busy(b, 'Đang tìm hồ sơ…', async () => {
    const L = await api(`connections/${v}/channels`);
    dlg(`<h2>Chọn hồ sơ để quản lý</h2><form class="form" data-form="choose" data-v="${v}">${L.map((x, i) => `<label class="pick"><input type="checkbox" data-ext="${esc(x.externalId)}" ${x.used ? 'checked disabled' : ''}><span>${esc(x.name)}<span class="m">${x.by ? 'Đã có từ ' + esc(x.by) : x.used ? 'Đang quản lý' : esc(x.note)}</span></span></label>`).join('') || empty('Tài khoản này chưa quản lý hồ sơ nào.')}${L.length && L.every(x => x.used) ? '<p class="m">Mọi hồ sơ của tài khoản này đã có trong phần mềm.</p>' : ''}<div class="row foot">${L.some(x => !x.used) ? '<button class="go">Thêm vào phần mềm</button><button type="button" data-a="close">Hủy</button>' : '<button type="button" class="go" data-a="close">Đóng</button>'}</div></form>`);
  }),
  async unlink(v, b) { const c = X.conn.find(c => c.id === v); if (await ask(`Ngắt ${c.label}?`, 'Dữ liệu đã lấy về vẫn còn. Muốn trả lời hay đăng bài tiếp thì bạn kết nối lại.', 'Ngắt')) await busy(b, 'Đang ngắt…', async () => { await api('connections/' + v, 'DELETE'); resetOverview(); if (B) await openBiz(B.id); await again('conn'); }); },
  connect: (v, b) => busy(b, 'Đang mở Google…', async () => { const { id } = await api('connect/' + v, 'POST', {}); await again(['conn', 'bk', 'files']); toast('Đã kết nối.'); if (v !== 'backup') { await loadConn(); await actions.choose(id); } }),
  reconnect: (_, b) => busy(b, 'Đang mở Google…', async () => { await api('connect/backup', 'POST', { email: X.bk.label }); await again(['bk', 'files']); }),
  bknow: (_, b) => busy(b, 'Đang sao lưu…', async () => { try { await api('backup', 'POST', {}); toast('Đã sao lưu sang Google Drive.'); } finally { await loadWs(); await again(['bk', 'files']); } }),
  bkfile: (_, b) => busy(b, 'Đang chuẩn bị…', async () => save(new Blob([await api('backup/download')], { type: 'application/json' }), `sao-luu-${new Date().toISOString().slice(0, 10)}.json`)),
  async bkoff(_, b) { if (await ask('Ngắt Google Drive?', 'Phần mềm sẽ ngừng sao lưu tự động. Các bản đã lưu vẫn nằm trong Drive của bạn.', 'Ngắt')) await busy(b, 'Đang ngắt…', async () => { await api('backup', 'DELETE'); await again(['bk', 'files']); }); },
  restore: (v, b) => busy(b, 'Đang đọc…', async () => restoreText(await api('backup/files/' + v))),
};
const loadConn = async () => { X.conn = await api('connections'); render(); };
export const quenSaoLuu = () => { delete X.bk; delete X.files; if (location.hash === '#sao-luu') render(); };
const loadWs = async () => { S.workspace = (await api('session')).workspace; };
export const files = { rfile: async f => restoreText(await f.text()) };
export const forms = {
  biz: (_, b, f) => busy(b, 'Đang lưu…', async () => {
    const v = f.dataset.v, x = { name: g('cname'), cat: g('ccat'), cats2: g('ccat2').split(',').map(s => s.trim()).filter(Boolean), addr: g('caddr'), phone: g('cphone'), web: g('cweb'), hours: g('chours'), holiday: $('#chol').checked, desc: g('cdesc'), topics: g('ctopics').split('\n').map(s => s.trim()).filter(Boolean) };
    const r = await api('businesses' + (v ? '/' + v : ''), v ? 'PUT' : 'POST', x); closeDlg(); resetOverview(); await refresh(); toast('Đã lưu thông tin.');
  }),
  choose: (_, b, f) => busy(b, 'Đang thêm…', async () => {
    const items = $$('[data-ext]:checked:not(:disabled)').map(x => x.dataset.ext); if (!items.length) return toast('Bạn chọn ít nhất một hồ sơ.');
    const { ids } = await api(`connections/${f.dataset.v}/channels`, 'POST', { items }); let bad = '';
    for (const [i, id] of ids.entries()) { b.textContent = `Đang lấy dữ liệu ${i + 1}/${ids.length}…`; try { await syncChannel(id); } catch (e) { bad = e.message; } }
    closeDlg(); resetOverview(); await refresh(); await again('conn'); toast(bad || `Đã thêm ${ids.length} hồ sơ.`);
  }),
  ws: (_, b) => busy(b, 'Đang lưu…', async () => { await api('workspace', 'PUT', { app_name: g('sapp'), signature: g('ssign') }); await refresh(); toast('Đã lưu.'); })
};
