import { Fail, DRIVE } from '../loi/chung.js';

const DAYS = { MONDAY: 'Thứ 2', TUESDAY: 'Thứ 3', WEDNESDAY: 'Thứ 4', THURSDAY: 'Thứ 5', FRIDAY: 'Thứ 6', SATURDAY: 'Thứ 7', SUNDAY: 'Chủ nhật' };
const CTA = { 'Gọi ngay': 'CALL', 'Đặt lịch': 'BOOK', 'Đặt hàng': 'ORDER', 'Mua ngay': 'SHOP', 'Tìm hiểu thêm': 'LEARN_MORE', 'Đăng ký': 'SIGN_UP' };
const METRIC = { BUSINESS_DIRECTION_REQUESTS: 'directions', CALL_CLICKS: 'calls', WEBSITE_CLICKS: 'web', BUSINESS_BOOKINGS: 'bookings', BUSINESS_IMPRESSIONS_DESKTOP_MAPS: 'views', BUSINESS_IMPRESSIONS_DESKTOP_SEARCH: 'views', BUSINESS_IMPRESSIONS_MOBILE_MAPS: 'views', BUSINESS_IMPRESSIONS_MOBILE_SEARCH: 'views' };
const READ = 'name,title,storefrontAddress,phoneNumbers,categories,websiteUri,regularHours,specialHours,profile,metadata,serviceItems';
const ymd = s => { const [year, month, day] = s.split('-').map(Number); return { year, month, day }; };
const hm = t => `${t?.hours ?? 0}:${String(t?.minutes ?? 0).padStart(2, '0')}`;

// v4 (Google My Business API) giờ chỉ còn dùng cho bài đăng và ảnh. Đánh giá dùng API riêng, Google ra tháng 12/2026, còn ở bản alpha nên có thể đổi.
const host = { v4: 'https://mybusiness.googleapis.com/v4/', rev: 'https://businessprofilereviews.googleapis.com/v1alpha/', acc: 'https://mybusinessaccountmanagement.googleapis.com/v1/', info: 'https://mybusinessbusinessinformation.googleapis.com/v1/', perf: 'https://businessprofileperformance.googleapis.com/v1/' };

const homNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), chuoiNgay = d => d ? [d.year, String(d.month).padStart(2, '0'), String(d.day).padStart(2, '0')].join('-') : '';
const gio = t => `${String((t?.hours ?? 0) % 24).padStart(2, '0')}:${String(t?.minutes ?? 0).padStart(2, '0')}`, tuGio = s => { const [hours, minutes] = s.split(':').map(Number); return { hours, minutes }; };
const tenDV = s => s.freeFormServiceItem?.label?.displayName || s.structuredServiceItem?.serviceTypeId || '';

export function googleMaps() {
  async function call(token, url, method = 'GET', body) {
    let r;
    try { r = await fetch(url, { method, headers: { authorization: 'Bearer ' + token, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30000) }); }
    catch { throw Object.assign(new Fail('Không kết nối được tới Google. Bạn thử lại sau nhé.'), { unsure: method !== 'GET' }); }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const m = j.error?.message || 'mã lỗi ' + r.status;
    if (r.status === 429) throw new Fail(/per day/i.test(m) ? 'Hôm nay đã dùng hết số lượt Google cho phép. Bạn làm tiếp vào ngày mai nhé.' : /quota/i.test(m) ? 'Google báo hết hạn mức API. Nếu đây là lần đầu, có thể đơn xin quyền chưa được duyệt.' : 'Google đang giới hạn tốc độ, bạn thử lại sau ít phút.');
    if (r.status === 401) throw new Fail('Phiên Google đã hết, bạn kết nối lại nhé.', { hetPhien: true });
    if (r.status === 403) {
      const chuaBat = /has not been used|disabled/i.test(m), phan = url.startsWith(host.v4) ? 'phần bài đăng và ảnh' : url.startsWith(host.rev) ? 'phần đánh giá' : '';
      throw new Fail(!chuaBat ? 'Google chưa cho phép: ' + m : phan ? `Google chưa mở ${phan} cho phần mềm này.` : 'API của Google chưa được bật cho dự án này, hoặc đơn xin quyền chưa được duyệt.', { chuaBat });
    }
    throw Object.assign(new Fail('Google báo lỗi: ' + m), { unsure: r.status >= 500 && method !== 'GET', sai: r.status === 400 });
  }
  async function pages(token, url, key, max = 10) {
    const out = []; let t = '';
    for (let i = 0; i < max; i++) { const j = await call(token, url + (t ? '&pageToken=' + encodeURIComponent(t) : '')); out.push(...(j[key] || [])); t = j.nextPageToken; if (!t) break; }
    return out;
  }

  function profile(l) {
    const a = l.storefrontAddress || {}, today = new Date().toISOString().slice(0, 10);
    const groups = [];
    for (const [k, d] of Object.entries(DAYS)) {
      const h = (l.regularHours?.periods || []).filter(p => p.openDay === k).map(p => `${hm(p.openTime)}–${hm(p.closeTime)}`).join(', ');
      if (!h) continue;
      const last = groups.at(-1); if (last?.h === h) last.to = d; else groups.push({ from: d, to: d, h });
    }
    return {
      name: l.title,
      info: {
        cat: l.categories?.primaryCategory?.displayName || '', cats2: (l.categories?.additionalCategories || []).map(c => c.displayName),
        addr: [...(a.addressLines || []), a.sublocality, a.locality, a.administrativeArea].filter(Boolean).join(', '),
        phone: l.phoneNumbers?.primaryPhone || '', web: l.websiteUri || '', desc: l.profile?.description || '',
        hours: groups.map(x => (x.from === x.to ? x.from : `${x.from} – ${x.to}`) + ': ' + x.h).join('; '),
        holiday: (l.specialHours?.specialHourPeriods || []).some(p => chuoiNgay(p.endDate || p.startDate) >= today)
      },
      data: { reviewLink: l.metadata?.newReviewUri || '', mapsLink: l.metadata?.mapsUri || '', dichVu: (l.serviceItems || []).map(tenDV).filter(Boolean).slice(0, 200) }
    };
  }
  // Đánh giá, và bài đăng cùng ảnh, nằm ở hai API riêng. API nào chưa mở thì vẫn lấy phần còn lại và ghi chú cho người dùng.
  const ghiChu = L => L.length ? `Google chưa mở phần ${L.join(' và phần ')} cho phần mềm. Các phần khác vẫn cập nhật được.` : null, neuMo = p => p.catch(e => { if (!e.chuaBat) throw e; return null; });
  const hoSo = (c, token, mask) => call(token, `${host.info}${loc(c)}?readMask=${mask}`), suaHoSo = (c, token, mask, b) => call(token, `${host.info}${loc(c)}?updateMask=${mask}`, 'PATCH', b);
  const loc = c => 'locations/' + c.external_id.split('/locations/')[1];

  return {
    id: 'google-maps', name: 'Google Maps', provider: 'google',
    scopes: ['https://www.googleapis.com/auth/business.manage'],
    xinThem: [DRIVE], // để đưa ảnh kèm bài lên Drive của người dùng, vì Google Maps chỉ nhận ảnh qua link
    contentTypes: ['post', 'product', 'service'],

    /** Trả về câu giải thích nếu loại nội dung này phải đăng tay, hoặc null nếu đăng tự động được. */
    manualReason: c => c.type !== 'product' ? null : 'Google không cho phần mềm đăng sản phẩm thay bạn. Bạn chép nội dung sang Google Maps nhé.',

    validate(c, info) {
      const o = c.options;
      if (c.type === 'service') {
        if (!c.title.trim()) throw new Fail('Dịch vụ cần có tên ở ô Tiêu đề.');
        if (c.title.length > 120) throw new Fail('Tên dịch vụ tối đa 120 ký tự.');
        if (c.body.length > 300) throw new Fail(`Mô tả dịch vụ trên Google tối đa 300 ký tự, bạn đang có ${c.body.length}.`);
      }
      if (c.type !== 'post') return;
      if (!c.body.trim()) throw new Fail('Bài chưa có nội dung.');
      if (c.body.length > 1500) throw new Fail('Bài trên Google Maps tối đa 1.500 ký tự.');
      if (o.kind && o.kind !== 'Tin cập nhật') {
        if (!c.title.trim()) throw new Fail('Ưu đãi và sự kiện cần có tiêu đề.');
        if (c.title.length > 58) throw new Fail('Tiêu đề ưu đãi, sự kiện nên dưới 58 ký tự.');
        if (!o.start || !o.end || o.end < o.start) throw new Fail('Ưu đãi và sự kiện cần ngày bắt đầu và ngày kết thúc hợp lệ.');
      }
      if (o.kind !== 'Ưu đãi' && CTA[o.cta] && CTA[o.cta] !== 'CALL' && !/^https?:\/\//.test(o.url || info.web || '')) throw new Fail(`Nút "${o.cta}" cần một đường link.`);
    },

    /** Hai kênh có phải cùng một hồ sơ Maps không. Mã tài khoản đứng đầu external_id khác nhau theo từng Gmail, nên chỉ so mã hồ sơ, rồi tới link Maps. */
    cungMot: (a, b) => loc(a) === loc(b) || !!a.data?.mapsLink && a.data.mapsLink === b.data?.mapsLink,

    async listChannels(token) {
      const accounts = await pages(token, host.acc + 'accounts?pageSize=20', 'accounts'), out = [];
      for (const a of accounts) for (const l of await pages(token, `${host.info}${a.name}/locations?pageSize=100&readMask=${READ}`, 'locations')) {
        const p = profile(l); out.push({ externalId: `${a.name}/${l.name}`, name: p.name, note: p.info.addr, data: p.data });
      }
      return [...new Map(out.map(x => [x.externalId.split('/locations/')[1], x])).values()];
    },

    /**
     * Mỗi lượt chỉ làm một phần nhỏ rồi trả về more = true để lượt sau làm tiếp, để dữ liệu được lưu dần và hiện tiến độ.
     * Lần đầu: thông tin hồ sơ, rồi 18 tháng số liệu, rồi toàn bộ đánh giá. Sau đó chỉ lấy phần mới; mỗi tuần quét lại hết một lần để bỏ đánh giá đã xóa.
     */
    async sync({ channel, token, state: s, now }) {
      const base = host.v4 + channel.external_id, out = {}, first = !channel.synced_at;
      let st = { ...s };
      if (!st.step) {
        const [l, media, posts] = await Promise.all([call(token, `${host.info}${loc(channel)}?readMask=${READ}`), neuMo(call(token, base + '/media?pageSize=1')), neuMo(call(token, base + '/localPosts?pageSize=100'))]);
        const p = profile(l);
        Object.assign(out, { name: p.name, info: p.info, data: { ...p.data, ...(media && { photos: media.totalMediaItemCount ?? 0 }), ...(posts && { posts: (posts.localPosts || []).filter(x => x.state !== 'REJECTED').map(x => x.createTime), bai: (posts.localPosts || []).slice().sort((a, b) => (b.createTime || '').localeCompare(a.createTime || '')).slice(0, 20).map(x => ({ id: x.name.split('/').pop(), t: x.createTime, chu: (x.event?.title ? x.event.title + '. ' : '') + (x.summary || '').slice(0, 200), link: x.searchUrl || '', tuChoi: x.state === 'REJECTED' })) }) } });
        st = { fullAt: st.fullAt, since: channel.synced_at, step: 'metrics', dong: media && posts ? [] : ['bài đăng, ảnh'] };
        if (first) return { ...out, state: st, more: true };
      }
      if (st.step === 'metrics') {
        const end = new Date(Date.parse(now) - 864e5), start = new Date(Date.parse(now) - (first ? 540 : 21) * 864e5), q = new URLSearchParams();
        for (const m of Object.keys(METRIC)) q.append('dailyMetrics', m);
        for (const [k, d] of [['start', start], ['end', end]]) { q.set(`dailyRange.${k}_date.year`, d.getUTCFullYear()); q.set(`dailyRange.${k}_date.month`, d.getUTCMonth() + 1); q.set(`dailyRange.${k}_date.day`, d.getUTCDate()); }
        const perf = await call(token, `${host.perf}${loc(channel)}:fetchMultiDailyMetricsTimeSeries?${q}`), sum = {};
        for (const x of (perf.multiDailyMetricTimeSeries || []).flatMap(x => x.dailyMetricTimeSeries || [])) for (const v of x.timeSeries?.datedValues || []) {
          if (v.value === undefined || !METRIC[x.dailyMetric]) continue;
          const k = METRIC[x.dailyMetric] + '|' + [v.date.year, String(v.date.month).padStart(2, '0'), String(v.date.day).padStart(2, '0')].join('-'); sum[k] = (sum[k] || 0) + Number(v.value);
        }
        out.metrics = Object.entries(sum).map(([k, value]) => { const [metric, day] = k.split('|'); return { metric, day, value }; });
        st = { ...st, step: 'reviews', full: !st.fullAt || Date.parse(now) - Date.parse(st.fullAt) > 7 * 864e5 ? now : null };
        if (first) return { ...out, state: st, more: true };
      }
      // Google trả đánh giá theo thứ tự cập nhật mới nhất trước.
      out.interactions = [];
      for (let i = 0; i < 4; i++) {
        const j = await neuMo(call(token, `${host.rev}${loc(channel)}/reviews?pageSize=50` + (st.page ? '&pageToken=' + encodeURIComponent(st.page) : ''))); if (!j) return { ...out, note: ghiChu([...(st.dong || []), 'đánh giá']), state: {}, more: false };
        const L = j.reviews || [];
        // Câu trả lời bị Google từ chối thì khách không thấy, nên coi như chưa trả lời.
        out.interactions.push(...L.map(r => ({ r, tl: r.reviewReply?.reviewReplyState === 'REJECTED' ? null : r.reviewReply })).map(({ r, tl }) => ({ external_id: r.reviewId || r.name.split('/').pop(), kind: 'review', author: r.reviewer?.displayName || 'Khách ẩn danh', rating: r.starRating || null, body: r.comment || '', created_at: new Date(r.createTime).toISOString(), reply: tl?.comment || '', replied_at: tl?.updateTime ? new Date(tl.updateTime).toISOString() : null })));
        st.page = j.nextPageToken;
        const old = !st.full && L.length && Date.parse(L.at(-1).updateTime || L.at(-1).createTime) < Date.parse(st.since) - 2 * 864e5;
        if (!st.page || old) return { ...out, removeUnseenSince: st.full && !st.page ? st.full : null, note: ghiChu(st.dong || []), state: { fullAt: st.full || st.fullAt }, more: false };
      }
      return { ...out, state: st, more: true };
    },

    async reply({ channel, token, interaction, text }) { await call(token, `${host.rev}${loc(channel)}/reviews/${encodeURIComponent(interaction.external_id)}/reply`, 'PATCH', { comment: text }); },

    async publish({ channel, token, content: c, mediaUrl, info }) {
      if (c.type === 'service') {
        // Google chỉ cho ghi cả danh sách một lần, nên đọc danh sách mới nhất rồi thêm vào cuối, không đụng tới các mục đang có.
        const l = await hoSo(channel, token, 'categories,metadata,serviceItems'), cu = l.serviceItems || [], ten = c.title.trim();
        if (l.metadata?.canModifyServiceList === false) throw new Fail('Google không mở danh sách dịch vụ cho danh mục của hồ sơ này.');
        if (cu.some(s => tenDV(s).toLowerCase() === ten.toLowerCase())) throw new Fail(`Hồ sơ đã có dịch vụ "${ten}".`);
        const gia = Number(c.options.price) || 0;
        await suaHoSo(channel, token, 'serviceItems', { serviceItems: [...cu, { ...(gia && { price: { currencyCode: 'VND', units: String(gia) } }), freeFormServiceItem: { category: l.categories.primaryCategory.name, label: { displayName: ten, ...(c.body.trim() && { description: c.body.trim() }), languageCode: 'vi' } } }] });
        return { externalId: 'dich-vu/' + ten };
      }
      const o = c.options, kind = o.kind || 'Tin cập nhật', b = { languageCode: 'vi', summary: c.body, topicType: 'STANDARD' };
      if (kind === 'Tin cập nhật' && c.title) b.summary = c.body.length + c.title.length < 1498 ? c.title + '\n\n' + c.body : c.body;
      if (kind !== 'Tin cập nhật') { b.topicType = kind === 'Ưu đãi' ? 'OFFER' : 'EVENT'; b.event = { title: c.title, schedule: { startDate: ymd(o.start), endDate: ymd(o.end) } }; }
      if (kind === 'Ưu đãi') b.offer = { ...(o.coupon && { couponCode: o.coupon }), ...(/^https?:/.test(o.url || '') && { redeemOnlineUrl: o.url }) };
      else if (CTA[o.cta]) b.callToAction = CTA[o.cta] === 'CALL' ? { actionType: 'CALL' } : { actionType: CTA[o.cta], url: o.url || info.web };
      if (mediaUrl) b.media = [{ mediaFormat: 'PHOTO', sourceUrl: mediaUrl }];
      const r = await call(token, `${host.v4}${channel.external_id}/localPosts`, 'POST', b);
      if (r.state === 'REJECTED') throw new Fail('Google đã từ chối bài này. Bạn kiểm tra lại nội dung và ảnh.');
      return { externalId: r.name };
    },
    // Bài có thể đã đăng bằng tài khoản khác cùng quản trị hồ sơ, nên ghép lại đường dẫn theo tài khoản đang dùng.
    async unpublish({ channel, token, externalId }) {
      if (externalId.startsWith('dich-vu/')) {
        const cu = (await hoSo(channel, token, 'serviceItems')).serviceItems || [], con = cu.filter(s => s.freeFormServiceItem?.label?.displayName !== externalId.slice(8));
        if (con.length < cu.length) await suaHoSo(channel, token, 'serviceItems', { serviceItems: con });
        return;
      }
      await call(token, `${host.v4}${channel.external_id}/localPosts/${externalId.split('/').pop()}`, 'DELETE');
    },

    /** Thêm một ảnh vào hồ sơ. Google tự tải ảnh từ link công khai. */
    async themAnh({ channel, token, mediaUrl }) { await call(token, `${host.v4}${channel.external_id}/media`, 'POST', { mediaFormat: 'PHOTO', locationAssociation: { category: 'ADDITIONAL' }, sourceUrl: mediaUrl }); },

    /** Việc riêng của Google Maps. Trả về ra: kết quả cho màn hình, luu: phần cần ghi vào kho. */
    viec: {
      async docDanhMuc({ channel, token }) { const c = (await hoSo(channel, token, 'categories')).categories || {}, gon = x => ({ id: x.name, ten: x.displayName }); return { ra: { chinh: c.primaryCategory?.displayName || '', phu: (c.additionalCategories || []).map(gon) } }; },
      async timDanhMuc({ token, body }) {
        const tim = f => call(token, `${host.info}categories?${new URLSearchParams({ regionCode: 'VN', languageCode: 'vi', view: 'BASIC', pageSize: 30, filter: f })}`), q = body.tim.replace(/["\\]/g, '');
        const j = await tim('displayName=' + q).catch(e => { if (!e.sai) throw e; return tim(`displayName="${q}"`); });
        return { ra: { ds: (j.categories || []).map(x => ({ id: x.name, ten: x.displayName })) } };
      },
      async luuDanhMuc({ channel, token, body }) {
        const chinh = (await hoSo(channel, token, 'categories')).categories?.primaryCategory?.name; if (!chinh) throw new Fail('Hồ sơ chưa có danh mục chính. Bạn đặt trên Google trước nhé.');
        const phu = body.phu.filter(x => x.id !== chinh).slice(0, 9);
        await suaHoSo(channel, token, 'categories', { categories: { primaryCategory: { name: chinh }, additionalCategories: phu.map(x => ({ name: x.id })) } });
        return { luu: { info: { cats2: phu.map(x => x.ten) } } };
      },
      async docGioLe({ channel, token }) {
        const L = (await hoSo(channel, token, 'specialHours')).specialHours?.specialHourPeriods || [];
        return { ra: { ds: L.map(p => ({ ngay: chuoiNgay(p.startDate), nghi: !!p.closed, mo: p.closed ? '08:00' : gio(p.openTime), dong: p.closed ? '17:00' : gio(p.closeTime) })).filter(x => x.ngay >= homNay()).sort((a, b) => (a.ngay + a.mo).localeCompare(b.ngay + b.mo)) } };
      },
      async luuGioLe({ channel, token, body }) {
        const L = body.ds.map(x => {
          if (!/^\d{4}-\d\d-\d\d$/.test(x.ngay) || x.ngay < homNay()) throw new Fail('Bạn chọn ngày từ hôm nay trở đi nhé.');
          if (x.nghi) return { startDate: ymd(x.ngay), closed: true };
          if (x.mo === '00:00' && x.dong === '00:00') return { startDate: ymd(x.ngay), openTime: { hours: 0 }, endDate: ymd(x.ngay), closeTime: { hours: 24 } }; // mở cả ngày
          if (!x.mo || !x.dong || x.mo === x.dong) throw new Fail('Ngày có mở cửa cần giờ mở và giờ đóng khác nhau.');
          const cuoi = x.dong < x.mo ? new Date(Date.parse(x.ngay) + 864e5).toISOString().slice(0, 10) : x.ngay; // đóng cửa sau nửa đêm
          return { startDate: ymd(x.ngay), openTime: tuGio(x.mo), endDate: ymd(cuoi), closeTime: tuGio(x.dong) };
        });
        await suaHoSo(channel, token, 'specialHours', { specialHours: { specialHourPeriods: L } });
        return { luu: { info: { holiday: L.length > 0 } } };
      }
    },

    /** Sửa thông tin gốc trên Google. Chỉ các trường này; phần còn lại sửa trực tiếp trên Google Maps. */
    editable: ['desc', 'phone', 'web'],
    async updateInfo({ channel, token, changes }) {
      const b = {}, mask = [];
      if ('desc' in changes) { b.profile = { description: changes.desc }; mask.push('profile.description'); }
      if ('phone' in changes) { b.phoneNumbers = { primaryPhone: changes.phone }; mask.push('phoneNumbers.primaryPhone'); }
      if ('web' in changes) { b.websiteUri = changes.web; mask.push('websiteUri'); }
      if (mask.length) await call(token, `${host.info}${loc(channel)}?updateMask=${mask.join(',')}`, 'PATCH', b);
    }
  };
}
