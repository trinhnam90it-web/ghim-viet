# Ghim Việt (tên tạm)

Phần mềm quản lý Google Maps, sau này thêm được nền tảng khác. Là một trang web tĩnh: trình duyệt gọi thẳng Google, không có máy chủ, không qua bên trung gian. Người dùng tự bấm đăng, phần mềm không tự đăng.

- Dữ liệu nằm trong trình duyệt của từng máy, sao lưu sang Google Drive của người dùng.
- Mỗi người đăng nhập Google của mình. Phiên khoảng một giờ, hết thì bấm nối lại.
- **Không đưa mật khẩu, client secret hay dữ liệu khách lên kho này.** Mã OAuth client ID thì để công khai được.

| Thư mục | Nội dung |
|---|---|
| `src/loi/` | Phần chung: dữ liệu, đăng bài, trả lời, sao lưu. Không nhắc tới nền tảng cụ thể nào |
| `src/nen-tang/` | Phần nối với từng nền tảng |
| `src/giao-dien/` | Màn hình. `giao-dien/nen-tang/` là màn hình riêng của từng nền tảng |
| `tinh/` | Trang khung, màu sắc, biểu tượng, `cau-hinh.js` |
| `docs/` | Bản đã đóng gói, GitHub Pages lấy từ đây. Không sửa tay |
| `huong-dan/` | [Cài đặt và nhân bản](huong-dan/CAI-DAT.md), [thêm nền tảng](huong-dan/THEM-NEN-TANG.md), [gộp vào phần mềm khác](huong-dan/GOP-VAO-PHAN-MEM-KHAC.md) |

Sửa xong chạy `npm install` rồi `npm test`: đóng gói vào `docs/` và chạy thử trong Chromium với Google giả lập (cần Playwright).
