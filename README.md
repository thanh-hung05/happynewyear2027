# A Little Wish For You – 2027

Website chúc mừng năm mới **2027** mang phong cách **Ocean Blue Romantic**, được thiết kế như một món quà kỹ thuật số nhẹ nhàng, tinh tế dành tặng **Hà Phương** từ **Thanh Hưng**.

## Cấu trúc dự án

```text
new-year-2027/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── favicon/
    │   └── favicon.svg
    ├── images/
    │   ├── memory-decomytree.jpg
    │   ├── memory-gift-hand.jpg
    │   ├── memory-gift-desk.jpg
    │   ├── memory-locket-1.jpg
    │   ├── memory-locket-2.jpg
    │   ├── memory-locket-3.jpg
    │   └── memory-tiktok-2026.jpg
    ├── js/
    │   ├── app.js
    │   ├── config.js
    │   └── particles.js
    └── music/
        ├── happy-new-year.mp3
        └── README.txt
```

## Cá nhân hóa & Thêm nhạc nền

1. Mở file `assets/js/config.js` để tùy chỉnh:
   - `senderName`, `recipientName` (để trống `""` nếu muốn dùng xưng hô `"cậu – mình"`).
   - `security.requirePassword` và `security.acceptedPasswords` (mặc định: `2027`).
   - `letter`, `memoriesSection`, `wishes`, `interactive`, `ending`.
2. Đặt file nhạc Happy New Year của bạn vào `assets/music/happy-new-year.mp3` (hoặc đổi `music.src` trong `assets/js/config.js`). Nhạc mặc định tắt và chỉ phát khi người nhận chủ động bật hoặc chọn phát lúc mở khóa.

## Chạy trực tiếp trên máy

- Bạn có thể mở thẳng file `index.html` bằng Chrome, Edge hoặc Safari.

## Hướng dẫn triển khai lên GitHub Pages

1. **Tạo repository GitHub** mới (ví dụ: `new-year-2027`) ở chế độ Public.
2. **Đưa toàn bộ mã nguồn lên repository**:
   ```bash
   cd new-year-2027
   git init
   git add .
   git commit -m "Add A Little Wish For You 2027 website"
   git branch -M main
   git remote add origin https://github.com/<ten-tai-khoan>/new-year-2027.git
   git push -u origin main
   ```
3. Vào repository trên GitHub → chọn tab **Settings** → mục **Pages** ở thanh bên trái.
4. Tại phần **Build and deployment → Source**, chọn **Deploy from a branch**.
5. Chọn branch **`main`** và thư mục **`/ (root)`**, sau đó nhấn **Save**.
6. Đợi khoảng 1–2 phút, tải lại trang **Settings → Pages** để lấy đường dẫn website công khai có dạng:
   `https://<ten-tai-khoan>.github.io/new-year-2027/`
