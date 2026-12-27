/** Lỗi có câu thông báo cho người dùng đọc được. */
export class Fail extends Error { constructor(message, more) { super(message); this.name = 'Fail'; Object.assign(this, more); } }
export const now = (ms = 0) => new Date(Date.now() + ms).toISOString();
export const newId = () => crypto.randomUUID().replaceAll('-', '').slice(0, 24);
/** Mã các ảnh của một nội dung. Bản cũ chỉ có một ảnh, để ở media_id. */
export const anhCua = c => c.media_ids || (c.media_id ? [c.media_id] : []);
export const DRIVE = 'https://www.googleapis.com/auth/drive.file';
