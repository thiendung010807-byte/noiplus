# NỘI+ 5.3 – Vercel Edition

Bản chuyển đổi từ NỘI+ v5. Giữ giao diện compact, animation, PWA-only, splash, onboarding, GPA NEU/HUST, deadline, thời khóa biểu, chi tiêu, ghi chú, Pomodoro và Coming soon. Đăng nhập Google là bắt buộc khi sử dụng app đã cài lần đầu. Phiên đã đăng nhập có cache cục bộ để dùng offline.

## 1. Kiến trúc và phạm vi

- Vercel static `public/` + một Node.js Function `api/gateway.js`, không cần VPS, Docker hay tiến trình Node chạy 24/7.
- Supabase Auth Google OAuth (PKCE), PostgreSQL lưu snapshot riêng từng `auth.uid()`, RLS, compare-and-swap bằng `revision`. Không có màn hình quản trị đọc dữ liệu sinh viên.
- Supabase Cron + pg_net gọi `/api/dispatch` mỗi phút khi có lịch đến hạn; khóa bí mật Cron. SQL claim theo lease tránh hai worker cùng xử lý; vẫn có khả năng gửi lặp nếu worker chết sau khi gửi trước khi ghi trạng thái.
- Các dữ liệu đồng bộ: hồ sơ, trường, deadline, lớp/chu kỳ, điểm, ghi chú (ảnh đã nén, checklist, thư mục, ghim), giao dịch, ngân sách, mục tiêu tiết kiệm, số phiên hoàn thành, tùy chọn học/chi tiêu/tập trung. Đồng hồ đang chạy, quyền thông báo, đăng ký thiết bị, trạng thái hiển thị hướng dẫn quyền thông báo là cục bộ từng thiết bị.
- Mỗi lần mở app, quay lại online, thay đổi dữ liệu, hoặc mỗi 30s khi foreground: đồng bộ. Không liên tục tải snapshot ảnh nếu revision không đổi. Nếu cả hai thiết bị chỉnh sửa từ cùng revision, app báo xung đột, cho chọn bản máy hoặc cloud; không tự hợp nhất từng bản ghi. Xuất JSON trước khi giải quyết xung đột. Không hứa đồng bộ tức thì khi app đóng.
- Nhắc chung được cập nhật trên tất cả thiết bị đã đăng ký của tài khoản, phiên tập trung đang chạy chỉ trên thiết bị bắt đầu. Mỗi thiết bị có thể nhận một thông báo cho cùng sự kiện. Dữ liệu lịch nhắc được dựng trước tối đa 35 ngày và 500 lần/đợt; mở app định kỳ để gia hạn, đúng giờ theo múi giờ máy lập lịch (nên dùng Asia/Ho_Chi_Minh). Tổng kết chi tiêu dựa trên giao dịch đã đồng bộ; nếu sửa offline chưa gửi cloud, thông báo có thể cũ. Cron theo phút, push không đảm bảo giao đúng giây.
- Snapshot giới hạn 3.7 MB UTF-8; ảnh ghi chú vẫn giới hạn tổng 2.5 triệu ký tự base64 và tối đa 12 ảnh/ghi chú như v3. Chưa dùng Supabase Storage riêng cho ảnh. Khi đạt giới hạn, giảm ảnh hoặc xuất bản sao; app giữ thay đổi cục bộ và báo chưa đồng bộ.
- Không giới hạn danh sách 23 email ở bản này: ai có URL và tài khoản Google hợp lệ đều có thể tạo không gian riêng. Không chia sẻ dữ liệu giữa người dùng; chưa có quản lý thành viên. Đây không phải mã hóa đầu cuối: người quản trị DB có quyền hạ tầng, tránh lưu dữ liệu quá nhạy cảm. Token phiên nằm trong localStorage của PWA, không dùng máy công cộng. Luôn giữ CSP, HTTPS, khóa bí mật trên server.

## 2. Chuẩn bị tài khoản

Tạo GitHub cá nhân, Vercel Hobby (dự án cá nhân phi thương mại), Supabase Free, Google Cloud project. Có thể dùng domain `.vercel.app` miễn phí. Kiểm tra hạn mức/chính sách hiện hành của dịch vụ. Supabase Free có thể pause khi hoạt động thấp, nên không cam kết thông báo 24/7.

Tài liệu chính thức:
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/cron/quickstart
- https://supabase.com/docs/guides/database/extensions/pg_net
- https://vercel.com/docs/functions

## 3. Supabase

1. Dashboard https://supabase.com/dashboard → New project. Chọn region gần Việt Nam (Singapore nếu có), tạo password DB mạnh, lưu riêng.
2. SQL Editor → New query → dán toàn bộ `supabase/schema.sql` → Run **một lần**. Nếu chạy lại sau khi đã tạo policy, câu lệnh create policy có thể báo tồn tại; không xóa dữ liệu để khắc phục. Kiểm tra Table Editor có `np_state`, `np_login`, `np_devices`, `np_jobs`, RLS được bật.
3. Settings / API Keys (hoặc Connect) lấy `Project URL`, legacy `anon` key và `service_role` key. Bản này dùng legacy JWT keys qua Supabase REST. Không chia sẻ service_role hoặc đưa vào frontend/GitHub. Nếu project không cấp legacy keys, cần điều chỉnh REST auth theo loại key mới trước khi dùng.
4. Bật Google ở Authentication → Sign In / Providers → Google. Cần Client ID và Client Secret ở bước 4 dưới đây.

## 4. Google OAuth

1. Truy cập https://console.cloud.google.com/ → chọn/tạo project. Google Auth Platform → Branding/Audience/Data Access (hoặc OAuth consent screen). App name `NỘI+ Student Space`, email hỗ trợ của bạn. Audience External nếu các em dùng Gmail hoặc tài khoản khác tổ chức. Dùng scope đăng nhập cơ bản `openid`, `email`, `profile`; không yêu cầu Gmail/Drive.
2. Clients → Create client → Web application. Tên `NỘI+ Web`. Trong Authorized redirect URIs nhập đúng callback do Supabase Google provider hiển thị, thường là:
   `https://PROJECT_REF.supabase.co/auth/v1/callback`
   **Đây là URL của Supabase, không phải URL Vercel.** Nếu Google yêu cầu Authorized JavaScript origins, thêm `https://PROJECT_REF.supabase.co` và domain Vercel chính thức sau khi biết tên. Copy Client ID và Client Secret.
3. Dán hai giá trị vào Authentication → Google tại Supabase; Save. Nếu Google consent screen ở Testing, thêm các email dùng thử (bao gồm 23 thành viên khi thử); khi phát hành, chuyển Production theo yêu cầu Google và hoàn thành các bước xác minh nếu console yêu cầu.
4. Supabase Authentication → URL Configuration (làm sau khi có domain Vercel): Site URL `https://YOUR-PROJECT.vercel.app`; Redirect URLs thêm `https://YOUR-PROJECT.vercel.app/auth/callback/*`. Chỉ thêm wildcard cho đúng đường dẫn callback trên đúng domain production; không thêm wildcard toàn bộ Internet.

Luồng đăng nhập chuẩn bị sẵn liên kết Google khi màn hình đăng nhập hiện ra; chỉ bấm "Đăng nhập Google" một lần để mở Google. Nếu iOS mở Safari riêng, hãy trở về icon NỘI+ sau khi chọn tài khoản. Callback thử đóng tab hoặc quay về app khi trình duyệt cho phép; không đảm bảo tự quay về trên mọi iOS. PWA giữ PKCE verifier và mã bí mật phiên trên thiết bị. Google chuyển về Supabase, rồi callback Vercel lưu authorization code có hạn 10 phút; mở lại icon NỘI+ để hoàn tất. Không đưa access token/refresh token vào URL callback. Nếu quay lại Safari thấy hướng dẫn cài, mở icon NỘI+ thay vì tiếp tục trong tab Safari. Đây là luồng cần thử trên iOS/Android thật.

## 5. Vercel

1. Giải nén zip vào máy. Vào thư mục `noiplus` (nơi có `package.json` và `vercel.json`). Repo GitHub có thể để private. Upload tất cả file, kể cả `public/`, `api/`, `lib/`, `supabase/`, `.gitignore`, `.env.example`, nhưng không đưa `.env` chứa khóa thật. Ví dụ:
   ```sh
   git init
   git add .
   git commit -m "NỘI+ 5.2 Vercel Edition"
   git branch -M main
   git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPO.git
   git push -u origin main
   ```
2. Vercel → Add New → Project → Import repo. Framework Preset Other; Root Directory là thư mục chứa `vercel.json`. Build Command `npm run build`; Output Directory `public`; Install `npm install`. `vercel.json` đã cấu hình. Deploy ban đầu để lấy domain (API chưa cấu hình báo 503 là bình thường).
3. Generate VAPID một lần trên máy có Node 20/22:
   ```sh
   npm install
   npx web-push generate-vapid-keys --json
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
   Lệnh đầu tạo `publicKey`, `privateKey`, lệnh thứ hai tạo `CRON_SECRET`. Nếu đang nâng cấp cùng domain từ VPS cũ và muốn giữ push subscription, lấy lại cặp VAPID cũ thay vì tạo mới. Không tái tạo cặp key mỗi lần deploy.
4. Vercel → Project Settings → Environment Variables → Production (và Preview chỉ nếu có môi trường Supabase riêng). Thêm:

   | Tên | Giá trị |
   |---|---|
   | `SUPABASE_URL` | `https://PROJECT_REF.supabase.co` |
   | `SUPABASE_ANON_KEY` | legacy anon JWT |
   | `SUPABASE_SERVICE_ROLE_KEY` | legacy service_role JWT, bí mật |
   | `APP_ORIGIN` | `https://YOUR-PROJECT.vercel.app`, không có `/` cuối |
   | `VAPID_PUBLIC_KEY` | publicKey ở trên |
   | `VAPID_PRIVATE_KEY` | privateKey ở trên, bí mật |
   | `VAPID_SUBJECT` | `mailto:EMAIL_THAT_YOU_CONTROL` |
   | `CRON_SECRET` | 64 ký tự hex ở trên, bí mật |

   Chọn Sensitive cho các khóa bí mật nếu dashboard hỗ trợ. Google Client Secret chỉ đặt ở Supabase, không cần thêm vào Vercel. Các biến không mang tiền tố public.
5. Supabase URL Configuration hoàn thành bước 4.4, Vercel → Deployments → Redeploy bản production mới sau khi thêm env. Đảm bảo production URL truy cập công khai, không bị Deployment Protection yêu cầu tài khoản Vercel (app đã có Google Auth riêng). Preview domains không dùng chung cấu hình production này.
6. Mở `https://YOUR-PROJECT.vercel.app/api/health`. Kết quả mong muốn:
   ```json
   {"ok":true,"authConfigured":true,"pushEnabled":true}
   ```
   Đây chỉ kiểm tra biến cấu hình, không chứng minh OAuth/Push/DB đang hoạt động. Truy cập site thường phải thấy hướng dẫn cài.

## 6. Supabase Cron (bắt buộc để push khi app đóng)

1. Supabase Database → Extensions bật `pg_net` và `pg_cron` (hoặc vào Integrations → Cron → Enable). Vault có sẵn ở project thông thường, bật nếu Dashboard yêu cầu.
2. Mở `supabase/cron.sql`. Thay `https://YOUR-PROJECT.vercel.app` bằng chính `APP_ORIGIN`, thay `REPLACE_WITH_CRON_SECRET` bằng chính `CRON_SECRET`. Chạy file đã thay thông tin trong SQL Editor **một lần**. Không commit bản có secret vào Git.
3. Kiểm tra `select jobname,schedule,active from cron.job where jobname like 'noiplus-%';` phải có dispatch `* * * * *` và cleanup hàng ngày. Cron chỉ gọi Vercel khi có job đến hạn, không dùng Vercel Cron Hobby.
4. Nếu không nhận thông báo: kiểm tra `select status,count(*) from public.np_jobs group by status;`, Cron job runs, Vercel Function logs. `net._http_response` có thể dùng kiểm tra status/error của pg_net (giới hạn truy cập SQL admin; không xuất header secret). Kiểm tra thời gian `at` hiển thị UTC; thời gian máy người dùng là Việt Nam. Nếu rotate secret, cập nhật Vercel + Vault và redeploy, không tạo tên Vault trùng.
5. Có thể kiểm tra Cron API thủ công trong terminal quản trị (không gửi secret qua chat/ảnh):
   ```sh
   curl -X POST 'https://YOUR-PROJECT.vercel.app/api/dispatch' \
     -H "Authorization: Bearer $CRON_SECRET" -H 'Content-Type: application/json' -d '{}'
   ```
   Kết quả `{"ok":true,"claimed":0,"sent":0,"failed":0}` nếu chưa có job đến hạn.

## 7. Kiểm thử trước khi ra mắt

- iPhone/iPad iOS 16.4+: Safari → Chia sẻ → Thêm vào màn hình chính (bật Mở dưới dạng ứng dụng web nếu có) → mở icon; Android Chrome → Cài ứng dụng → mở icon. Desktop Chrome/Edge → cài PWA. Tab browser thông thường chỉ hiện hướng dẫn cài; callback OAuth là ngoại lệ có hướng dẫn quay lại app.
- Đăng nhập Google tài khoản A, quay về PWA. Chấp nhận quyền thông báo từ thao tác chạm. Chọn NEU/HUST. Tạo deadline, một lớp, một điểm, ghi chú ảnh/checklist, giao dịch. Trong Cá nhân đợi "Đã đồng bộ".
- Cài trên thiết bị B, đăng nhập cùng A, kiểm tra dữ liệu và ảnh đầy đủ. Sửa trên B, quay lại A, chờ tối đa 30s khi app foreground. Tạo sửa offline rồi online. Tạo xung đột đồng thời hai máy, xác nhận app hỏi chọn bản giữ lại. Xuất JSON trước khi chọn.
- Đăng nhập tài khoản khác C trên thiết bị riêng; không được thấy dữ liệu A. SQL Admin có thể kiểm tra `np_state` có hai user_id. Thử request API thiếu bearer phải 401. Dùng tài khoản A/B kiểm tra RLS trực tiếp nếu có kỹ năng test REST.
- Trong Cá nhân gửi thông báo thử. Tạo deadline nhắc sau 2–3 phút, đóng app/khóa máy; chờ cron và push. Thử nhắc lớp, digest, chi tiêu, timer. Nếu không nhận, kiểm tra quyền hệ điều hành, Focus/Do Not Disturb, VAPID, cron logs; thời gian nhận có thể trễ.
- Tắt mạng rồi mở lại PWA đã đăng nhập; cache vẫn dùng được. Kiểm tra đăng xuất (cần online, không cho đăng xuất nếu còn thay đổi chưa đồng bộ); đăng nhập lại khi token hết hạn bằng nút Cá nhân → Đăng nhập lại, dùng đúng Google cũ.
- Chạy thử trên ít nhất hai điện thoại thật trước khi gửi link 23 người. Kiểm tra privacy notice và sự đồng ý lưu dữ liệu cloud. Nếu dữ liệu quá giới hạn, xuất JSON, giảm ảnh. Không coi v5.2 là đã được chứng nhận production khi chưa kiểm tra thật.

## 8. Nâng cấp dữ liệu cũ

Trên v5, xuất JSON từ Cá nhân trước. Nếu cùng origin và tài khoản Google chưa có dữ liệu cloud, app hỏi nhập dữ liệu v5 cục bộ; chỉ nhập khi xác nhận. Nếu domain thay đổi (ví dụ từ localhost sang Vercel), LocalStorage khác origin: cài app Vercel, đăng nhập, vào Cá nhân → Nhập JSON, đợi đồng bộ. Nếu tài khoản đã có dữ liệu, việc nhập JSON thay thế dữ liệu hiện tại sau xác nhận; nên xuất cả hai trước. Không tự merge.

## 9. Phát triển và vận hành

```sh
npm install
npm run build
npm test
# local Vercel dev (cần CLI, env và callback URL localhost nếu thử OAuth):
npx vercel dev
```

`server.mjs` là máy chủ v5 giữ lại chỉ để chạy hồi quy (legacy HTTP smoke test), **không dùng để chạy production 5.2**. Bản Vercel dùng `api/gateway.js`. `npm start` gọi `npx vercel dev`. Không có mock đăng nhập production, không bật chế độ bypass PWA. Để cập nhật: push lên GitHub → Vercel tự deploy. Giữ domain, Supabase project, VAPID key; backup trước khi đổi schema. Dữ liệu cá nhân thuộc Supabase, browser cache không phải bản backup duy nhất.

Kiểm thử trong môi trường bàn giao: `npm run build`, 18/18 bài Node test (11 hồi quy, 7 bài mới gồm API giả lập, snapshot, SQL/config hooks). Chưa có tài khoản Vercel/Supabase/Google thật, chưa thực thi SQL trong PostgreSQL thật hoặc thử OAuth/PWA/Web Push trên thiết bị thật, chưa kiểm chứng routing deploy. `web-push` cần `npm install` trên môi trường có mạng. Chi phí mục tiêu 0đ/tháng trong hạn mức và điều khoản miễn phí; không cam kết không phát sinh phí, độ sẵn sàng hay thời gian thông báo. Xem TEST-RESULTS.txt.

## Cập nhật v5.2 từ v5.1

- Giữ nguyên 8 biến môi trường, Supabase schema/Cron, domain và khóa VAPID. Không chạy lại SQL. Sao lưu JSON và kiểm tra trạng thái cloud trước khi cập nhật.
- Form dùng cột `minmax(0,1fr)` và ràng buộc kích thước trường ngày/giờ Safari; ngày bắt đầu/kết thúc ở hàng riêng. Nút đóng có SVG màu trung tính và tiêu đề dialog nhận focus thay cho nút đóng. Bỏ transition discrete top-layer gây nghi ngờ artifact Safari. Vẫn giữ focus-visible cho thao tác bàn phím.
- FAB dùng một phần tử nằm ngoài `#main`, không đi theo transform chuyển trang.
- Splash tối thiểu 1100 ms + fade 250 ms, không hiển thị lại nếu chỉ tiếp tục từ nền mà không reload.
- Google OAuth giữ nguyên PKCE/kiểm tra proof. Chuẩn bị link tự động, polling sau khi người dùng mở Google, thiết lập tên/trường một bước; hướng dẫn đầy đủ vẫn trong Cá nhân.
- Sau khi push GitHub và Vercel Ready, đóng app, mở lại khi có mạng; nếu vẫn dùng cache cũ, mở lại lần nữa để Service Worker `noiplus-v52` kiểm soát. Không gỡ app hoặc xóa dữ liệu nếu chưa sao lưu/đồng bộ.
- Kiểm tra trên iPhone thật: mở/đóng form deadline nhiều lần, nhập ngày/giờ, chuyển Deadline ↔ Lịch học nhanh, thử các popup cài đặt và xác nhận nút + đứng yên. Kiểm tra đăng nhập Google từ một tài khoản thử nghiệm, quay lại app, chọn trường, cấp quyền thông báo và đồng bộ.

## v5.3 – Đồng bộ nhanh và trạng thái đồng bộ

- Khi lưu dữ liệu, ghi vào cache riêng của tài khoản ngay rồi đợi 120ms để gộp thay đổi (trước đây 850ms). Ghi cloud trực tiếp bằng CAS `np_save` hiện có, bỏ lượt đọc trước khi ghi; nếu revision không khớp thì vẫn yêu cầu chọn bản dữ liệu.
- Gửi lịch nhắc sau khi ghi cloud thành công. Vòng xoay ở góc dưới trái, không khóa thao tác. Chỉ báo hoàn tất khi cả dữ liệu và lịch nhắc đã được máy chủ xác nhận; trong ghi chú dùng trạng thái trên thanh công cụ.
- Nếu mất mạng, vẫn lưu cục bộ; thử đồng bộ khi kết nối lại. Khi API lỗi, thử lại sau 3/10/30 giây, khi mở app hoặc kiểm tra định kỳ. Nếu xung đột revision phải chọn bản giữ lại.
- Kiểm tra revision mỗi 10 giây khi ứng dụng đang mở, có mạng và không chỉnh sửa trong popup. Không phải realtime socket. Tần suất kiểm tra tăng so với v5.2, cần theo dõi hạn mức Vercel/Supabase.
- Khi app chuyển nền, cố gắng gửi ngay phần đang chờ; hệ điều hành có thể dừng request, nên đợi báo Đã đồng bộ trước khi vuốt tắt, nhất là khi vừa đặt lịch nhắc. Không đổi Cron mỗi phút.
- Không cần chạy lại SQL, đổi domain, VAPID hay biến môi trường. Thay source code, push GitHub, đợi Vercel Ready, đóng và mở app để tải service worker `noiplus-v53`.
- Kiểm thử thực tế: tạo deadline, thấy spinner và dấu tích; sửa trên máy A, mở máy B cùng tài khoản và kiểm tra cập nhật; bật chế độ máy bay, sửa rồi nối mạng; đặt lịch nhắc, đợi xác nhận rồi vuốt tắt app. Kiểm tra quota và độ trễ thực tế.
- Giữ nguyên cơ chế snapshot, giới hạn dung lượng và xử lý xung đột v5.2. Chưa kiểm thử với deployment production hoặc iOS thật.
