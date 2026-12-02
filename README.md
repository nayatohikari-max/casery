# CASERY

Giao diện thử nghiệm cho cổng game CASERY, với menu Game, Sự kiện, Thi đấu, Đăng nhập và Đăng ký.

## Xem thử

Mở `index.html` ở thư mục gốc bằng trình duyệt. Cùng bộ tệp này có thể chạy trên GitHub Pages ở đường dẫn `/casery/`.

Trang playtest cho phép thử form và sao chép link mời mẫu. Các form playtest, đăng nhập và đăng ký là bản xem thử. Thông tin nhập vào không được gửi hoặc lưu.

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

Vite tạo bản tĩnh tại `web/apps/web/dist/`. Khi muốn cập nhật bản trên GitHub Pages, chép nội dung thư mục đó ra thư mục gốc, xóa bundle `assets/index-*.js` và `assets/index-*.css` cũ, rồi trong `index.html` ở thư mục gốc đổi `<script type="module" crossorigin src=...>` thành `<script defer src=...>` và bỏ `crossorigin` ở thẻ CSS để trang mở trực tiếp được bằng file.
