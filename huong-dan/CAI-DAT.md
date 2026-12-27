# Cài đặt và nhân bản

Tên nút của Google và GitHub có thể khác một chút khi họ đổi giao diện.

## 1. Bật trang web

Trong kho trên GitHub: Settings, Pages, chọn nhánh `main`, thư mục `/docs`, bấm Save. Tài khoản GitHub miễn phí chỉ bật được khi kho để công khai.

## 2. Tạo mã Google

Làm trong đúng dự án Google Cloud đã được duyệt quyền Business Profile API.

1. APIs & Services, Library: bật Google My Business API (bài đăng, ảnh), Business Profile Reviews API (đánh giá), My Business Account Management API, My Business Business Information API, Business Profile Performance API và Google Drive API.
2. Google Auth Platform: điền tên phần mềm và email. Mục Data Access thêm hai quyền `business.manage` và `drive.file`.
3. Clients, Create client, loại **Web application**. Mục **Authorized JavaScript origins** điền địa chỉ gốc của trang, ví dụ `https://trinhnam90it-web.github.io` (không có phần sau tên miền). Không cần điền redirect URI.
4. Chép **Client ID** (đuôi `.apps.googleusercontent.com`) vào `tinh/cau-hinh.js`, chạy `npm run dong-goi`, rồi đưa lên GitHub. **Không dùng tới client secret.**
5. Mục Audience: khi còn ở chế độ Testing thì chỉ các email trong danh sách Test users vào được. Muốn cho người khác dùng thì chuyển sang In production. Chưa được Google xác minh thì người dùng thấy trang cảnh báo và tối đa 100 người.

## 3. Dùng lần đầu

Mở trang, vào **Nền tảng & kết nối** để kết nối Google Maps và chọn hồ sơ, rồi vào **Sao lưu** để kết nối Google Drive.

Sang máy khác: mở cùng địa chỉ, vào Sao lưu, kết nối cùng Drive, bấm Khôi phục ở bản mới nhất. Hai máy không tự gộp dữ liệu của nhau, máy nào khôi phục thì nhận đúng bản đã chọn.

## 4. Nhân bản

- **Cho bạn bè:** gửi địa chỉ trang. Mỗi người đăng nhập Google của họ, dữ liệu nằm trên máy của họ.
- **Bản riêng cho một khách:** chép cả thư mục `docs/` lên nơi chứa trang tĩnh khác, sửa `cau-hinh.js`, và thêm tên miền mới vào Authorized JavaScript origins.
- **Bán:** GitHub Pages không cho dùng để kinh doanh phần mềm, nên bản bán cần đặt ở nơi khác. Mã của trang web ai mở cũng xem được, nên muốn khóa theo từng khách thì phải làm thêm phần cấp phép.

## Cần thử với tài khoản thật

Google Maps chỉ nhận ảnh qua link công khai. Phần mềm đưa ảnh lên thư mục "Ghim Việt - ảnh đăng bài" trong Drive của người dùng và cho xem bằng link. Cách này mới thử với Google giả lập, cần đăng một bài thật để chắc chắn.
