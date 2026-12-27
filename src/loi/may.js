// Bộ máy của phần mềm, chạy ngay trong trình duyệt. Giao diện gọi goi('đường dẫn', 'cách gọi', dữ liệu).
// Phần này chỉ gọi hợp đồng của nền tảng, không biết nền tảng nào cụ thể.
import { Fail, now, newId, DRIVE, anhCua } from './chung.js';
import * as nk from './nhat-ky.js';
import * as kho from './kho.js';
import * as gg from './google.js';
import * as drive from './drive.js';
import * as saoLuu from './sao-luu.js';
import { gopTrung } from './gop.js';
import { duLieuMau } from './mau.js';
import { contentPrompt } from './cau-lenh.js';
import { nenTang } from '../nen-tang/index.js';

const str = (v, max, name, need) => { const s = String(v ?? '').trim(); if (need && !s) throw new Fail(`Bạn chưa điền ${name}.`); if (s.length > max) throw new Fail(`${name[0].toUpperCase() + name.slice(1)} dài quá ${max} ký tự.`); return s; };
const num = (v, m) => Math.min(m, Math.max(0, +v || 0)), list = (v, n, max, name) => (Array.isArray(v) ? v : []).slice(0, n).map(x => str(x, max, name)).filter(Boolean);
const P = id => { const p = nenTang.find(p => p.id === id); if (!p) throw new Fail('Không có nền tảng này.'); return p; };
const TYPES = ['post', 'product', 'service'], GIU = 30;

const tatCaDN = async () => (await kho.tatCa('dn:')).sort((a, b) => a.is_sample - b.is_sample || a.name.localeCompare(b.name, 'vi'));
const dn = async id => { const d = await kho.doc('dn:' + id); if (!d) throw new Fail('Không tìm thấy doanh nghiệp này.'); return d; };
/** Tìm doanh nghiệp đang chứa một mục nào đó. */
const tim = async (chon, loi) => { for (const d of await kho.tatCa('dn:')) { const x = chon(d); if (x) return { d, x }; } throw new Fail(loi); };
const kenhCua = id => tim(d => d.channels.find(c => c.id === id), 'Không tìm thấy kênh này.');
const baiCua = id => tim(d => d.contents.find(c => c.id === id), 'Không tìm thấy nội dung này.');

/* Phiên Google */
const quyenCua = (c, email) => [...new Set(c.connections.filter(k => k.label === email).flatMap(k => k.purpose === 'backup' ? [DRIVE] : [...P(k.purpose).scopes, ...(P(k.purpose).xinThem || [])]))];
async function phien(connId, scopes, im) {
  const c = await kho.chung(), k = c.connections.find(k => k.id === connId); if (!k) throw new Fail('Kênh này chưa kết nối tài khoản.');
  return gg.phienCua(k.label, scopes, [...new Set([...quyenCua(c, k.label), ...scopes])], im);
}
/** Làm một việc cần phiên Google. Nếu Google báo phiên hỏng thì quên phiên đó, để lần sau hỏi nối lại. */
async function voi(connId, scopes, viec, im) {
  const t = await phien(connId, scopes, im);
  try { return await viec(t); } catch (e) { if (e.hetPhien) { const k = (await kho.chung()).connections.find(k => k.id === connId); if (k) gg.quen(k.label); } throw e; }
}

const R = []; const on = (m, path, fn) => R.push({ m, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/?]+)') + '$'), fn });

on('GET', 'session', async () => {
  const c = await kho.chung(), ds = await tatCaDN();
  return { workspace: { app_name: c.app_name, signature: c.signature, backup_error: c.backup?.error }, platforms: nenTang.map(p => ({ id: p.id, name: p.name, ready: gg.daCai(), providerName: 'Google', contentTypes: p.contentTypes, tuDong: p.contentTypes.filter(type => !p.manualReason({ type })), editable: p.editable || [] })), businesses: ds.map(b => ({ id: b.id, name: b.name, is_sample: b.is_sample })) };
});
on('PUT', 'workspace', ({ body }) => { const a = str(body.app_name, 24, 'tên phần mềm', true), b = str(body.signature, 80, 'chữ ký'); return kho.suaChung(c => { c.app_name = a; c.signature = b; }); });

on('GET', 'overview', async () => {
  const ds = await tatCaDN(), channels = [], todo = [];
  for (const d of ds) {
    for (const c of d.channels) { const r = c.interactions.filter(i => i.rating); channels.push({ id: c.id, business_id: d.id, platform: c.platform, connected: !!c.connection_id, synced_at: c.synced_at, sync_error: c.sync_error, count: c.interactions.length, waiting: c.interactions.filter(i => !i.reply).length, rating: r.length ? r.reduce((s, i) => s + i.rating, 0) / r.length : null }); }
    for (const c of d.contents) for (const p of c.publications) if (['failed', 'manual', 'draft'].includes(p.status)) todo.push({ id: c.id, business_id: d.id, business: d.name, title: c.title, type: c.type, status: p.status, error: p.error, platform: d.channels.find(k => k.id === p.channel_id)?.platform, connected: !!d.channels.find(k => k.id === p.channel_id)?.connection_id });
  }
  return { businesses: ds.map(b => ({ id: b.id, name: b.name, is_sample: b.is_sample })), channels, todo };
});

/* Doanh nghiệp và kênh */
const infoOf = b => ({ cat: str(b.cat, 100, 'danh mục'), cats2: list(b.cats2, 9, 100, 'danh mục phụ'), addr: str(b.addr, 300, 'địa chỉ'), phone: str(b.phone, 40, 'số điện thoại'), web: str(b.web, 300, 'website'), hours: str(b.hours, 1000, 'giờ mở cửa'), holiday: !!b.holiday, desc: str(b.desc, 750, 'mô tả'), topics: list(b.topics, 12, 80, 'chủ đề') });
const kenhMoi = (platform, o) => ({ id: newId(), platform, connection_id: null, external_id: null, data: {}, sync_state: {}, synced_at: null, sync_error: null, metrics: {}, interactions: [], scores: [], ...o });
const dnMoi = (name, info, channels) => ({ id: newId(), name, info, is_sample: false, created_at: now(), channels, contents: [], competitors: [], nhat_ky: [] });
on('POST', 'businesses', async ({ body }) => { const d = dnMoi(str(body.name, 120, 'tên doanh nghiệp', true), infoOf(body), nenTang.map(p => kenhMoi(p.id))); await kho.ghi('dn:' + d.id, d); return { id: d.id }; });
on('PUT', 'businesses/:id', async ({ id, body }) => {
  const d = await dn(id), next = infoOf(body), noi = d.channels.filter(c => c.connection_id);
  if (!noi.length) { const name = str(body.name, 120, 'tên doanh nghiệp', true); return kho.suaDN(id, d => { d.name = name; Object.assign(d.info, next); }); }
  const giu = { topics: next.topics }; // hồ sơ đã kết nối: nền tảng là bản gốc, chỉ sửa được các mục nền tảng cho phép
  for (const c of noi) { const p = P(c.platform), ch = {}; for (const k of p.editable || []) if (next[k] !== (d.info[k] || '')) ch[k] = giu[k] = next[k]; if (Object.keys(ch).length) await voi(c.connection_id, p.scopes, t => p.updateInfo({ channel: c, token: t, changes: ch })), await nk.ghi(id, { loai: 'thong-tin', ten: Object.keys(ch).map(k => ({ desc: 'Mô tả', phone: 'Số điện thoại', web: 'Website' })[k] || k).join(', '), channel_id: c.id, link: p.linkXem(c) }); }
  await kho.suaDN(id, d => { Object.assign(d.info, giu); });
});
on('DELETE', 'businesses/:id', async ({ id }) => { await kho.xoa('dn:' + id); await donAnh(); });
on('POST', 'sample', async () => { if ((await kho.tatCa('dn:')).some(d => d.is_sample)) throw new Fail('Dữ liệu mẫu đã có sẵn.'); const L = duLieuMau(); for (const d of L) await kho.ghi('dn:' + d.id, d); return { id: L[0].id }; });
on('DELETE', 'sample', async () => { for (const d of await kho.tatCa('dn:')) if (d.is_sample) await kho.xoa('dn:' + d.id); await donAnh(); });
/** Mọi thứ của một doanh nghiệp, sắp sẵn cho giao diện. */
on('GET', 'businesses/:id/data', async ({ id }) => {
  const d = await dn(id), metrics = [];
  for (const c of d.channels) for (const [metric, v] of Object.entries(c.metrics)) { const M = {}; for (const [n, x] of Object.entries(v)) { const m = M[n.slice(0, 7)] ??= { channel_id: c.id, metric, month: n.slice(0, 7), value: 0, last: '' }; m.value += x; if (n > m.last) m.last = n; } metrics.push(...Object.values(M)); }
  return {
    business: { id, name: d.name, info: d.info, is_sample: d.is_sample }, metrics, competitors: d.competitors,
    channels: d.channels.map(c => ({ id: c.id, platform: c.platform, data: c.data, synced_at: c.synced_at, sync_error: c.sync_error, connected: !!c.connection_id })),
    contents: [...d.contents].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    interactions: d.channels.flatMap(c => c.interactions.map(i => ({ ...i, channel_id: c.id }))).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    scores: d.channels.flatMap(c => c.scores.map(s => ({ ...s, channel_id: c.id }))).sort((a, b) => b.day.localeCompare(a.day))
  };
});
on('PUT', 'channels/:id/data', async ({ id, body }) => { const link = str(body.reviewLink, 500, 'link đánh giá'); if (link && !/^https:\/\/\S+$/.test(link)) throw new Fail('Link phải bắt đầu bằng https://'); const { d } = await kenhCua(id); await kho.suaDN(d.id, d => { d.channels.find(c => c.id === id).data.reviewLink = link; }); });
/** Số sản phẩm đang có trên nền tảng, do người dùng tự đếm. luc là lúc khai. */
on('PUT', 'channels/:id/san-pham', async ({ id, body }) => { const { d } = await kenhCua(id); await kho.suaDN(d.id, d => { d.channels.find(c => c.id === id).data.sanPham = { n: Math.round(num(body.n, 1e4)), luc: now() }; }); });
on('POST', 'channels/:id/score', async ({ id, body }) => { const { d } = await kenhCua(id), day = now(7 * 36e5).slice(0, 10); await kho.suaDN(d.id, d => { const c = d.channels.find(c => c.id === id); c.scores = [...c.scores.filter(s => s.day !== day), { day, total: Math.round(num(body.total, 100)) }]; }); });
on('POST', 'businesses/:id/competitors', async ({ id, body }) => { const x = { id: newId(), platform: P(body.platform).id, data: { name: str(body.name, 120, 'tên đối thủ', true), star: num(body.star, 5), n: num(body.n, 1e7), fresh: num(body.fresh, 1e6), photos: num(body.photos, 1e6), posts: num(body.posts, 1e5), km: num(body.km, 2e4) } }; await kho.suaDN(id, d => { d.competitors.push(x); }); });
on('DELETE', 'competitors/:id', async ({ id }) => { const { d } = await tim(d => d.competitors.find(c => c.id === id), 'Không tìm thấy đối thủ này.'); await kho.suaDN(d.id, d => { d.competitors = d.competitors.filter(c => c.id !== id); }); });

/** Lấy dữ liệu một bước. Trả về more = true nếu còn phần tiếp theo. Hai thẻ trình duyệt không cùng lấy một kênh. */
on('POST', 'channels/:id/sync', ({ id }) => navigator.locks.request('ghim-viet-dong-bo-' + id, { ifAvailable: true }, async khoa => {
  if (!khoa) throw new Fail('Kênh này đang được cập nhật ở thẻ khác.');
  const { d, x: ch } = await kenhCua(id), p = P(ch.platform), at = now(), sua = fn => kho.suaDN(d.id, d => fn(d.channels.find(c => c.id === id), d));
  if (d.is_sample) return { more: false };
  try {
    const r = await voi(ch.connection_id, p.scopes, t => p.sync({ channel: ch, token: t, state: ch.sync_state, now: at }));
    await sua((c, d) => {
      if (r.name) { d.name = r.name; Object.assign(d.info, r.info); }
      const cu = new Map(c.interactions.map(i => [i.external_id, i]));
      for (const n of r.interactions || []) {
        const o = cu.get(n.external_id), moi = o?.replied_at > now(-6e5); // câu vừa trả lời trong phần mềm: Google có thể chưa kịp trả về
        cu.set(n.external_id, { ...n, id: o?.id || newId(), ...(moi && { reply: o.reply, replied_at: o.replied_at }), thay: at });
      }
      c.interactions = [...cu.values()]; if (r.removeUnseenSince) c.interactions = c.interactions.filter(i => i.thay >= r.removeUnseenSince);
      for (const m of r.metrics || []) (c.metrics[m.metric] ??= {})[m.day] = m.value;
      Object.assign(c.data, r.data); c.sync_state = r.state || {}; c.sync_error = r.note || null; if (!r.more) c.synced_at = at;
    });
    return { more: !!r.more };
  } catch (e) {
    await sua(c => { c.sync_error = e instanceof Fail ? e.message : 'Lỗi không xác định khi cập nhật.'; if (c.synced_at) c.sync_state = {}; }).catch(() => {});
    throw e;
  }
}));

on('POST', 'interactions/:id/reply', async ({ id, body }) => {
  const text = str(body.text, 4000, 'câu trả lời', true), { d, x: { c, i } } = await tim(d => { for (const c of d.channels) { const i = c.interactions.find(i => i.id === id); if (i) return { c, i }; } }, 'Không tìm thấy đánh giá này.');
  const p = P(c.platform); let gui; if (!d.is_sample) gui = await voi(c.connection_id, p.scopes, t => p.reply({ channel: c, token: t, interaction: i, text }));
  await kho.suaDN(d.id, d => { for (const c of d.channels) for (const i of c.interactions) if (i.id === id) { i.reply = text; i.replied_at = now(); } });
  if (gui) await nk.ghi(d.id, { loai: 'tra-loi', ten: `${i.author}: ${text}`.slice(0, 200), channel_id: c.id, ...gui });
});

/* Nội dung */
const suaPub = (dnId, id, fn) => kho.suaDN(dnId, d => { for (const c of d.contents) for (const p of c.publications) if (p.id === id) return fn(p, c, d); throw new Fail('Không tìm thấy bài này.'); });
/** Đưa các ảnh lên Drive của người dùng rồi gọi fn với link công khai của chúng. Chỉ thử dạng link khác khi nền tảng chắc chắn chưa nhận. */
async function quaLink(ch, tep, fn) {
  const links = await voi(ch.connection_id, [DRIVE], async t => { const f = await drive.thuMuc(t, 'anh', 'Ghim Việt - ảnh đăng bài'), L = []; for (const x of tep) L.push(await drive.anhCongKhai(t, f, x.ten, x.anh)); return L; });
  for (const i of links[0].keys()) { try { return await fn(links.map(l => l[i])); } catch (e) { if (!e.sai || i === links[0].length - 1) throw e; } }
}
const kenhNoi = async id => { const { d, x: c } = await kenhCua(id); if (d.is_sample) throw new Fail('Doanh nghiệp mẫu không gửi gì lên Google được.'); if (!c.connection_id) throw new Fail('Hồ sơ này chưa kết nối tài khoản.'); return { d, c, p: P(c.platform) }; };
/** Thêm một ảnh hoặc video vào hồ sơ. body là tệp, ten là tên tệp. */
on('POST', 'channels/:id/media/:ten', async ({ id, ten, body }) => {
  const { d, c, p } = await kenhNoi(id), video = body.type.startsWith('video/'); if (!p.themTep) throw new Fail('Nền tảng này chưa thêm ảnh, video từ phần mềm được.');
  const m = { loai: video ? 'video' : 'anh', ten: decodeURIComponent(ten).slice(0, 100), channel_id: id };
  let r; try { r = await voi(c.connection_id, p.scopes, t => p.themTep({ channel: c, token: t, tep: body })); } catch (e) { await nk.ghi(d.id, { ...m, tt: 'loi', ghi: e.message }); throw e; }
  await kho.suaDN(d.id, d => { const k = d.channels.find(k => k.id === id); k.data.photos = (k.data.photos || 0) + 1; }); await nk.ghi(d.id, { ...m, ...r });
});
/** Việc riêng của từng nền tảng, khai trong mục viec của phần nối. */
on('POST', 'channels/:id/viec/:ten', async ({ id, ten, body }) => {
  const { d, c, p } = await kenhNoi(id); if (!Object.hasOwn(p.viec || {}, ten)) throw new Fail('Nền tảng này không có việc đó.');
  const r = await voi(c.connection_id, p.scopes, t => p.viec[ten]({ channel: c, token: t, info: d.info, body }));
  if (r.luu) await kho.suaDN(d.id, d => { Object.assign(d.info, r.luu.info); Object.assign(d.channels.find(k => k.id === id).data, r.luu.data); });
  if (r.nhat) await nk.ghi(d.id, { ...r.nhat, ten: r.nhat.ten.slice(0, 200), channel_id: id, link: p.linkXem(c) });
  return r.ra;
});

/** Đăng một bài đã được giữ chỗ (status = publishing). Không bao giờ tự đăng lại. */
async function dang(dnId, id) {
  const d = await dn(dnId), c = d.contents.find(c => c.publications.some(p => p.id === id)), pub = c.publications.find(p => p.id === id), ch = d.channels.find(k => k.id === pub.channel_id), p = P(ch.platform);
  const xong = (status, error = null, ext = null) => suaPub(dnId, id, x => { Object.assign(x, { status, error, external_id: ext, published_at: status === 'published' ? now() : null }); delete x.giu; return { ...x }; });
  if (d.is_sample) return xong('published');
  const why = p.manualReason(c); if (why) return xong('manual', why);
  if (!ch.connection_id) return xong('manual', 'Kênh này chưa kết nối tài khoản nên bạn cần đăng tay.');
  const m = { loai: c.type === 'service' ? 'dich-vu' : 'bai', ten: c.title || c.body.slice(0, 80), channel_id: ch.id };
  try {
    p.validate(c, d.info); const gui = mediaUrls => voi(ch.connection_id, p.scopes, t => p.publish({ channel: ch, token: t, content: c, info: d.info, mediaUrls })), ids = c.type === 'post' ? anhCua(c) : [], tep = [];
    for (const id of ids) { const anh = await kho.doc('anh:' + id); if (!anh) throw new Fail('Ảnh của bài không có trên máy này. Bạn bấm Sửa để chọn lại ảnh.'); tep.push({ ten: id + '.jpg', anh }); }
    const r = tep.length ? await quaLink(ch, tep, gui) : await gui([]), x = await xong('published', null, r.externalId);
    await nk.ghi(dnId, { ...m, ref: r.externalId, link: r.link || '', tt: r.tt || 'cho', ghi: r.ghi || '' }); return x;
  } catch (e) {
    if (!(e instanceof Fail)) console.error('Đăng bài', e);
    const loi = (e instanceof Fail ? e.message : 'Lỗi không xác định.') + (e.unsure ? ' Bài có thể đã lên, bạn kiểm tra trên nền tảng trước khi thử lại.' : '');
    await nk.ghi(dnId, { ...m, tt: 'loi', ghi: loi, link: p.linkXem?.(ch) || '' }); return xong('failed', loi);
  }
}
async function luuBai(body, id) {
  const cu = id && await baiCua(id), dnId = cu ? cu.d.id : String(body.business_id), d = cu ? cu.d : await dn(dnId), o = body.options || {};
  if (!TYPES.includes(body.type)) throw new Fail('Loại nội dung không đúng.');
  const c = { id: id || newId(), type: body.type, title: str(body.title, 120, 'tiêu đề'), body: str(body.body, 5000, 'nội dung'), options: { kind: str(o.kind, 30, 'kiểu bài'), cta: str(o.cta, 30, 'nút'), url: str(o.url, 500, 'link'), coupon: str(o.coupon, 58, 'mã giảm giá'), start: str(o.start, 10, 'ngày'), end: str(o.end, 10, 'ngày'), price: Math.round(num(o.price, 1e12)) }, media_ids: list(body.media_ids, 10, 64, 'ảnh'), created_at: cu ? cu.x.created_at : now() };
  if (!c.title && !c.body) throw new Fail('Bạn điền tiêu đề hoặc nội dung trước nhé.');
  const chans = d.channels.filter(k => (body.channels || []).includes(k.id)), ngay = body.mode === 'now'; if (!chans.length) throw new Fail('Bạn chọn ít nhất một nơi đăng.');
  if (ngay && !d.is_sample) for (const k of chans) { const p = P(k.platform); if (!p.manualReason(c)) p.validate(c, d.info); }
  c.publications = chans.map(k => ({ id: newId(), channel_id: k.id, status: ngay ? 'publishing' : 'draft', published_at: null, external_id: null, error: null, ...(ngay && { giu: now() }) }));
  await kho.suaDN(dnId, d => {
    const i = d.contents.findIndex(x => x.id === c.id);
    if (id && (i < 0 || d.contents[i].publications.some(p => ['published', 'publishing'].includes(p.status)))) throw new Fail('Nội dung này đã đăng nên không sửa được. Bạn nhân bản để đăng bài mới nhé.');
    if (i < 0) d.contents.push(c); else d.contents[i] = c;
  });
  const out = []; for (const p of c.publications) out.push(ngay ? await dang(dnId, p.id) : p);
  return { id: c.id, publications: out.map(p => ({ channel_id: p.channel_id, status: p.status, error: p.error })) };
}
on('POST', 'contents', ({ body }) => luuBai(body)); on('PUT', 'contents/:id', ({ id, body }) => luuBai(body, id));
on('DELETE', 'contents/:id', async ({ id }) => {
  const { d, x } = await baiCua(id); if (x.publications.some(p => p.status === 'publishing')) throw new Fail('Bài đang được đăng, bạn đợi một chút nhé.');
  for (const p of x.publications) { const c = d.channels.find(k => k.id === p.channel_id); if (!p.external_id) continue; if (!c?.connection_id) throw new Fail('Hồ sơ này đã ngắt kết nối nên phần mềm không gỡ bài trên nền tảng được. Bạn kết nối lại rồi xóa nhé.'); await voi(c.connection_id, P(c.platform).scopes, t => P(c.platform).unpublish({ channel: c, token: t, externalId: p.external_id })); await nk.ghi(d.id, { loai: 'go-bai', ten: x.title || x.body.slice(0, 80), channel_id: c.id, tt: 'xong', link: P(c.platform).linkXem?.(c) || '' }); }
  await kho.suaDN(d.id, d => { d.contents = d.contents.filter(c => c.id !== id); }); await donAnh();
});
const pubCua = id => tim(d => d.contents.some(c => c.publications.some(p => p.id === id)), 'Không tìm thấy bài này.');
on('POST', 'publications/:id/done', async ({ id }) => { const { d } = await pubCua(id); const m = await suaPub(d.id, id, (p, c, d) => { if (!['manual', 'failed'].includes(p.status)) throw new Fail('Trạng thái bài đã thay đổi.'); Object.assign(p, { status: 'published', error: null, published_at: now() }); return { loai: { post: 'bai', service: 'dich-vu' }[c.type] || 'san-pham', ten: c.title || c.body.slice(0, 80), channel_id: p.channel_id, tt: 'tay', link: d.channels.find(k => k.id === p.channel_id)?.data.mapsLink || '' }; }); await nk.ghi(d.id, m); });
on('POST', 'publications/:id/retry', async ({ id }) => { const { d } = await pubCua(id); await suaPub(d.id, id, p => { if (['published', 'publishing'].includes(p.status)) throw new Fail('Bài này đã đăng hoặc đang được đăng.'); Object.assign(p, { status: 'publishing', giu: now(), error: null }); }); return dang(d.id, id); });
/* Nhật ký */
on('GET', 'nhat-ky', async () => (await tatCaDN()).filter(d => !d.is_sample).flatMap(d => nk.nhatKy(d).map(m => { const c = d.channels.find(c => c.id === m.channel_id); return { ...m, business_id: d.id, business: d.name, platform: c?.platform, xemDuoc: !!c?.connection_id && ['cho', 'len'].includes(m.tt) }; })).sort((a, b) => b.at.localeCompare(a.at)));
/** Hỏi nền tảng xem mục này đã hiện chưa. */
on('POST', 'nhat-ky/:id', async ({ id }) => {
  const { d, x: m } = await tim(d => nk.nhatKy(d).find(m => m.id === id), 'Không tìm thấy mục này.'), c = d.channels.find(c => c.id === m.channel_id); if (!c?.connection_id) throw new Fail('Hồ sơ này chưa kết nối tài khoản.');
  const p = P(c.platform), r = await voi(c.connection_id, p.scopes, t => p.kiemTra({ channel: c, token: t, muc: m }));
  await kho.suaDN(d.id, d => { d.nhat_ky = nk.nhatKy(d).map(x => x.id === id ? { ...x, tt: r.tt, link: r.link || x.link, ghi: r.ghi ?? '', xem: now() } : x); });
  return { tt: r.tt };
});
on('POST', 'media', async ({ body }) => { const id = newId(); await kho.ghi('anh:' + id, body); return { id }; });
export const anh = id => kho.doc('anh:' + id);
/** Bỏ ảnh không còn nội dung nào dùng. */
async function donAnh() { const dung = new Set((await kho.tatCa('dn:')).flatMap(d => d.contents.flatMap(anhCua))); await kho.donAnh(dung); }

on('POST', 'ai', async ({ body }) => { const d = await dn(body.business_id); return { prompt: contentPrompt(d, { type: TYPES.includes(body.type) ? body.type : 'post', kind: str(body.options?.kind, 30, 'kiểu bài'), topic: str(body.topic, 300, 'chủ đề'), platforms: nenTang.map(p => p.name).join(', ') }) }; });

/* Kết nối nền tảng */
on('POST', 'connect/:purpose', async ({ purpose, body }) => {
  const sl = purpose === 'backup', p = sl ? { name: 'Google Drive', scopes: [DRIVE] } : P(purpose), c0 = await kho.chung();
  const r = await gg.noi([...new Set([...p.scopes, ...(p.xinThem || []), ...(body?.email ? quyenCua(c0, body.email) : [])])], body?.email);
  if (p.scopes.some(s => !r.scopes.includes(s))) throw new Fail(`Bạn chưa đánh dấu ô cho phép ${p.name}. Bạn kết nối lại và chọn đủ các ô nhé.`);
  navigator.storage?.persist?.().catch(() => {}); // xin trình duyệt đừng tự dọn dữ liệu
  return kho.suaChung(c => {
    if (sl) c.connections = c.connections.filter(k => k.purpose !== 'backup' || k.label === r.email);
    let k = c.connections.find(k => k.purpose === purpose && k.label === r.email); if (!k) c.connections.push(k = { id: newId(), provider: 'google', purpose, label: r.email });
    if (sl && c.backup?.conn !== k.id) c.backup = { conn: k.id }; return { id: k.id };
  });
});
on('GET', 'connections', async () => { const c = await kho.chung(), ds = await kho.tatCa('dn:'); return c.connections.filter(k => k.purpose !== 'backup').map(k => ({ ...k, status: gg.san(k.label, P(k.purpose).scopes) ? 'ok' : 'expired', channels: ds.flatMap(d => d.channels).filter(x => x.connection_id === k.id).length })); });
on('DELETE', 'connections/:id', async ({ id }) => { for (const d of await kho.tatCa('dn:')) if (d.channels.some(c => c.connection_id === id)) await kho.suaDN(d.id, d => { for (const c of d.channels) if (c.connection_id === id) c.connection_id = null; }); await kho.suaChung(c => { const k = c.connections.find(k => k.id === id); c.connections = c.connections.filter(k => k.id !== id); if (k && !c.connections.some(x => x.label === k.label)) gg.quen(k.label); }); });
const timKenh = async id => { const k = (await kho.chung()).connections.find(k => k.id === id); if (!k) throw new Fail('Không tìm thấy kết nối này.'); const p = P(k.purpose); return { p, found: await voi(id, p.scopes, t => p.listChannels(t)) }; };
const trung = (p, c, x) => c.platform === p.id && !!c.external_id && p.cungMot(c, { external_id: x.externalId, data: x.data });
on('GET', 'connections/:id/channels', async ({ id }) => { 
  const { p, found } = await timKenh(id), { connections } = await kho.chung(), dung = (await kho.tatCa('dn:')).filter(d => !d.is_sample).flatMap(d => d.channels).filter(c => c.platform === p.id && c.connection_id);
  return found.map(({ data, ...x }) => { const c = dung.find(c => trung(p, c, { ...x, data })); return { ...x, used: !!c, by: c && c.connection_id !== id ? connections.find(k => k.id === c.connection_id)?.label : null }; });
});
on('POST', 'connections/:id/channels', async ({ id, body }) => {
  const { p, found } = await timKenh(id), ds = (await kho.tatCa('dn:')).filter(d => !d.is_sample), ids = [];
  for (const x of found.filter(x => body.items.includes(x.externalId))) {
    const d = ds.find(d => d.channels.some(c => trung(p, c, x)));
    if (d) {
      // Hồ sơ đang thuộc tài khoản kết nối trước thì để nguyên. Đã ngắt thì tài khoản này nhận lại, dữ liệu cũ còn đủ.
      const cid = await kho.suaDN(d.id, d => { const c = d.channels.find(c => trung(p, c, x)); if (c.connection_id && c.connection_id !== id) return null; Object.assign(c, { connection_id: id, external_id: x.externalId, sync_error: null }); return c.id; });
      if (cid) ids.push(cid); continue;
    }
    const c = kenhMoi(p.id, { connection_id: id, external_id: x.externalId, data: x.data || {} }), m = dnMoi(x.name, { topics: ['Giới thiệu doanh nghiệp', 'Giới thiệu một sản phẩm', 'Lịch nghỉ dịp lễ'] }, [c]); await kho.ghi('dn:' + m.id, m); ids.push(c.id);
  }
  return { ids };
});

/* Sao lưu */
const thuMucSL = t => drive.thuMuc(t, 'sao-luu', 'Ghim Việt - sao lưu');
const canDrive = async () => { const c = await kho.chung(); if (!c.backup) throw new Fail('Bạn chưa kết nối Google Drive.'); return c.backup.conn; };
const dump = async () => saoLuu.gom(await kho.chung(), await kho.tatCa('dn:'));
async function saoLuuNgay(im) {
  const conn = await canDrive();
  try {
    await voi(conn, [DRIVE], async t => {
      const f = await thuMucSL(t); await drive.taiLen(t, f, `sao-luu-${now(7 * 36e5).slice(0, 16).replace('T', '-').replace(':', 'h')}.json`, new Blob([await dump()], { type: 'application/json' }));
      await kho.suaChung(c => { if (c.backup) Object.assign(c.backup, { at: now(), folder: f, error: null }); });
      for (const x of (await drive.cacTep(t, f)).slice(GIU)) await drive.xoa(t, x.id).catch(() => {});
    }, im);
  } catch (e) { if (!e.can) await kho.suaChung(c => { if (c.backup) c.backup.error = e instanceof Fail ? e.message : 'Lỗi không xác định khi sao lưu.'; }); throw e; }
}
on('GET', 'backup', async () => { const c = await kho.chung(), k = c.connections.find(k => k.id === c.backup?.conn); return { connected: !!k, ready: gg.daCai(), label: k?.label, at: c.backup?.at, error: c.backup?.error, folder: c.backup?.folder, status: k && gg.san(k.label, [DRIVE]) ? 'ok' : 'expired' }; });
on('POST', 'backup', () => saoLuuNgay());
on('DELETE', 'backup', () => kho.suaChung(c => { c.connections = c.connections.filter(k => k.id !== c.backup?.conn); c.backup = null; }));
on('GET', 'backup/files', async () => voi(await canDrive(), [DRIVE], async t => drive.cacTep(t, await thuMucSL(t))));
on('GET', 'backup/files/:id', async ({ id }) => voi(await canDrive(), [DRIVE], t => drive.doc(t, id)));
on('GET', 'backup/download', dump);
on('POST', 'restore/xem', ({ body }) => { const { at, ds } = saoLuu.doc(body, nenTang.map(p => p.id)); return { at, businesses: ds.length, interactions: ds.flatMap(d => d.channels).reduce((s, c) => s + c.interactions.length, 0), contents: ds.reduce((s, d) => s + d.contents.length, 0) }; });
on('POST', 'restore', async ({ body }) => {
  const x = saoLuu.doc(body, nenTang.map(p => p.id)), c = await kho.chung(), doi = new Map();
  // Tài khoản đã kết nối trên máy này được giữ lại. Tài khoản có trong tệp được thêm vào, dùng tới thì bấm nối lại.
  for (const k of x.chung.connections) { const co = c.connections.find(o => o.purpose === k.purpose && o.label === k.label); if (co) doi.set(k.id, co.id); else if (k.purpose !== 'backup' && nenTang.some(p => p.id === k.purpose)) { c.connections = c.connections.filter(o => o.id !== k.id); c.connections.push(k); doi.set(k.id, k.id); } }
  for (const d of x.ds) for (const k of d.channels) k.connection_id = doi.get(k.connection_id) || null;
  Object.assign(c, { app_name: x.chung.app_name, signature: x.chung.signature }); await kho.thayHet(c, x.ds); await gop();
});

const gop = async () => (await kho.suaNhieu((c, ds) => gopTrung(c, ds, P))).xoa.length;
/** Việc làm lúc mở phần mềm: dọn bài bị ngắt giữa chừng, gộp hồ sơ bị lặp (trả về số bản đã gộp), và sao lưu nếu đã quá một ngày mà phiên Google còn hạn. */
export async function khoiDong() {
  if (gg.daCai()) gg.nap().catch(() => {});
  for (const d of await kho.tatCa('dn:')) if (d.contents.some(c => c.publications.some(p => p.status === 'publishing' && !(p.giu > now(-3e5))))) await kho.suaDN(d.id, d => { for (const c of d.contents) for (const p of c.publications) if (p.status === 'publishing' && !(p.giu > now(-3e5))) Object.assign(p, { status: 'failed', error: 'Phần mềm bị đóng giữa chừng. Bài có thể đã lên, bạn kiểm tra trên nền tảng trước khi thử lại.' }); });
  return gop();
}
export const tuSaoLuu = () => navigator.locks.request('ghim-viet-sao-luu', { ifAvailable: true }, async k => {
  const c = await kho.chung(); if (!k || !c.backup || c.backup.at > now(-24 * 36e5) || c.backup.thu > now(-36e5) || !(await kho.tatCa('dn:')).some(d => !d.is_sample)) return false;
  try { await saoLuuNgay(true); return true; } catch (e) { if (!e.can) await kho.suaChung(c => { if (c.backup) c.backup.thu = now(); }); return false; }
});

export async function goi(path, method = 'GET', body) {
  for (const r of R) {
    const m = r.m === method && r.re.exec(path); if (!m) continue;
    try { return await r.fn({ ...m.groups, body }) ?? { ok: true }; }
    catch (e) { if (e instanceof Fail) throw e; console.error(method, path, e); throw new Fail('Phần mềm gặp lỗi. Bạn thử lại nhé.'); }
  }
  throw new Error('Không có lệnh ' + method + ' ' + path);
}
