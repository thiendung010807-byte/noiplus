# NỘI+ v4.0 — Compact native-style UI

## Thay đổi giao diện v4

- Thanh thương hiệu, cài PWA, chuông và avatar chỉ xuất hiện ở Trang chủ. Điều hướng dưới vẫn giữ nguyên; cài đặt và trung tâm thông báo vẫn truy cập được qua Cá nhân.
- Lịch học: toàn bộ 7 thứ (T2–CN) vừa chiều rộng màn hình, 24 giờ từ 00:00 tới 23:59, cuộn dọc trong lưới, tiêu đề thứ cố định; không còn thẻ tiết tiếp theo. Vạch giờ thực dùng giờ thiết bị. Vuốt trái/sang phải để chuyển kỳ, không cuộn ngang trong lưới. Trên desktop có mũi tên kỳ trước/sau và phím trái/phải khi focus lưới. Bấm tháng/năm mở lịch chọn ngày (có dấu chấm ngày có lớp); chọn ngày giữ nguyên dạng xem; chạm ngày ở đầu lưới tuần mở chế độ ngày. Nút biểu tượng ngày/tuần đổi dạng xem; nút reload chỉ hiện khi khác kỳ hiện tại. Bánh răng mở các thiết lập nhắc tiết, bản tin mỗi ngày và dạng xem mặc định. Thêm môn bằng dấu cộng nổi; ngày mặc định theo ngày đang chọn. Cuộn dọc tự về gần giờ hiện tại khi vào lịch hoặc bấm reload, giữ vị trí cuộn khi đổi kỳ/sửa môn. Tất cả nhắc lịch, lịch lặp và dữ liệu cũ vẫn sử dụng được.
- Deadline: lọc dạng thanh cuộn ngang, tự căn giữa mục đang chọn; dấu cộng nổi; hoàn thành công việc qua dialog xác nhận, hủy/đóng không thay đổi dữ liệu. Bỏ tích công việc hoàn thành để mở lại, không cần xác nhận. Lịch nhắc chỉ được cập nhật sau khi lưu.
- GPA, ghi chú, chi tiêu có dấu cộng nổi; bỏ mô tả đầu trang lặp lại; thu nhỏ card và khoảng cách. Các mục tính điểm dự kiến, bảng quy đổi, điểm mục tiêu, giao dịch tháng khác và lịch sử 7 ngày được thu gọn, chạm để mở. Thư mục ghi chú cuộn ngang; tạo/quản lý bằng biểu tượng. Cài đặt ngân sách và tập trung dùng bánh răng.
- Vẫn giữ localStorage key `noiplus-v1`, không đổi dữ liệu backend, khóa VAPID, manifest hoặc API. Service Worker cache mới `noiplus-v4`. Sao lưu JSON trước khi thay bản đang triển khai; giữ domain và DATA_DIR cũ.

## Kiểm thử v4

`npm test` chạy 9 nhóm kiểm thử Node: 7 nhóm hồi quy và 2 nhóm mới về ngày/tuần, chọn tháng, thao tác vuốt mô phỏng, căn lọc, dialog xác nhận. Test handler sử dụng DOM giả lập, không phải test layout hoặc gesture thực tế. Môi trường trình duyệt từ chối mở URL ứng dụng (ERR_BLOCKED_BY_ADMINISTRATOR), vì vậy chưa xác minh kích thước bố cục, thao tác cuộn/vuốt, PWA/Web Push trên trình duyệt thật. Cần kiểm tra trên iOS Safari và Android Chrome, màn hình 320/375/390/430px: 7 thứ vừa màn hình, chiều cao/safe area không đè nav, cuộn tới 23:59, vuốt qua tuần mới/cũ, vuốt dọc không chuyển kỳ, chọn ngày và chuyển chế độ, reload, deadline hủy/xác nhận và căn giữa mọi mục, nhắc tiết học/bản tin/notification, giữ dữ liệu cũ sau update. Khi lớp ngắn hoặc nhiều lớp trùng, chữ có thể bị cắt trong ô tuần; chạm lớp hoặc đổi dạng ngày để xem chi tiết.

---

# NỘI+ — Student Space · v3.0

PWA mobile-first tiếng Việt, dành cho sinh viên Ban Đối nội. Giao diện cam đất/kem; ưu tiên học tập và đời sống. Hai phân hệ Công việc ban và Kết nối chỉ là Coming soon.

## 1. Chạy trên Windows / macOS / Linux

Cài Node.js 20 trở lên, giải nén, mở terminal tại thư mục `noiplus`, chạy:

```sh
npm install
npm start
```

Mở http://localhost:3000. Nếu muốn thử phần học tập trước mà chưa cài thư viện, `node server.mjs` vẫn chạy; Web Push sẽ bị tắt. Không mở index.html trực tiếp bằng file://.

## 2. Chức năng

- Dashboard tổng hợp việc chưa xong, tiết học hôm nay, số phiên tập trung.
- Deadline: thêm, sửa, xóa, ưu tiên, phân loại, hoàn thành, lọc, hạn và thời điểm nhắc.
- Thời khóa biểu lưới tuần theo giờ, vạch thời gian thực, đếm ngược đến tiết tiếp theo, đổi tuần, chế độ danh sách, màu môn, ngày bắt đầu/kết thúc, nhắc chung hoặc riêng từng tiết. Lưới đủ 00:00–23:59, tiết tiếp theo dưới bảng, tự cuộn đến giờ hiện tại, chu kỳ lặp 0–12 tuần và bản tin lịch học ngày.
- NEU/HUST: GPA kỳ, CPA, bảng quy đổi điểm theo tín chỉ, phân kỳ, loại trừ học phần đặc biệt, nhập F chính thức, tính điểm học phần dự kiến và điểm thi cần đạt. Chọn trường khi onboarding hoặc trong Cá nhân/GPA.
- Chi tiêu: thu/chi, danh mục, ngân sách tháng, hạn mức tự chia theo số ngày còn lại hoặc cố định, tổng kết ngày qua Web Push, lịch sử 7 ngày, biểu đồ donut theo tháng và mục tiêu tiết kiệm có lịch sử góp/rút.
- Ghi chú: trình soạn toàn màn hình, tự lưu, tìm kiếm, nhập tiếng Việt qua SpeechRecognition nếu trình duyệt hỗ trợ, thư mục, ghim, checklist, chèn ảnh dưới nội dung.
- Pomodoro tùy chỉnh 1–180 phút, chuông Web Audio khi app mở, tạm dừng/đặt lại, khôi phục từ mốc thời gian, đếm phiên khi app được mở lại.
- Hướng dẫn 4 bước khi mở lần đầu, bỏ qua hoặc xem lại, biệt danh cá nhân và chọn trường.
- PWA: manifest, biểu tượng, service worker cache app shell, thanh điều hướng mobile, nút cài đặt, hướng dẫn thủ công cho iOS.
- Web Push: xin quyền khi người dùng bấm, đăng ký thiết bị, gửi thử, nhắc deadline/Pomodoro/lịch học/bản tin ngày/tổng kết chi tiêu do server chạy lịch; nhấn thông báo mở đúng màn hình.
- Sao lưu/khôi phục JSON. Dữ liệu cá nhân lưu localStorage trên thiết bị, không có tài khoản hoặc đồng bộ cloud ở MVP. Các dữ liệu không tự chuyển từ browser này sang browser khác hoặc sang Home Screen app nếu nền tảng tách storage. Hãy sao lưu trước khi đổi thiết bị/xóa dữ liệu. Không phải kho mã hóa; tránh lưu mật khẩu hoặc dữ liệu nhạy cảm.

## 3. Triển khai HTTPS cho 23 thành viên

Dùng một Node.js host hoặc VPS với HTTPS reverse proxy và **tiến trình chạy liên tục**, không sleep; app cần chạy ở root của domain. Dockerfile có sẵn. Ví dụ:

```sh
docker build -t noiplus .
docker run -d --restart unless-stopped --name noiplus -p 3000:3000 -v noiplus-data:/app/data -e VAPID_SUBJECT=mailto:you@your-domain.example noiplus
```

Thay email bằng email quản trị thực. Trỏ domain HTTPS/reverse proxy về port 3000. Khi triển khai ngoài Docker, đặt `PORT`, `DATA_DIR` và `VAPID_SUBJECT` bằng biến môi trường. Server tự tạo cặp khóa VAPID khi `web-push` có sẵn, lưu ở `DATA_DIR/vapid.json`. Có thể truyền `VAPID_PUBLIC_KEY` và `VAPID_PRIVATE_KEY` thay thế. Giữ cặp khóa ổn định, bảo mật khóa private và không commit thư mục data. File `push-store.json` giữ subscription và lịch nhắc. Cần volume bền vững, không chạy nhiều replica cùng ghi JSON; nếu mở rộng, chuyển sang PostgreSQL và worker riêng.

Không chỉ deploy thư mục public lên Vercel/Cloudflare Pages rồi kỳ vọng thông báo nền tự hoạt động. Frontend có thể chạy tĩnh nhưng backend Web Push phải có nơi chạy thường trực. Chi phí tùy hosting, không cam kết miễn phí. `GET /api/health` cho biết `pushEnabled`. Hệ thống không gửi bảng điểm, ghi chú hay toàn bộ giao dịch lên server. Khi bật nhắc lịch học chi tiết, server lưu tên môn, giờ và phòng học trong payload; khi bật tổng kết chi tiêu, server lưu tổng tiền và chênh lệch hạn mức đã đồng bộ. Nội dung có thể hiện trên màn hình khóa. Có thể tắt từng tính năng; không dùng để lưu dữ liệu nhạy cảm. Server vẫn lưu endpoint, khóa subscription, mã thiết bị ngẫu nhiên và thời gian nhắc; bảo vệ các dữ liệu đó. API dùng capability token thiết bị, hạn chế endpoint push, rate limit và giới hạn số thiết bị; trước khi mở công khai rộng rãi cần kiểm tra bảo mật, thêm xác thực/giám sát và chính sách lưu giữ dữ liệu.

## 4. Cài đặt & test Web Push trên máy thật

- Android/Chrome hoặc desktop Chrome/Edge: mở URL HTTPS → Cài ứng dụng; nếu browser chưa phát install prompt, dùng menu trình duyệt.
- iOS/iPadOS 16.4+: mở Safari → Chia sẻ → Thêm vào màn hình chính → mở NỘI+ bằng icon vừa thêm; chọn Mở dưới dạng ứng dụng web nếu có tùy chọn.
- Trong NỘI+ → Cá nhân → Bật thông báo → cho phép → Gửi thử. Tạo deadline và đặt giờ nhắc sau hiện tại 2–3 phút, lưu khi online, đóng app, chờ thông báo. Nhấn thông báo để mở Deadline.
- Web Push chỉ hoạt động khi thiết bị hỗ trợ, người dùng cấp quyền, server đã đồng bộ lịch và có Internet. Giờ nhận không được đảm bảo chính xác tuyệt đối; hệ điều hành có thể trì hoãn. Nếu sửa/xóa nhắc lúc offline, server chỉ biết thay đổi khi app kết nối lại. Nếu lưu giờ nhắc offline và nó đã qua trước khi kết nối lại, app không gửi bù. Tối đa 500 lịch nhắc tương lai / thiết bị, trong vòng 366 ngày. Tiến trình kiểm tra lịch khoảng 5 giây/lần và thử lại lỗi tạm thời.
- Test offline: mở app một lần online, chờ service worker cài, bật chế độ máy bay và mở lại app, tạo deadline/ghi chú. Tắt chế độ máy bay để đồng bộ nhắc tương lai.

Tham khảo: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable và https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/.

## 5. Cấu trúc

```
noiplus/
  public/
    index.html             App shell
    style.css              Responsive UI
    app.js                 Tính năng, local storage, onboarding, Web Push client
    manifest.webmanifest   Cấu hình cài đặt
    sw.js                  Offline và xử lý push
    icons/                 Icon 192/512, maskable, Apple touch icon
  server.mjs               Static server + Web Push API + scheduler
  tests/smoke.test.mjs     Kiểm thử tự động cơ bản
  package.json
  Dockerfile
```

Đổi phiên bản cache trong `sw.js` mỗi lần cập nhật asset để service worker nhận bản mới. App dùng HTML/CSS/JS thuần, Node HTTP + web-push; không cần build frontend. Có thể chuyển sang React/Supabase ở giai đoạn tiếp theo. Dữ liệu mặc định trống, không tạo dữ liệu giả cho sinh viên.

## 6. Trạng thái kiểm thử tại thời điểm bàn giao

- `node --check` cho app.js, sw.js, server.mjs: đạt.
- `npm test`: 7 nhóm kiểm thử đạt (manifest/asset offline, logic render/GPA, HTTP/API, chu kỳ lịch, bản tin ngày, ghi chú, ngân sách và mục tiêu).
- Môi trường kiểm thử chưa có `web-push` (health pushEnabled=false); Web Push thật và scheduler gửi ra ngoài chưa kiểm thử end-to-end.
- Chromium headless chặn điều hướng localhost và URL mô phỏng với ERR_BLOCKED_BY_ADMINISTRATOR. Chưa kiểm thử giao diện trực tiếp, thao tác browser, offline thực, cài app hay Safari/iOS/Android thật. Cần chạy checklist mục 4 trước khi phát cho thành viên.
- MVP chưa có Google OAuth, DB cloud, đồng bộ đa thiết bị hoặc chức năng quản trị. Giai đoạn sau có thể tích hợp Supabase Auth + RLS, lưu dữ liệu cá nhân và triển khai các phân hệ Coming soon.

## 7. Quy tắc và giới hạn

- NEU: Quyết định 712/QĐ-ĐHKTQD (03/06/2025), Điều 11, 14; bảng quy đổi và hướng dẫn: https://fit.neu.edu.vn/post/huong-dan-tinh-diem-hoc-phan-va-diem-trung-binh-tich-luy-tai-neu . A+ từ 9,0; D từ 4,5.
- HUST: Quyết định 5445/QĐ-ĐHBK (28/05/2025), Điều 5, 7; https://smse.hust.edu.vn/vi/download/Danh-cho-sinh-vien/quy-che-dao-tao-dai-hoc-2025-5445-qd-dhbk.html . A+ từ 9,5; D từ 4,0. Điểm quá trình/cuối kỳ dưới 3 (dưới 5 với học phần tốt nghiệp) là điểm liệt.
- GPA tính theo điểm chính thức của mỗi học phần, nhân số tín chỉ, làm tròn 2 chữ số. Nhập một bản ghi chính thức/học phần; khi học lại/cải thiện, sửa bản ghi theo điểm trường công nhận. NEU có quy định giới hạn điểm cải thiện; không tự áp trần hay tự chọn lần học vì phụ thuộc tình trạng học phần. Các học phần không tính GPA chọn “Không tính GPA”. Công cụ dự kiến không thay thế bảng điểm chính thức hoặc quy định riêng của từng chương trình/khóa.
- Ngân sách tự chia = max(0, floor((ngân sách tháng − chi trước ngày đó) / số ngày còn lại kể cả ngày đó)). Thu nhập không tự cộng vào ngân sách đã đặt. Lịch sử 7 ngày tính lại theo thiết lập hiện tại. Tổng kết tại giờ đã chọn, dựa trên giao dịch đã đồng bộ gần nhất, không phải dữ liệu ngân hàng hay chốt sổ cuối ngày.
- Nhắc lịch học và tổng kết ngày được tạo trước tối đa 35 ngày kể từ lần app đồng bộ, giới hạn chung 500 job sớm nhất; app đồng bộ khi lưu, mở lại, có mạng, hoặc mỗi 15 phút khi chạy. Mở app định kỳ để gia hạn lịch. Không đồng bộ lịch tự động từ cổng trường; lịch tuần do sinh viên nhập, nghỉ lễ/đổi lịch cần tự cập nhật. Giờ theo múi giờ thiết bị.
- Nhập giọng nói sử dụng Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition . Cần trình duyệt hỗ trợ, quyền mic và có thể cần Internet; dịch vụ nhận diện có thể xử lý giọng nói trên máy chủ của nhà cung cấp trình duyệt. Nếu không hỗ trợ, dùng mic bàn phím hệ điều hành.
- Chuông Pomodoro chạy tối đa khoảng 20 giây khi app đang mở, âm thanh đã được cho phép, có thể thử/tắt chuông; khi khóa màn hình/đóng app dùng Web Push, không thể đảm bảo âm thanh báo thức hệ thống hoặc giờ chính xác như app native.
- Nâng cấp v1/v2: giữ nguyên origin và volume data/VAPID; app sử dụng cùng khóa localStorage, tự bổ sung cấu hình mới. Sao lưu JSON trước nâng cấp. Dữ liệu cũ thiếu trường sẽ được đưa qua onboarding lại một lần. Service Worker cache `noiplus-v3`.

### Checklist kiểm thử thiết bị thật bổ sung

1. Tạo lớp 10 phút nữa và nhắc trước 5 phút; xác nhận phòng học, đổi giờ/hủy và kiểm tra lịch đã đồng bộ.
2. Kiểm tra NEU/HUST với điểm 4,4 và 9,2; thử học phần loại trừ, F, đổi học kỳ.
3. Đặt hạn mức ngày 100.000đ, nhập chi 70.000đ rồi 50.000đ; thử tổng kết sau 2 phút, kiểm tra nội dung và bật/tắt.
4. Viết ghi chú, thoát/mở lại, tìm kiếm, thử micro tiếng Việt và chế độ bàn phím.
5. Đặt tập trung 1 phút; thử chuông khi mở, Web Push khi đóng, tạm dừng và đặt lại.


## 8. Điểm mới v3 và kiểm thử bổ sung

### Lịch học
- Bảng thời gian đứng trên thẻ Tiết tiếp theo, đủ 00:00–23:59. Cuộn dọc theo giờ, ngang theo thứ. Nút Giờ hiện tại đưa về vị trí thời gian thực; Hôm nay về tuần hiện tại.
- Chu kỳ lặp: nhập N từ 1–12 tuần. Tuần mốc chứa ngày bắt đầu (thứ Hai đến Chủ nhật), và chỉ hiện ngày nằm trong phạm vi từ ngày bắt đầu đến ngày kết thúc, nếu có. N=0 là tiết một lần, bắt buộc ngày bắt đầu trùng thứ đã chọn. Lịch cũ thiếu chu kỳ mặc định lặp hàng tuần.
- Thời khóa biểu → Nhắc lịch → Bản tin lịch học mỗi ngày: bật, chọn giờ (mặc định 06:30), chọn có gửi vào ngày trống hay không. Bản tin độc lập với nhắc từng tiết, bao gồm các tiết theo thứ tự giờ, tên môn, phòng, giờ bắt đầu/kết thúc. Mặc định tắt để tôn trọng quyền riêng tư; bật Web Push riêng trong Cá nhân. Backend tránh tạo lại bản tin đã gửi cùng ngày khi thay đổi giờ trong ngày đó (trong cửa sổ lưu lịch sử gửi). Không cam kết exactly-once nếu tiến trình lỗi ngay sau khi gửi nhưng trước khi lưu. Khi có quá nhiều nội dung, bản tin có thể bị rút gọn để vừa kích thước Web Push; thiết bị có thể thu gọn hiển thị. Bấm để mở lịch. Lịch được lập trước 35 ngày như các lời nhắc khác, chỉ cập nhật khi app online; không gửi bù nếu giờ đã qua.

### Ghi chú
- Tạo, đổi tên, xóa thư mục; xóa thư mục không xóa ghi chú mà đưa về Chưa phân loại. Trong editor chọn thư mục đích, ghim/bỏ ghim, thêm/xóa checklist, đánh dấu đã xong; tìm kiếm bao gồm nội dung checklist. Ghi chú ghim lên đầu danh sách đang lọc.
- Chọn ảnh từ thiết bị bằng nút + Ảnh. Ảnh nằm trong vùng Hình ảnh dưới phần văn bản/checklist, không phải editor rich-text chèn tại vị trí con trỏ. Ảnh chuyển JPEG tối đa 1200px/cạnh, nén chất lượng 0,72; tối đa 12 ảnh/ghi chú, tối đa 2,5 triệu ký tự base64 cho tất cả ảnh để giảm nguy cơ hết quota localStorage. Nếu trình duyệt báo hết dung lượng, app báo lỗi và không xác nhận ảnh đã lưu. HEIC và một số định dạng phụ thuộc khả năng giải mã trình duyệt. Bản sao JSON bao gồm ảnh, checklist, thư mục, trạng thái ghim. Không tải ảnh lên máy chủ; không đồng bộ đa thiết bị.

### Chi tiêu
- Biểu đồ phân bổ theo danh mục chỉ tính khoản chi, có chọn tháng, hiển thị số tiền và tỷ lệ. Quỹ tiết kiệm hỗ trợ nhiều mục tiêu, số tiền đích, ngày dự kiến (không bắt buộc), tiến độ, số tiền còn thiếu, số tiền/ngày ước tính, lịch sử góp/rút; không cho rút quá số dư. Góp/rút là ghi nhận quỹ riêng, không tự thay đổi số dư ngân sách chi tiêu hoặc tạo giao dịch; tránh ghi nhận chi tiêu hai lần.

### Mobile
- Viewport maximum-scale=1/user-scalable=no, touch-action và sự kiện gesture của Safari; font trường nhập trên mobile tối thiểu 16px để hạn chế tự phóng to khi focus. Vẫn hỗ trợ cuộn dọc/ngang. Một số trình duyệt/hệ điều hành có thể ghi đè vì lý do trợ năng; không thể bảo đảm khóa zoom tuyệt đối trên mọi máy. Không khóa zoom cấp hệ điều hành.

### Kiểm thử thực tế trước khi ra mắt
1. Tạo lớp thứ Hai lặp 2 tuần, kiểm tra tuần mốc, tuần bỏ qua, tuần kế tiếp; thử tiết một lần, lịch đêm 23:00–23:59 và đổi tuần.
2. Bật bản tin, đặt giờ sau hiện tại 2–3 phút, tạo 2–3 tiết trong ngày, đóng ứng dụng, xác nhận chỉ một bản tin chứa danh sách đúng thứ tự. Đổi giờ sau khi đã gửi và kiểm tra không nhận bản tin thứ hai cùng ngày. Thử ngày không có tiết và tùy chọn tắt/bật riêng.
3. Tạo thư mục, thêm ghi chú, checklist, ảnh; ghim, tìm, reload, di chuyển ghi chú, xóa thư mục. Xuất JSON, nhập lại để kiểm tra ảnh/checklist; thử thiết bị gần hết dung lượng và offline.
4. Tạo giao dịch ở nhiều tháng/danh mục; kiểm tra biểu đồ không tính khoản thu. Tạo mục tiêu 500.000đ, góp 100.000đ, rút 20.000đ, kiểm tra 16%; kiểm tra rút quá số dư bị từ chối.
5. Trên Android Chrome/iPhone Safari và PWA đã cài: thử pinch/double-tap, mở bàn phím trong editor, cuộn lịch, chạm các nút. Kiểm thử Web Push/mic/chuông từ mục 4 và các mục trên.
6. Trước nâng cấp: xuất JSON, giữ nguyên domain HTTPS và volume backend chứa VAPID/push-store, triển khai v3, mở lại app để service worker cập nhật, xác nhận dữ liệu v2 vẫn còn. Nếu vẫn thấy UI cũ, đóng tất cả tab/app NỘI+ rồi mở lại khi có mạng. Không xóa dữ liệu site nếu chưa sao lưu.
