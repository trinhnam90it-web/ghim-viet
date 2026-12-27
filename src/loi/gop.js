// Gộp các doanh nghiệp bị lặp: hai tài khoản cùng quản trị một hồ sơ thì chỉ giữ hồ sơ của tài khoản kết nối trước.
// Mọi thứ người dùng đã làm ở bản bị bỏ (bài viết, đối thủ, điểm, câu trả lời, chủ đề) được chuyển sang bản giữ lại.

import { nhatKy } from './nhat-ky.js';

const them = (a, b, khoa) => { const co = new Set(a.map(khoa)); return [...a, ...b.filter(x => !co.has(khoa(x)))]; };

function gopKenh(a, b) {
  const co = new Map(a.interactions.map(i => [i.external_id, i]));
  for (const i of b.interactions) { const o = co.get(i.external_id); if (!o) co.set(i.external_id, i); else if ((i.replied_at || '') > (o.replied_at || '')) Object.assign(o, { reply: i.reply, replied_at: i.replied_at }); }
  a.interactions = [...co.values()];
  for (const [k, v] of Object.entries(b.metrics)) a.metrics[k] = { ...v, ...a.metrics[k] };
  a.scores = them(a.scores, b.scores, s => s.day);
  for (const [k, v] of Object.entries(b.data)) if (v && !a.data[k]) a.data[k] = v;
  a.sync_state = {}; // lần cập nhật tới quét lại hết đánh giá, để bỏ mục không còn trên nền tảng
}

/** Sửa thẳng vào ds. Trả về { ghi: các bản giữ lại, xoa: id các bản bị bỏ }. nenTang(id) trả về phần nối của nền tảng. */
export function gopTrung(chung, ds, nenTang) {
  const thuTu = new Map(chung.connections.map((k, i) => [k.id, i])), hang = c => thuTu.get(c.connection_id) ?? Infinity;
  const ghi = new Set(), xoa = [];
  // Tài khoản kết nối trước đứng trước, kênh đã ngắt đứng sau cùng.
  const L = ds.filter(d => !d.is_sample).flatMap(d => d.channels.filter(c => c.external_id).map(c => ({ d, c })));
  L.sort((x, y) => (hang(x.c) === hang(y.c) ? 0 : hang(x.c) - hang(y.c)) || x.d.created_at.localeCompare(y.d.created_at));
  const giu = [], dangDang = d => d.contents.some(c => c.publications.some(p => p.status === 'publishing'));
  for (const { d, c } of L) {
    if (xoa.includes(d.id)) continue;
    const t = giu.find(x => x.d !== d && !xoa.includes(x.d.id) && x.c.platform === c.platform && nenTang(c.platform)?.cungMot(x.c, c));
    if (!t || dangDang(d) || dangDang(t.d)) { giu.push({ d, c }); continue; }
    gopKenh(t.c, c);
    for (const n of d.contents) for (const p of n.publications) if (p.channel_id === c.id) p.channel_id = t.c.id;
    t.d.channels.push(...d.channels.filter(x => x !== c)); // kênh nền tảng khác của bản bị bỏ
    t.d.nhat_ky = [...nhatKy(t.d), ...nhatKy(d).map(m => ({ ...m, channel_id: m.channel_id === c.id ? t.c.id : m.channel_id }))].sort((a, b) => b.at.localeCompare(a.at));
    t.d.contents.push(...d.contents);
    t.d.competitors = them(t.d.competitors, d.competitors, x => x.platform + '|' + x.data.name.trim().toLowerCase());
    t.d.info.topics = [...new Set([...(t.d.info.topics || []), ...(d.info.topics || [])])].slice(0, 12);
    ghi.add(t.d); xoa.push(d.id);
  }
  return { ghi: [...ghi].filter(d => !xoa.includes(d.id)), xoa };
}
