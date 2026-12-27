// Đăng nhập Google ngay trong trình duyệt (Google Identity Services, "token model").
// Google chỉ cấp phiên khoảng một giờ và không cấp quyền lâu dài cho trang web kiểu này, nên hết giờ thì người dùng bấm nối lại.
// Phiên chỉ nằm trong thẻ trình duyệt đang mở, đóng thẻ là hết. Không ghi vào kho dữ liệu, không nằm trong bản sao lưu.
import { Fail } from './chung.js';

const KHOA = 'ghim-viet-phien', ID = () => window.CAU_HINH?.google || '';
export const daCai = () => /\.apps\.googleusercontent\.com$/.test(ID());
const phien = () => { try { return JSON.parse(sessionStorage.getItem(KHOA)) || {}; } catch { return {}; } };
const luu = p => { try { sessionStorage.setItem(KHOA, JSON.stringify(p)); } catch { /* trình duyệt chặn thì phiên mất khi tải lại trang */ } };

let thuVien;
/** Nạp sẵn thư viện của Google, để lúc bấm nút thì cửa sổ đăng nhập mở ngay và không bị chặn. */
export const nap = () => thuVien ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
  s.onload = ok; s.onerror = () => { thuVien = null; s.remove(); no(new Fail('Không tải được phần đăng nhập của Google. Bạn kiểm tra mạng, hoặc tắt tiện ích chặn quảng cáo rồi thử lại.')); };
  document.head.append(s);
});

/** Mở cửa sổ Google. Phải gọi từ một lần bấm của người dùng. Trả về { email, scopes }. */
export async function noi(scopes, email) {
  if (!daCai()) throw new Fail('Phần mềm chưa cài mã Google.');
  await nap();
  const r = await new Promise((ok, no) => {
    google.accounts.oauth2.initTokenClient({
      client_id: ID(), scope: ['openid', 'email', ...scopes].join(' '), prompt: email ? '' : 'select_account', ...(email && { login_hint: email }), callback: ok,
      error_callback: e => no(new Fail(e.type === 'popup_failed_to_open' ? 'Trình duyệt chặn cửa sổ của Google. Bạn cho phép cửa sổ bật lên ở trang này rồi bấm lại nhé.' : 'Bạn đã đóng cửa sổ Google nên chưa kết nối.'))
    }).requestAccessToken();
  });
  if (r.error) throw new Fail(r.error === 'access_denied' ? 'Bạn chưa cho phép nên chưa kết nối.' : 'Google từ chối kết nối: ' + (r.error_description || r.error));
  let who; try { who = await (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: 'Bearer ' + r.access_token }, signal: AbortSignal.timeout(20000) })).json(); } catch { throw new Fail('Không kết nối được tới Google. Bạn thử lại sau nhé.'); }
  const mail = String(who.email || '').toLowerCase(); if (!mail) throw new Fail('Google không cho biết email của tài khoản này.');
  if (email && mail !== email) throw new Fail(`Bạn vừa chọn ${mail}, trong khi cần kết nối ${email}.`);
  const p = phien(), co = (r.scope || '').split(' '); p[mail] = { t: r.access_token, het: Date.now() + (r.expires_in - 60) * 1000, scopes: co }; luu(p);
  return { email: mail, scopes: co };
}
export const san = (email, scopes) => { const x = phien()[email]; return x && x.het > Date.now() && scopes.every(s => x.scopes.includes(s)) ? x.t : null; };
export const quen = email => { const p = phien(); delete p[email]; luu(p); };

let hoi, dang; export const datCachHoi = f => { hoi = f; }; // giao diện gắn hộp "Nối lại" vào đây
/** Lấy phiên còn hạn. Hết hạn thì mời người dùng bấm nối lại rồi việc đang làm chạy tiếp. im = true: không hỏi, trả về lỗi. */
export async function phienCua(email, scopes, xin = scopes, im) {
  const t = san(email, scopes); if (t) return t;
  if (im) throw new Fail('Cần kết nối lại Google.', { can: true });
  if (dang) await dang.catch(() => {});
  if (!san(email, scopes)) { dang = hoi(email, () => noi(xin, email)); try { await dang; } finally { dang = null; } }
  const m = san(email, scopes); if (!m) throw new Fail('Bạn chưa đánh dấu đủ các ô cho phép. Bạn kết nối lại và chọn hết các ô nhé.');
  return m;
}
