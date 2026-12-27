# Thêm một nền tảng mới

Không cần sửa cấu trúc dữ liệu hay các trang chung. Có bốn việc:

1. Tạo `src/nen-tang/<ten>.js`, trả về một đối tượng theo hợp đồng dưới đây, rồi thêm một dòng vào `src/nen-tang/index.js`.
2. Tạo `src/giao-dien/nen-tang/<ten>.js` (menu và màn hình riêng, theo mẫu `google-maps.js`), rồi thêm một dòng vào `src/giao-dien/nen-tang/index.js`.
3. Nếu nền tảng không dùng tài khoản Google: thêm phần đăng nhập cạnh `src/loi/google.js`, rồi chọn theo `provider` trong hàm `phien` và lệnh `connect` của `src/loi/may.js`. Nền tảng đó phải cho trang web gọi thẳng (CORS). Thêm địa chỉ API vào Content-Security-Policy trong `tinh/index.html`.
4. Thêm phần thử vào `test/`.

## Hợp đồng của phần nối

| Mục | Ý nghĩa |
|---|---|
| `id`, `name`, `provider`, `scopes`, `xinThem` | Mã, tên hiển thị, nhà cung cấp đăng nhập, quyền bắt buộc, quyền xin thêm |
| `contentTypes` | Loại nội dung hỗ trợ: `post`, `product`, `service` |
| `manualReason(content)` | Câu giải thích nếu phải đăng tay, hoặc `null` |
| `validate(content, info)` | Ném `Fail` nếu nội dung chưa hợp lệ |
| `listChannels(token)` | Danh sách `{externalId, name, note, data}` để người dùng chọn |
| `cungMot(a, b)` | Hai kênh `{external_id, data}` có phải cùng một trang, hồ sơ không, kể cả khi lấy từ hai tài khoản. Trùng thì chỉ giữ của tài khoản kết nối trước |
| `sync({channel, token, state, now})` | Làm một phần việc đồng bộ. Trả `{name, info, data, interactions, metrics, removeUnseenSince, note, state, more}`. `note` là câu báo cho người dùng khi chỉ lấy được một phần |
| `reply`, `publish`, `unpublish` | Trả lời (trả `{ref, link}`), đăng bài (nhận `mediaUrls`, trả `{externalId, link, tt, ghi}`), gỡ bài. Lỗi mà bài có thể đã lên thì gắn `unsure: true`, phiên hỏng thì `hetPhien: true`, nền tảng chắc chắn từ chối thì `sai: true` |
| `themTep({channel, token, tep})` | Thêm một ảnh hoặc video vào hồ sơ, trang, trả `{ref, link}` (không bắt buộc) |
| `linkXem(channel)`, `kiemTra({channel, token, muc})` | Link để người dùng mở xem, và hỏi nền tảng xem một dòng nhật ký đã hiện chưa, trả `{tt, link, ghi}`. Nghĩa của `tt` ở `src/loi/nhat-ky.js` |
| `viec` | Các việc riêng của nền tảng, gọi qua `channels/<id>/viec/<tên>`. Trả `{ra, luu: {info, data}}` (không bắt buộc) |
| `editable`, `updateInfo` | Các mục thông tin sửa được từ phần mềm |

Dữ liệu riêng của nền tảng để trong `data` của kênh và `options` của nội dung.
