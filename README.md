# CASERY

Giao diện thử nghiệm cho cổng game CASERY, với trang Vụ án, Sự kiện, Về chúng mình và FAQ.

## Xem thử

Mở `index.html` ở thư mục gốc bằng trình duyệt. Cùng bộ tệp này có thể chạy trên GitHub Pages ở đường dẫn `/casery/`.

Trang playtest cho phép thử form và sao chép link mời mẫu. Các form playtest, đăng nhập và đăng ký là bản xem thử. Thông tin nhập vào không được gửi hoặc lưu.

## Hỗ trợ

Khi chưa có endpoint, form tại `#/faq` tạo bản nháp để người dùng mở và tự gửi qua ứng dụng email. Để bật gửi trực tiếp, tạo `web/apps/web/.env.local` theo `web/apps/web/.env.example` và build lại. Endpoint phải nhận JSON, hỗ trợ CORS từ trang web, kiểm tra trường dữ liệu và giới hạn tần suất gửi ở máy chủ. Chỉ phản hồi `{"accepted":true}` sau khi nhận yêu cầu cho hộp thư hỗ trợ. Giữ thông tin xác thực email ở máy chủ.

## Phát triển

Mã nguồn React/Vite nằm trong `web/`. Dùng Node 24 trở lên và pnpm theo phiên bản khai báo trong `web/package.json`.

```sh
cd web
pnpm install
pnpm dev
pnpm typecheck
pnpm test
pnpm build
```

Vite tạo bản tĩnh tại `web/apps/web/dist/`. Khi muốn cập nhật bản trên GitHub Pages, chép nội dung thư mục đó ra thư mục gốc trước khi triển khai. Các tệp V4/V5 cũ là bản lưu tham khảo.
