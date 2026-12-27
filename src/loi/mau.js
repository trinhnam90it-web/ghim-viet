// Dữ liệu mẫu hư cấu để dùng thử khi chưa kết nối. Xóa được bất cứ lúc nào.
import { now, newId } from './chung.js';

const rnd = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Dương'], TEN = ['Thu Hà', 'Minh Anh', 'Quốc Bảo', 'Ngọc Lan', 'Hải Yến', 'Tuấn Kiệt', 'Phương Thảo', 'Đức Huy', 'Bích Ngọc', 'Gia Hân', 'Thanh Tùng', 'Mai Chi', 'Khánh Linh'];
const SEED = [
  { name: 'Tiệm Nail Mây Hồng (mẫu)', seed: 11, photos: 86, base: [310, 74, 128, 41, 4200], grow: 1.6, rate: 11, w: [.86, .08, .03, .01, .02],
    info: { cat: 'Tiệm làm móng', cats2: ['Dịch vụ nối mi'], addr: '18 đường Hoa Mẫu, Đà Nẵng', phone: '0236 555 0142', web: 'https://mayhong.example', hours: 'Thứ 2 – Chủ nhật: 9:00–20:00', holiday: false, desc: 'Tiệm nail nhỏ, chuyên sơn gel, đắp bột và vẽ tay theo mẫu. Dụng cụ hấp tiệt trùng sau mỗi khách. Nhận đặt lịch trước qua điện thoại.', topics: ['Giữ sơn gel bền lâu', 'Mẫu móng đi tiệc', 'Quy trình tiệt trùng dụng cụ', 'Giới thiệu một dịch vụ'] },
    a: ['Sơn gel bền, ba tuần chưa bong.', 'Bạn thợ vẽ tay đẹp y như mẫu mình gửi.', 'Tiệm sạch, dụng cụ bóc gói mới trước mặt khách.', 'Đặt lịch đúng giờ, không phải đợi.', 'Form móng úp chắc và nhẹ tay.', 'Màu sơn nhiều, tư vấn tông hợp da.', 'Cắt da kỹ mà không đau.', 'Nối mi tự nhiên, không cộm mắt.', 'Lần thứ ba quay lại vẫn ưng.'],
    b: ['Giá để rõ trên bảng nên yên tâm.', 'Chỗ ngồi thoải mái, có trà.', 'Sẽ giới thiệu bạn bè.', 'Nhân viên nói chuyện nhẹ nhàng.', '', 'Cuối tuần nên gọi trước.', 'Hẹn tháng sau ghé tiếp.'],
    mid: ['Làm đẹp nhưng chờ gần 30 phút dù đã đặt lịch.', 'Màu ổn, phần viền chưa đều lắm.', 'Tay nghề được, chỗ để xe khó.'], low: ['Sơn bong sau bốn ngày, gọi lại chưa ai xử lý.', 'Đặt lịch 2 giờ mà 3 giờ mới tới lượt, không ai xin lỗi.', 'Tính tiền khác giá đã báo trên điện thoại.'],
    items: [['product', 'Sơn gel tay', 150000], ['service', 'Đắp bột', 350000], ['service', 'Nối mi classic', 250000]], posts: [['Mẫu móng cho tiệc cuối năm', 'Tiệm có thêm bảng màu nhũ và đỏ rượu. Bạn gửi mẫu trước, thợ sẽ báo giá và thời gian làm để bạn chủ động lịch.', -12], ['Lịch làm việc dịp lễ', 'Tiệm mở cửa bình thường trong tuần này. Bạn đặt lịch sớm để chọn được giờ đẹp nhé.', 3]],
    rivals: [['Nail Cánh Diều', 4.8, 418, 14, 140, 6, 0.6], ['Lá Studio Nail & Mi', 4.6, 188, 7, 95, 2, 1.1], ['Góc Móng Xinh Xinh', 4.4, 251, 5, 60, 0, 1.8]] },
  { name: 'Quán Bún Bếp Lá (mẫu)', seed: 29, photos: 38, base: [720, 58, 36, 0, 9800], grow: 1.25, rate: 13, w: [.68, .17, .07, .03, .05],
    info: { cat: 'Quán bún', cats2: [], addr: '205 phố Cây Mẫu, Hà Nội', phone: '024 5550 0186', web: 'http://bepla.example', hours: 'Thứ 2 – Thứ 7: 6:30–14:00', holiday: false, desc: 'Bún riêu, bún ốc nấu theo kiểu nhà làm.', topics: ['Món đặc biệt trong tuần', 'Cách nấu nước dùng của quán', 'Lịch nghỉ dịp lễ', 'Giới thiệu một món'] },
    a: ['Nước dùng thanh, riêu cua thơm.', 'Ốc giòn, không bị hôi.', 'Bát đầy đặn, ăn sáng no tới trưa.', 'Rau sống tươi, rửa sạch.', 'Giấm bỗng chuẩn vị.', 'Lên món nhanh dù quán đông.', 'Đậu rán nóng giòn.', 'Cô chủ nhớ khách quen.'],
    b: ['Giá hợp lý.', 'Nên đi trước 11 giờ.', 'Có chỗ để xe máy.', 'Sẽ quay lại.', '', 'Quán nhỏ nhưng sạch.', 'Cả nhà đều thích.'], mid: ['Ngon nhưng giờ trưa quá đông, phải đứng chờ.', 'Nước dùng hôm nay hơi mặn.', 'Đồ ăn được, bàn ghế hơi chật.'], low: ['Gọi hai bát mà mang nhầm, chờ 20 phút.', 'Google ghi mở cửa nhưng đến nơi quán đóng.', 'Bàn chưa lau, nhân viên không để ý khách.'],
    items: [['product', 'Bún riêu cua', 45000], ['product', 'Bún ốc nóng', 50000]], posts: [['Bún ốc nguội trở lại', 'Quán bán lại bún ốc nguội vào thứ 5 và thứ 7 hằng tuần, mỗi buổi 40 suất.', -70]],
    rivals: [['Bún Ốc Ngõ Nhỏ', 4.5, 696, 12, 210, 3, 0.4], ['Riêu Cua Sáu Bờ', 4.3, 402, 11, 88, 1, 0.9]] }
];
const day = (n, h = 9) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); d.setUTCHours(h - 7, 0, 0, 0); return d; };

export function duLieuMau() {
  const at = now();
  return SEED.map(c => {
    const ch = newId(), r = rnd(c.seed), d0 = new Date(), rows = [], met = {}; let mid = 0, low = 0;
    for (let k = 0; k < 24; k++) {
      const m0 = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() - 23 + k, 1)), dim = new Date(Date.UTC(m0.getUTCFullYear(), m0.getUTCMonth() + 1, 0)).getUTCDate(), upto = k === 23 ? Math.max(1, d0.getUTCDate() - 1) : dim, g = (1 + (c.grow - 1) * k / 23) * upto / dim;
      c.base.forEach((b, i) => { (met[['directions', 'calls', 'web', 'bookings', 'views'][i]] ??= {})[m0.toISOString().slice(0, 8) + String(upto).padStart(2, '0')] = Math.round(b * g * (.84 + r() * .32)); });
      const n = Math.max(k === 23 ? 3 : 1, Math.round(c.rate * g * (.7 + r() * .6)));
      for (let j = 0; j < n; j++) {
        let q = r(), star = 5; for (const w of c.w) { if (q < w) break; q -= w; star--; } star = Math.max(1, star);
        const i = rows.length, t = new Date(Math.min(+new Date(+m0 + Math.floor(r() * upto) * 864e5 + (2 + r() * 11) * 36e5), +d0 - 36e5 * (1 + r() * 9))).toISOString();
        const body = star >= 4 ? (i % 7 === 4 ? '' : `${c.a[i * 2 % c.a.length]} ${c.b[(i * 3 + (i / c.a.length | 0)) % c.b.length]}`.trim()) : star === 3 ? c.mid[mid++ % c.mid.length] : c.low[low++ % c.low.length];
        const wait = k === 23 ? r() < .7 : k === 22 && r() < .2, author = HO[i * 7 % 11] + ' ' + TEN[(i * 5 + (i / 11 | 0)) % 13];
        const reply = wait ? '' : `Cảm ơn ${author.split(' ').at(-1)} đã góp ý. Hẹn gặp lại bạn!`;
        rows.push({ id: newId(), kind: 'review', external_id: 'm' + i, author, rating: star, body, created_at: t, reply, replied_at: reply ? t : null });
      }
    }
    const nd = (type, title, body, options, t) => ({ id: newId(), type, title, body, options, media_id: null, created_at: at, publications: [{ id: newId(), channel_id: ch, status: t > d0 ? 'draft' : 'published', published_at: t > d0 ? null : t.toISOString(), external_id: null, error: null }] });
    return {
      id: newId(), name: c.name, info: c.info, is_sample: true, created_at: at,
      channels: [{ id: ch, platform: 'google-maps', connection_id: null, external_id: null, data: { photos: c.photos, posts: [] }, sync_state: {}, synced_at: at, sync_error: null, metrics: met, interactions: rows, scores: [] }],
      contents: [...c.posts.map(([title, body, n]) => nd('post', title, body, { kind: 'Tin cập nhật', cta: 'Gọi ngay' }, day(n))), ...c.items.map(([type, title, price]) => nd(type, title, '', { price }, day(-60)))],
      competitors: c.rivals.map(([name, star, n, fresh, photos, posts, km]) => ({ id: newId(), platform: 'google-maps', data: { name, star, n, fresh, photos, posts, km } }))
    };
  });
}
