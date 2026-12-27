# Bàn giao: gộp phần mềm Google Maps vào "Nam Hồng Đăng Bài"

Tệp này viết cho người (hoặc trợ lý AI) nhận việc gộp và chưa biết gì về phần mềm này. Viết ngày 28/12/2026, theo bản mã `dd64062`. Người viết **chưa đọc mã của Nam Hồng Đăng Bài**, nên chỗ nào nói về phần mềm đó là điều cần kiểm tra.

- Mã nguồn: https://github.com/trinhnam90it-web/ghim-viet
- Đang chạy: https://trinhnam90it-web.github.io/ghim-viet/
- Nơi gộp vào: https://trinhnam90it-web.github.io/namhong-dangbai-phat-hanh/online/

## 1. Việc cần làm

Chủ phần mềm muốn mở Nam Hồng Đăng Bài là làm được cả Facebook lẫn Google Maps, bằng một thẻ "Google Maps". Phần Facebook đang dùng hằng ngày phải giữ nguyên.

- **Bước 1:** thêm thẻ "Google Maps", bên trong là nguyên phần mềm này.
- **Bước 2 (chỉ làm khi chủ phần mềm yêu cầu):** soạn một bài rồi đăng cả Facebook và Google Maps.

Làm bản thử ở đường dẫn khác cho chủ phần mềm xem trước, đồng ý rồi mới thay bản đang dùng.

## 2. Những điều làm sai là mất dữ liệu hoặc hỏng

1. **Không đổi tên kho `ghim-viet`, không xóa kho, không đổi tên miền** khi chưa chuyển dữ liệu. Dữ liệu thật (tài khoản đã nối, bài, nhật ký, số sản phẩm tự khai) nằm trong trình duyệt của chủ phần mềm, ở IndexedDB tên `ghim-viet`, gắn với gốc `https://trinhnam90it-web.github.io`. Không có bản nào trên máy chủ. Tới ngày viết tệp này, chủ phần mềm chưa bật sao lưu Google Drive.
2. **Không đổi tên cơ sở dữ liệu `ghim-viet`**, kho `k`, hay các khóa `chung`, `dn:<id>`, `anh:<id>`.
3. **Google Client ID chỉ chạy ở gốc `https://trinhnam90it-web.github.io`.** Hai phần mềm đang cùng gốc nên dùng chung được. Chạy ở tên miền khác thì phải thêm vào Authorized JavaScript origins trong Google Cloud, và phải hỏi chủ phần mềm trước.
4. **Đừng gửi lại đơn xin Business Profile API.** Đã được duyệt. Đừng tạo dự án Google Cloud mới, vì dự án mới có hạn mức bằng 0.
5. **Không thử bằng cách đăng bài, trả lời đánh giá, sửa hay xóa trên hồ sơ thật.** Các việc đó khách nhìn thấy ngay. Dùng doanh nghiệp mẫu trong phần mềm hoặc Google giả lập (mục 7).
6. **Kho công khai:** không đưa client secret, mật khẩu, mã truy cập Facebook, email hay dữ liệu khách lên. Client ID thì để công khai được.
7. Hai trang cùng gốc đọc được dữ liệu của nhau. Đừng nạp thư viện lạ từ bên ngoài vào trang nào trong hai trang, vì nó sẽ với tới cả phiên Facebook lẫn Google.

## 3. Cách gộp đề xuất cho bước 1: khung nhúng

Đặt phần mềm này trong một khung (iframe) ở thẻ mới:

```html
<iframe id="khung-maps" title="Google Maps" style="width:100%;height:100%;border:0"></iframe>
```

```js
// Chỉ nạp khi người dùng mở thẻ lần đầu. Sau đó ẩn hiện, không gỡ khung, để bài đang soạn không mất.
const khung = document.getElementById('khung-maps');
if (!khung.src) khung.src = '/ghim-viet/#tong-quan';
```

Vì sao nên làm vậy:

- Dữ liệu và tài khoản đã nối hiện ra ngay, không phải chuyển, vì cùng gốc.
- Hai bên không đụng tên biến, màu sắc hay CSS của nhau. Lỗi bên này không kéo hỏng bên kia.
- Kho `ghim-viet` cập nhật thì thẻ trong Nam Hồng Đăng Bài tự có bản mới.
- Khách chỉ cần một nền tảng thì ẩn thẻ còn lại.

Đã thử ngày 28/12/2026 bằng trình duyệt thật với Google giả lập, trang mẹ ở đường dẫn khác cùng gốc: khung thấy dữ liệu cũ, nối thêm được một tài khoản trong khung, trang gốc cũng thấy dữ liệu mới. **Chưa thử cửa sổ đăng nhập thật của Google trong khung.** Đây là việc cần thử đầu tiên. Nếu trình duyệt chặn thì để thêm nút mở `/ghim-viet/` ở thẻ trình duyệt riêng.

Cần kiểm tra ở Nam Hồng Đăng Bài:

- Dùng địa chỉ cùng gốc `/ghim-viet/`. Nếu chạy từ tên miền khác, từ tệp trên máy hay trong bản cài Windows thì là kho dữ liệu khác và phần đăng nhập Google có thể không chạy.
- Nếu trang có Content-Security-Policy thì thêm `frame-src 'self'` (giữ nguyên các mục đang có).
- Nếu khung có thuộc tính `sandbox` thì bỏ đi, vì nó chặn cửa sổ đăng nhập và kho dữ liệu.
- Phần mềm này có menu riêng bên trái, màn hình hẹp thì menu xuống dưới. Khung nên rộng từ 1000px và cao hết màn hình để khỏi có hai thanh cuộn.
- Nếu có service worker thì đừng để nó giữ bản cũ của `/ghim-viet/`.

**Không nên chép `docs/app.js` hoặc mã nguồn vào trang của Nam Hồng Đăng Bài ở bước 1.** Mã này chiếm cả trang: tự vẽ vào `#app`, `#side`, `#main`, `#tabs`, `#dlg`, `#noi`, `#toast`, tự dùng phần `#...` của địa chỉ để chuyển màn hình, và CSS áp cho toàn trang.

Các màn hình mở thẳng được bằng phần sau dấu `#`: `tong-quan`, `noi-dung`, `soan`, `tuong-tac` (Đánh giá), `nhat-ky`, `maps-hieu-qua`, `maps-diem-seo`, `ket-noi`. Danh sách đầy đủ nằm ở `V` trong `src/giao-dien/main.js` và `pages` trong `src/giao-dien/nen-tang/google-maps.js`.

## 4. Gợi ý cho bước 2: một bài đăng hai nơi

Bộ máy không dính tới màn hình: mọi việc đi qua `goi(đường dẫn, cách gọi, dữ liệu)` trong `src/loi/may.js`. Các lệnh cần dùng:

| Lệnh | Việc |
|---|---|
| `goi('session')` | Danh sách doanh nghiệp, kênh và nền tảng |
| `goi('media', 'POST', ...)` | Cất ảnh trong trình duyệt, trả mã ảnh. Xem đúng tham số trong `may.js` |
| `goi('contents', 'POST', { business_id, type: 'post', title, body, options, channels, mode })` | Lưu bài. `mode: 'now'` là **đăng thật ngay**, giá trị khác là lưu nháp |

Cách ít rủi ro nhất: trang mẹ gửi chữ và ảnh vào khung bằng `postMessage`, phần này nhận rồi mở sẵn màn hình Soạn bài, chủ phần mềm tự bấm đăng. Phần nhận **chưa có**, phải thêm trong `src/giao-dien/main.js`. Bên nhận phải kiểm tra `event.origin === location.origin`.

Giới hạn cần báo cho người soạn: bài trên Google Maps chỉ kèm ảnh, không kèm video được. Phần mềm cho tới 10 ảnh mỗi bài. Google chỉ nhận ảnh qua link công khai, nên phần mềm đưa ảnh lên Drive của người dùng và mở cho ai có link cũng xem được. Số điện thoại viết trong bài có thể bị Google gỡ, nên dùng nút Gọi.

## 5. Quy tắc chủ phần mềm đã chốt, đừng đổi khi gộp

- Trang web tĩnh, trình duyệt gọi thẳng Google. Không máy chủ, không qua bên trung gian, không phí.
- Người dùng tự bấm đăng. Không tự đăng, không cần hẹn giờ.
- Hai Gmail cùng quản trị một map thì chỉ nhận map của Gmail **kết nối trước** (`src/loi/gop.js`).
- Vào màn hình nào cũng mặc định **Tất cả** các map, số liệu gộp. Muốn xem riêng thì mới chọn map. Mã QR là ngoại lệ, vì mỗi map một link.
- Bấm **Làm ngay** cho một map thì màn hình vẫn ở Tất cả, xong việc quay về đúng trang đang xem.
- "Việc cần làm" ở Điểm SEO chỉ nhắc việc tồn đọng, không nhắc mời khách viết đánh giá.
- Dịch vụ và sản phẩm nhắc riêng, đếm ngược tới **5 dịch vụ** và **6 sản phẩm** mỗi map, đủ thì lời nhắc tự mất.
- Trang Đánh giá mặc định lọc Google Maps.
- Lời trên màn hình là tiếng Việt đơn giản. Máy tính là chính, điện thoại dùng lối tắt.
- Sau này thêm nền tảng khác, nhân bản cho bạn bè và bán. Cách thêm nền tảng: [THEM-NEN-TANG.md](THEM-NEN-TANG.md).

## 6. Đang chạy tới đâu

**Đã chạy với Google thật:** đăng nhập hai Gmail, lấy danh sách hồ sơ, đọc đánh giá, thông tin và số liệu.

**Mới thử với Google giả lập:** đăng bài, ảnh kèm bài, trả lời đánh giá, thêm dịch vụ, sửa thông tin, danh mục phụ, giờ ngày lễ, thêm ảnh và video vào hồ sơ, sao lưu và khôi phục qua Drive. Nếu các phần này lỗi sau khi gộp thì chưa chắc do việc gộp, hãy thử lại ở `/ghim-viet/` để so.

**Google không cho làm qua API:**

- Đăng hoặc đọc sản phẩm. Phần mềm soạn sẵn để đăng tay, và số sản phẩm phải tự khai.
- Gắn video vào bài đăng. Video chỉ đưa vào mục ảnh của hồ sơ: tối đa 30 giây, 75 MB, từ 720p.
- Gắn ảnh vào dịch vụ. Dịch vụ chỉ có tên, giá, mô tả tối đa 300 ký tự, và tùy hồ sơ Google mới cho thêm.

**Giới hạn khác:**

- Phiên Google khoảng một giờ, hết thì bấm nối lại. Đây là cách Google làm với trang không có máy chủ, không phải lỗi.
- Ứng dụng Google đang ở chế độ Testing: chỉ email trong danh sách Test users đăng nhập được. Muốn cho người khác dùng phải làm thêm, xem [CAI-DAT.md](CAI-DAT.md).
- GitHub Pages không cho dùng để kinh doanh phần mềm, bản bán phải đặt nơi khác.

## 7. Bản đồ mã và cách sửa

| Chỗ | Nội dung |
|---|---|
| `src/loi/` | Phần chung: `may.js` (mọi lệnh), `kho.js` (IndexedDB), `google.js` (đăng nhập), `drive.js`, `sao-luu.js`, `nhat-ky.js`, `gop.js` |
| `src/nen-tang/google-maps.js` | Gọi Google |
| `src/giao-dien/` | Màn hình |
| `tinh/cau-hinh.js` | Tên phần mềm và Client ID |
| `docs/` | Bản đóng gói mà trang web dùng. **Không sửa tay** |

- `npm install`, sửa trong `src` hoặc `tinh`, rồi `npm test` (đóng gói và chạy thử với Google giả lập trong `test/google-gia.mjs`, cần Playwright). Đẩy lên `main` là trang đang dùng đổi theo.
- Thêm trường dữ liệu mới thì phải thêm vào phần lọc khi khôi phục trong `src/loi/sao-luu.js`, nếu không khôi phục sẽ mất trường đó.
- Gọi thêm địa chỉ mới thì thêm vào Content-Security-Policy trong `tinh/index.html`.

## 8. Kiểm tra trước khi thay bản đang dùng

1. Phần Facebook đăng nhập, soạn và đăng như cũ.
2. Mở thẻ Google Maps thấy đủ các map đã nối, đúng số như khi mở riêng `/ghim-viet/`.
3. Bấm nối lại Google trong thẻ: cửa sổ đăng nhập mở được. Chủ phần mềm tự đăng nhập.
4. Đang soạn bài, chuyển sang Facebook rồi quay lại: bài còn nguyên.
5. Tải lại trang, và thử trên điện thoại.
6. Mở riêng `/ghim-viet/` vẫn chạy bình thường.

Trước khi làm, nhờ chủ phần mềm vào mục Sao lưu của `/ghim-viet/` tải một bản về máy.
