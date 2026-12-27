// Google giả lập để chạy thử, không đụng tới tài khoản thật. Dữ liệu hư cấu. Trình duyệt thử chặn mọi lời gọi tới Google và trả lời từ đây.
const LOC = [['accounts/1/locations/11', 'Xưởng Thử Một'], ['accounts/1/locations/22', 'Cửa Hàng Thử Hai']];
const info = (l, title) => ({ name: 'locations/' + l.split('/').pop(), title, storefrontAddress: { addressLines: ['1 đường Thử'], administrativeArea: 'TP Mẫu' }, phoneNumbers: { primaryPhone: '028 5555 0100' }, categories: { primaryCategory: { name: 'categories/gcid:factory', displayName: 'Xưởng sản xuất' } }, websiteUri: 'https://thu.example', regularHours: { periods: [{ openDay: 'MONDAY', openTime: { hours: 8 }, closeDay: 'MONDAY', closeTime: { hours: 17, minutes: 30 } }, { openDay: 'TUESDAY', openTime: { hours: 8 }, closeDay: 'TUESDAY', closeTime: { hours: 17, minutes: 30 } }] }, profile: { description: 'Mô tả thử' }, metadata: { canModifyServiceList: !l.endsWith('22'), placeId: 'noi' + l.split('/').pop(), newReviewUri: 'https://g.example/r', mapsUri: 'https://maps.example/?cid=' + l.split('/').pop() } });
// Tài khoản hai@example.com cùng quản trị hồ sơ 11, và có riêng hồ sơ 33.
export function googleGia() {
  const g = { who: 'chu@example.com', bo: [], loiCuaSo: null, song: 3600, xin: [], n: 0, tokens: new Map(), log: [], posts: [], files: new Map(), hongAnh: 0, loiDang: null, reviews: {}, them: { 11: { serviceItems: [{ structuredServiceItem: { serviceTypeId: 'job_type_id:in_logo' } }] } }, anhHoSo: [], tepTai: new Map() };
  for (const [l] of LOC) g.reviews[l] = Array.from({ length: l.endsWith('11') ? 430 : 12 }, (_, i) => { const t = new Date(Date.now() - (i + 1) * 72e6).toISOString(); return { reviewId: 'r' + i, reviewer: { displayName: 'Khách ' + i }, starRating: [5, 5, 4, 5, 2][i % 5], comment: i % 6 ? `Hàng tốt, lần ${i}. "ngoặc" <b>đậm</b>` : undefined, createTime: t, updateTime: t, ...(i > 3 && { reviewReply: { comment: 'Cảm ơn bạn.', updateTime: t, reviewReplyState: 'APPROVED' } }) }; });
  /** Cửa sổ đăng nhập của Google. */
  g.capPhien = cfg => {
    g.xin.push(cfg); if (g.loiCuaSo) return { cuaSo: g.loiCuaSo };
    const t = 'at' + ++g.n, scope = cfg.scope.split(' ').filter(s => !g.bo.includes(s)).join(' '); g.tokens.set(t, { who: g.who, scope });
    return { access_token: t, expires_in: g.song, scope };
  };
  g.tra = (method, href, headers, buf) => {
    const u = new URL(href), p = u.pathname, text = buf ? buf.toString('utf8') : '', ok = (v, c = 200) => [c, JSON.stringify(v)], loi = (m, c) => ok({ error: { message: m } }, c); let m;
    g.log.push(`${method} ${u.host}${p}`);
    const tk = g.tokens.get((headers.authorization || '').replace('Bearer ', '')); if (!tk || g.hetPhien) return loi('invalid credentials', 401);
    const can = s => tk.scope.includes(s);
    if (u.host === 'openidconnect.googleapis.com') return ok({ email: tk.who, email_verified: true });
    if (u.host === 'www.googleapis.com' ? !can('drive.file') : !can('business.manage')) return loi('insufficient scopes', 403);
    if (u.host === 'mybusinessaccountmanagement.googleapis.com') return ok({ accounts: [{ name: tk.who === 'hai@example.com' ? 'accounts/2' : 'accounts/1' }] });
    if (p === '/v1/accounts/2/locations') return ok({ locations: [LOC[0], ['accounts/2/locations/33', 'Quà Thử Ba']].map(x => info(...x)) });
    if (p === '/v1/accounts/1/locations') return ok({ locations: LOC.map(x => info(...x)) });
    if (u.host === 'mybusinessbusinessinformation.googleapis.com') { if (p === '/v1/categories') { const f = u.searchParams.get('filter').replace('displayName=', ''); if (f.includes(' ') && !f.startsWith('"')) return loi('Invalid filter', 400); return ok({ categories: [{ name: 'categories/gcid:hat_shop', displayName: 'Cửa hàng mũ' }, { name: 'categories/gcid:gift', displayName: 'Cửa hàng quà tặng' }].filter(x => x.displayName.startsWith(f.replaceAll('"', ''))) }); }
      const lid = p.split('/').pop(); if (method === 'PATCH') { if (g.khoaDV && u.searchParams.get('updateMask') === 'serviceItems') return loi('Request contains an invalid argument.', 400); g.sua = [u.searchParams.get('updateMask'), JSON.parse(text)]; if (['categories', 'serviceItems', 'specialHours'].includes(g.sua[0])) Object.assign(g.them[lid] ??= {}, g.sua[1]); return ok({}); } return ok(Object.assign(info(...[...LOC, ['accounts/2/locations/33', 'Quà Thử Ba']].find(x => x[0].endsWith('/' + lid))), g.them[lid])); }
    if (u.host === 'businessprofileperformance.googleapis.com') { const v = u.searchParams, d = k => new Date(Date.UTC(v.get(`dailyRange.${k}_date.year`), v.get(`dailyRange.${k}_date.month`) - 1, v.get(`dailyRange.${k}_date.day`))), D = []; for (let x = d('start'); x <= d('end'); x = new Date(+x + 864e5)) D.push({ date: { year: x.getUTCFullYear(), month: x.getUTCMonth() + 1, day: x.getUTCDate() }, value: '3' }); return ok({ multiDailyMetricTimeSeries: [{ dailyMetricTimeSeries: v.getAll('dailyMetrics').map(k => ({ dailyMetric: k, timeSeries: { datedValues: D } })) }] }); }
    if (g.khoaV4 && u.host === 'mybusiness.googleapis.com') return loi('Google My Business API has not been used in project 1 before or it is disabled.', 403);
    const R1 = u.host === 'businessprofilereviews.googleapis.com';
    if (g.khoaDanhGia && R1) return loi('Business Profile Reviews API has not been used in project 1 before or it is disabled.', 403);
    if (R1 && method === 'GET' && (m = /^\/v1alpha\/(locations\/\d+)\/reviews$/.exec(p))) { const o = +(u.searchParams.get('pageToken') || 0), R = g.reviews['accounts/1/' + m[1]] || []; return ok({ totalSize: R.length, reviews: R.slice(o, o + 50), ...(o + 50 < R.length && { nextPageToken: String(o + 50) }) }); }
    if (R1 && method === 'GET' && (m = /^\/v1alpha\/(locations\/\d+)\/reviews\/(\w+)$/.exec(p))) return ok(g.reviews['accounts/1/' + m[1]].find(r => r.reviewId === m[2]));
    if (R1 && method === 'PATCH' && (m = /^\/v1alpha\/(locations\/\d+)\/reviews\/(\w+)\/reply$/.exec(p))) { const r = g.reviews['accounts/1/' + m[1]].find(r => r.reviewId === m[2]); r.reviewReply = { comment: JSON.parse(text).comment, updateTime: new Date().toISOString(), reviewReplyState: 'PENDING' }; return ok({}); }
    if (/\/media:startUpload$/.test(p)) return ok({ resourceName: 'tai/' + ++g.n });
    if (m = /^\/upload\/v1\/media\/(tai\/\d+)$/.exec(p)) { g.tepTai.set(m[1], { loai: headers['content-type'], nang: buf.length }); return ok({}); }
    if (/\/media$/.test(p) && method === 'POST') { const b = JSON.parse(text), t = g.tepTai.get(b.dataRef?.resourceName); if (!t?.nang) return loi('no bytes', 400); g.anhHoSo.push({ ...b, ...t }); return ok({ name: `${p.slice(4)}/m${g.anhHoSo.length}`, googleUrl: 'https://anh.example/' + g.anhHoSo.length }); }
    if (/\/media\/m\d+$/.test(p)) return g.matAnh ? loi('Requested entity was not found.', 404) : ok({ googleUrl: 'https://anh.example/x' });
    if (/\/media$/.test(p)) return ok({ totalMediaItemCount: 33 });
    if (/\/localPosts$/.test(p)) {
      if (method === 'GET') return ok({ localPosts: g.posts.filter(x => x.name.startsWith(p.slice(4))) });
      if (g.loiDang) return loi(...g.loiDang); const b = JSON.parse(text);
      if (b.media) { if (b.media.some(x => !g.files.get(/(?:\/d\/|id=)([\w-]+)/.exec(x.sourceUrl)[1])?.congKhai)) return loi('photo not public', 400); if (g.hongAnh-- > 0) return loi('Request contains an invalid argument.', 400); }
      const x = { ...b, name: `${p.slice(4)}/p${g.posts.length}`, state: g.trangBai || 'LIVE', searchUrl: 'https://g.example/bai' + g.posts.length, createTime: new Date().toISOString() }; g.posts.push(x); return ok(x);
    }
    if (/\/localPosts\/p\d+$/.test(p) && method === 'GET') { const x = g.posts.find(x => x.name === p.slice(4)); return x ? ok(x) : loi('Requested entity was not found.', 404); }
    if (/\/localPosts\/p\d+$/.test(p)) { g.posts = g.posts.filter(x => x.name !== p.slice(4)); g.go = p.slice(4); return ok({}); }
    const F = [...g.files.values()].reverse(), gon = ({ id, name, size, createdTime }) => ({ id, name, size, createdTime });
    if (p === '/drive/v3/files' && method === 'POST') { const o = JSON.parse(text), id = 'thumuc-' + (g.files.size + 1); g.files.set(id, { id, ...o }); return ok({ id }); }
    if (p === '/upload/drive/v3/files') { const id = 'tep-' + (g.files.size + 1), a = buf.indexOf('\r\n\r\n') + 4, b = buf.indexOf('\r\n--ranh', a), c = buf.indexOf('\r\n\r\n', b) + 4, d = buf.lastIndexOf('\r\n--ranh'), body = buf.subarray(c, d); g.files.set(id, { id, ...JSON.parse(buf.subarray(a, b)), body, size: String(body.length), createdTime: new Date().toISOString() }); return ok({ id }); }
    if (p === '/drive/v3/files') { const q = u.searchParams.get('q'); if (m = /value='([\w-]+)'/.exec(q)) return ok({ files: F.filter(f => f.appProperties?.ghimviet === m[1]).map(gon) }); m = /^'([\w-]+)' in parents/.exec(q); return ok({ files: F.filter(f => f.parents?.includes(m[1])).map(gon) }); }
    if (m = /^\/drive\/v3\/files\/([\w-]+)\/permissions$/.exec(p)) { const o = JSON.parse(text); if (o.type === 'anyone' && o.role === 'reader') g.files.get(m[1]).congKhai = true; return ok({}); }
    if (m = /^\/drive\/v3\/files\/([\w-]+)$/.exec(p)) { if (method === 'DELETE') { g.files.delete(m[1]); return [204, '']; } return [200, g.files.get(m[1]).body]; }
    return loi('Đường dẫn lạ ' + p, 404);
  };
  return g;
}
