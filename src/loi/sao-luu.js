// Bản sao lưu: một tệp JSON gồm cài đặt và mọi doanh nghiệp. Phiên đăng nhập Google và ảnh không nằm trong tệp.
// Tệp có thể đã bị sửa, nên lúc khôi phục mọi mục đều được dựng lại theo đúng kiểu dữ liệu, thứ lạ thì bỏ.
import { Fail, now, anhCua } from './chung.js';

export const gom = (c, ds) => JSON.stringify({ 'ghim-viet': 1, at: now(), chung: { app_name: c.app_name, signature: c.signature, connections: c.connections }, doanh_nghiep: ds });

const ID = /^[\w-]{1,64}$/, s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const so = v => Number.isFinite(+v) ? +v : 0, gio = v => typeof v === 'string' && !isNaN(Date.parse(v)) ? new Date(v).toISOString() : null, ngay = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', link = v => /^https:\/\/[^\s"'<>]+$/.test(v) ? s(v, 500) : '';
const id = v => { if (typeof v !== 'string' || !ID.test(v)) throw 0; return v; };
const TT = ['cho', 'len', 'tuchoi', 'mat', 'loi', 'tay', 'xong'];
const ST = ['draft', 'published', 'failed', 'manual'];

export function doc(text, nenTang) {
  try {
    const x = JSON.parse(text); if (x['ghim-viet'] !== 1) throw 0;
    const connections = arr(x.chung?.connections).map(c => ({ id: id(c.id), provider: s(c.provider, 30), purpose: id(c.purpose), label: s(c.label, 200) })), has = new Set(connections.map(c => c.id));
    const ds = arr(x.doanh_nghiep).map(d => {
      const i = obj(d.info), kenh = arr(d.channels).filter(c => nenTang.includes(c.platform)), ids = new Set(kenh.map(c => c.id));
      return {
        id: id(d.id), name: s(d.name, 200), is_sample: !!d.is_sample, created_at: gio(d.created_at) || now(),
        info: { cat: s(i.cat, 100), cats2: arr(i.cats2).map(v => s(v, 100)).slice(0, 9), addr: s(i.addr, 300), phone: s(i.phone, 40), web: s(i.web, 300), hours: s(i.hours, 1000), holiday: !!i.holiday, desc: s(i.desc, 5000), topics: arr(i.topics).map(v => s(v, 80)).slice(0, 12) },
        channels: kenh.map(c => ({
          id: id(c.id), platform: c.platform, connection_id: has.has(c.connection_id) ? c.connection_id : null, external_id: s(c.external_id, 200) || null, synced_at: gio(c.synced_at), sync_error: null, sync_state: {},
          data: { photos: so(c.data?.photos), posts: arr(c.data?.posts).map(gio).filter(Boolean), reviewLink: link(c.data?.reviewLink), mapsLink: link(c.data?.mapsLink), placeId: s(c.data?.placeId, 200), khoaDV: !!c.data?.khoaDV, ...(c.data?.sanPham && { sanPham: { n: so(c.data.sanPham.n), luc: gio(c.data.sanPham.luc) || '' } }), dichVu: arr(c.data?.dichVu).map(v => s(v, 200)).filter(Boolean).slice(0, 200), bai: arr(c.data?.bai).slice(0, 20).map(b => ({ id: s(b?.id, 100), t: gio(b?.t), chu: s(b?.chu, 300), link: link(b?.link), tuChoi: !!b?.tuChoi })) },
          metrics: Object.fromEntries(Object.entries(obj(c.metrics)).filter(([k]) => /^\w{1,30}$/.test(k)).map(([k, v]) => [k, Object.fromEntries(Object.entries(obj(v)).filter(([n]) => ngay(n)).map(([n, z]) => [n, so(z)]))])),
          interactions: arr(c.interactions).map(r => ({ id: id(r.id), kind: 'review', external_id: s(r.external_id, 300), author: s(r.author, 200), rating: [1, 2, 3, 4, 5].includes(r.rating) ? r.rating : null, body: s(r.body, 8000), created_at: gio(r.created_at) || now(), reply: s(r.reply, 8000), replied_at: gio(r.replied_at) })),
          scores: arr(c.scores).filter(z => ngay(z.day)).map(z => ({ day: z.day, total: so(z.total) }))
        })),
        contents: arr(d.contents).map(c => ({
          id: id(c.id), type: ['post', 'product', 'service'].includes(c.type) ? c.type : 'post', title: s(c.title, 120), body: s(c.body, 5000), media_ids: anhCua(c).slice(0, 10).map(id), created_at: gio(c.created_at) || now(),
          options: { kind: s(c.options?.kind, 30), cta: s(c.options?.cta, 30), url: s(c.options?.url, 500), coupon: s(c.options?.coupon, 58), start: ngay(c.options?.start), end: ngay(c.options?.end), price: so(c.options?.price) },
          publications: arr(c.publications).filter(p => ids.has(p.channel_id)).map(p => ({ id: id(p.id), channel_id: p.channel_id, status: ST.includes(p.status) ? p.status : 'failed', published_at: gio(p.published_at), external_id: s(p.external_id, 300) || null, error: s(p.error, 500) || null }))
        })),
        ...(d.nhat_ky && { nhat_ky: arr(d.nhat_ky).slice(0, 500).map(m => ({ id: id(m.id), at: gio(m.at) || now(), loai: s(m.loai, 20), ten: s(m.ten, 200), channel_id: ids.has(m.channel_id) ? m.channel_id : null, ref: s(m.ref, 500) || null, link: link(m.link), tt: TT.includes(m.tt) ? m.tt : 'cho', ghi: s(m.ghi, 500), xem: gio(m.xem) })) }),
        competitors: arr(d.competitors).filter(c => nenTang.includes(c.platform)).map(c => ({ id: id(c.id), platform: c.platform, data: { name: s(c.data?.name, 120), ...Object.fromEntries(['star', 'n', 'fresh', 'photos', 'posts', 'km'].map(k => [k, so(c.data?.[k])])) } }))
      };
    });
    return { at: gio(x.at) || now(), chung: { app_name: s(x.chung?.app_name, 24) || 'Ghim Việt', signature: s(x.chung?.signature, 80), connections }, ds };
  } catch { throw new Fail('Đây không phải tệp sao lưu của phần mềm, hoặc tệp đã bị hỏng. Dữ liệu hiện tại vẫn giữ nguyên.'); }
}
