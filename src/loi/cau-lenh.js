// Câu lệnh soạn sẵn để người dùng dán vào Claude, ChatGPT...
const about = b => `- Tên: ${b.name}\n- Ngành: ${b.info.cat || ''}\n- Địa chỉ: ${b.info.addr || ''}\n- Giờ mở cửa: ${b.info.hours || ''}\n- Website: ${b.info.web || ''}\n- Giới thiệu: ${b.info.desc || ''}`;
export function contentPrompt(b, { type, kind, topic, platforms }) {
  const w = type === 'post' ? 'một bài đăng kiểu ' + (kind || 'tin cập nhật').toLowerCase() : type === 'service' ? 'mô tả một dịch vụ' : 'mô tả một sản phẩm';
  return `Viết ${w} để đăng lên ${platforms} cho doanh nghiệp sau.\n${about(b)}\n\nChủ đề: ${topic || '(chọn chủ đề)'}\n\nYêu cầu:\n- Tiếng Việt tự nhiên, ${type === 'service' ? 'dưới 250 ký tự' : '80 đến 150 từ'}.\n- Dòng đầu là tiêu đề dưới 58 ký tự, dòng sau là nội dung.\n- Không ghi số điện thoại trong bài, không dùng hashtag, không dùng biểu tượng cảm xúc.\n- Không tự bịa giá, khuyến mãi hay cam kết.\n- Kết thúc bằng một lời mời cụ thể.\n- Chỉ trả về tiêu đề và nội dung.`;
}
