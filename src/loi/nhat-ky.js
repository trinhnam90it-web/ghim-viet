// Nhật ký: mỗi việc phần mềm gửi lên nền tảng là một dòng, nằm trong d.nhat_ky của doanh nghiệp, mới nhất đứng trước.
// tt: cho = đã gửi, chưa chắc khách đã thấy; len = đang hiện; tuchoi; mat = không còn trên nền tảng; loi = chưa gửi được; tay = người dùng tự đăng; xong = đã gỡ.
import { now, newId } from './chung.js';
import * as kho from './kho.js';

const TOI_DA = 500;
export const dong = m => ({ id: newId(), at: now(), loai: 'bai', ten: '', channel_id: null, ref: null, link: '', tt: 'cho', ghi: '', xem: null, ...m });
/** Ghi một dòng. Không ghi được thì chỉ báo ở console, vì việc chính đã xong rồi. */
export const ghi = (dnId, m) => kho.suaDN(dnId, d => { if (!d.is_sample) d.nhat_ky = [dong(m), ...nhatKy(d).filter(x => d.nhat_ky || !m.ref || x.ref !== m.ref)].slice(0, TOI_DA); }).catch(e => console.error('Nhật ký', e));
/** Doanh nghiệp có từ trước khi có Nhật ký: dựng lại từ các bài đã đăng bằng phần mềm. */
export const nhatKy = d => d.nhat_ky || d.contents.flatMap(c => c.publications.filter(p => p.status === 'published' && p.external_id).map(p => dong({ id: 'cu-' + p.id, at: p.published_at, loai: c.type === 'service' ? 'dich-vu' : 'bai', ten: c.title || c.body.slice(0, 80), channel_id: p.channel_id, ref: p.external_id }))).sort((a, b) => b.at.localeCompare(a.at));
