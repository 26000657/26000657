# Portfolio A5

Bản tích hợp dựa trên nhánh main của 26000657/26000657 tại 5e36fd3e569c9e8820cb47eba94e48c4bebac2f8. Chưa đưa lên GitHub.

## Xem thử trên Windows

Giải nén rồi mở index.html. Liên kết và quỹ đạo có sẵn khi mở trực tiếp. Để thử nạp header, footer và kiểm tra PDF qua HTTP, dùng Live Server hoặc mở Terminal tại thư mục chứa index.html, chạy `py -m http.server 8000` rồi truy cập http://localhost:8000/. Khi mở bằng file:// hoặc tắt JavaScript, nút PDF là liên kết trực tiếp nên chỉ dùng được sau khi thêm tệp.

## Tích hợp

Chọn một cách. Với File Explorer, chép các mục bên trong thư mục đã giải nén vào gốc bản sao repository, giữ lại các tài nguyên sẵn có. Với Git, đặt patch bên ngoài thư mục repository, chạy từ gốc repository khi không có chỉnh sửa chồng lấn.

```sh
git apply --check ../Portfolio-A5-v2.patch
git apply ../Portfolio-A5-v2.patch
git status --short
```

Nếu kiểm tra báo xung đột, đối chiếu các file trước khi áp dụng. Đừng chép ZIP hay patch vào thư mục deploy.

## Cá nhân hóa

- Đặt ảnh vuông đã duyệt công khai tại assets/images/avatar/portrait.jpg. Trong index.html thay đúng thẻ `<strong>HUS</strong>` bên trong .avatar bằng `<img src="assets/images/avatar/portrait.jpg" alt="Chân dung tác giả" />`. Đổi “Sinh viên VNU–HUS” thành tên hiển thị mong muốn.
- Trang chủ chứa phần giới thiệu ngắn và mục tiêu mẫu. Điền phần chi tiết trong pages/about.html và phần tự đánh giá trong pages/summary.html. Thay các đoạn mẫu trước khi nộp.
- Giữ nguyên đề mục và chữ của báo cáo gốc khi chuyển vào pages/projects/task-01.html đến task-06.html. Mỗi bài có mẫu figure trong chú thích. Đặt ảnh trong assets/images/projects/task-01/ đến task-06/ và mô tả ảnh bằng alt.
- Đặt PDF trong docs/reports/ với tên task-01.pdf đến task-06.pdf. Kiểm tra cả ảnh lẫn PDF để loại thông tin riêng tư trước khi đưa vào Git.
- Khi thay đổi liên kết trong partials, cập nhật cả các liên kết dự phòng trên 10 trang. js/main.js nạp các thành phần và kiểm tra PDF. js/orbit.js điều khiển chuyển động. CSS dùng phông Manrope cục bộ, giấy phép trong assets/fonts/OFL.txt.
- Sau deploy kiểm tra lại 6 nút mở/tải PDF, ảnh, menu, điều hướng bàn phím và thao tác chạm trên thiết bị thật.
