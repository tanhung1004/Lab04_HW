# Lab 04 — Multi-Route SPA

Khung dự án cho hai bài tập full-stack. Frontend dùng React, Vite và React Router; backend dùng Express và Mongoose.

## Chạy dự án

1. Cài Node.js phiên bản LTS và MongoDB.
2. Tạo `server/.env` từ `server/.env.example`, rồi điền URI MongoDB.
3. Tại thư mục gốc, chạy `npm install`.
4. Tạo dữ liệu mẫu cho hai bài bằng `npm run seed:hw1 -w server` và `npm run seed:hw2 -w server`.
5. Chạy cả frontend và backend bằng `npm run dev`.

Frontend mặc định chạy tại `http://localhost:5173`; API chạy tại `http://localhost:4000`.

API đọc deck Homework 1: `GET /api/hw1/decks/hen-ho-nhung-khong-yeu`. Dữ liệu mẫu hiện là câu hỏi khởi đầu và có thể thay bằng nội dung chính thức của đề. Score contract HW4 dùng LIKE `+10`, PASS/UP `−5` và được suy ra từ history.

Homework 4 persistence: `GET /api/profiles` đọc profile đang hoạt động; `POST /api/swipe` ghi action `LIKE`, `PASS`, `UP` hoặc `UNDO`. Mỗi lượt chơi có `sessionId`; undo tham chiếu `targetSwipeId` và chỉ thành công một lần. Các endpoint này và seed script cần `MONGODB_URI`.

Các dossier Himass/TanVuu hiển thị ma trận đối chiếu status, số evidence, trạng thái decision và deadline. Dữ liệu hiện chưa có trường mức phạt, nên ma trận chỉ báo chênh lệch dữ liệu sẵn có, không tự kết luận mức độ tương xứng.

API đọc dossier Homework 2: `GET /api/hw2/dossiers/:playerID`. Dossier mẫu chỉ có thông tin trung tính để dựng luồng; thay bằng dữ liệu trong case study khi có đặc tả đầy đủ.

Gửi appeal: `POST /api/hw2/dossiers/:playerID/appeals` với body `{ "answers": { "fieldName": "value" } }`. Server kiểm tra hạn, cấu hình field và ngăn gửi lặp cho cùng dossier.

SLA timer đọc `GET /api/time` lúc mở hồ sơ và đồng bộ lại khi tab hiện lên hoặc cửa sổ được focus. API appeal vẫn tự kiểm tra hạn bằng thời gian phía server; khi endpoint giờ lỗi, UI báo rõ đang dùng giờ thiết bị.

Homework 3 gallery: mở `http://localhost:5173/gallery`; query `photoId` chọn ảnh và đồng bộ trạng thái modal.

## Khung thư mục

```text
client/                 React SPA và các route
  src/pages/             Trang tổng quan và trang từng bài
server/                 Express API, cấu hình DB và model
  src/models/            Mongoose models
  src/routes/            API routes
```

## Task decomposition

Xem [TASK_DECOMPOSITION.md](./TASK_DECOMPOSITION.md) để biết phạm vi, tiêu chí hoàn thành, thứ tự phụ thuộc và commit gợi ý cho từng task của Homework 1 và Homework 2.

### Chặng 0 — Khung dự án

- [x] Khởi tạo workspace client/server.
- [x] Tạo SPA có điều hướng đến hai bài tập.
- [x] Tạo Express API và endpoint kiểm tra trạng thái.
- [x] Ghi hướng dẫn chạy và cấu hình môi trường.
- Commit gợi ý: `chore: scaffold lab04 full-stack workspace`

## Ghi chú

- Không commit file `.env` hoặc thông tin kết nối thật.
- Các task được tách nhỏ để mình và bạn có thể hoàn tất, review, rồi commit từng phần.
