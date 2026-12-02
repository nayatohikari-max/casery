# CASERY

Giao diện thử nghiệm cho cổng game CASERY. Trang chủ dùng lại bảy cảnh cuộn của bản demo React, với menu Game, Sự kiện, Thi đấu và Nạp coin.

## Xem thử

Mở `index.html` ở thư mục gốc bằng trình duyệt. Cùng bộ tệp này có thể chạy trên GitHub Pages ở đường dẫn `/casery/`.

Trang playtest cho phép thử form và sao chép link mời mẫu. Để xem mức giá B, mở `index.html#/choi-thu?v=b`. Form, số dư và gói nạp phục vụ duyệt giao diện. Email không được lưu và chưa có giao dịch thật.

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
