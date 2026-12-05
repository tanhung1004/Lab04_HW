# Lab 04 — Multi-Route SPA

Khung dự án cho hai bài tập full-stack. Frontend dùng React, Vite và React Router; backend dùng Express và Mongoose.

## Chạy dự án

1. Cài Node.js phiên bản LTS và MongoDB.
2. Tạo `server/.env` từ `server/.env.example`, rồi điền URI MongoDB.
3. Tại thư mục gốc, chạy `npm install`.
4. Chạy cả frontend và backend bằng `npm run dev`.

Frontend mặc định chạy tại `http://localhost:5173`; API chạy tại `http://localhost:4000`.

## Khung thư mục

```text
client/                 React SPA và các route
  src/pages/             Trang tổng quan và trang từng bài
server/                 Express API, cấu hình DB và model
  src/models/            Mongoose models
  src/routes/            API routes
```

## Kế hoạch làm bài

Mỗi chặng nên được hoàn thiện, xem lại diff và commit riêng. Có thể dùng các commit gợi ý bên dưới; chưa tạo commit cho đến khi thống nhất nội dung từng chặng.

### Chặng 0 — Khung dự án

- [x] Khởi tạo workspace client/server.
- [x] Tạo SPA có điều hướng đến hai bài tập.
- [x] Tạo Express API và endpoint kiểm tra trạng thái.
- [x] Ghi hướng dẫn chạy và cấu hình môi trường.
- Commit gợi ý: `chore: scaffold lab04 full-stack workspace`

### Homework 1 — Interactive Card-Swipe Deck

1. **Mô hình dữ liệu và API** — tạo model card/deck, kết nối MongoDB và API đọc bộ thẻ. `feat(hw1): add card deck API`
2. **Giao diện bộ thẻ** — hiển thị thẻ hiện tại, trạng thái deck rỗng/hết thẻ và dữ liệu từ API. `feat(hw1): build swipe deck view`
3. **Tương tác swipe** — xử lý pointer/touch và bàn phím, chuyển thẻ theo hàng đợi. `feat(hw1): add pointer and keyboard swipes`
4. **Undo LIFO** — lưu lịch sử bằng stack riêng và khôi phục đúng thứ tự. `feat(hw1): add LIFO undo stack`
5. **Điểm số suy diễn** — tính metrics từ trạng thái deck và lịch sử, không lưu state điểm trùng lặp. `feat(hw1): derive deck scores`
6. **Hoàn thiện bài** — xử lý biên, trạng thái tải/lỗi, responsive và cập nhật hướng dẫn. `feat(hw1): polish card swipe experience`

### Homework 2 — Esports Fair-Play Appeal Tribunal

1. **Mô hình hồ sơ và API** — tạo player/case dossier, API lấy hồ sơ theo ID. `feat(hw2): add player dossier API`
2. **Điều hướng hồ sơ** — trang dossier động `/dossier/:playerID`, xử lý ID không hợp lệ/không tìm thấy. `feat(hw2): add dynamic dossier route`
3. **Form kháng nghị** — form theo ngữ cảnh hồ sơ, validate realtime và hiển thị lỗi dễ hiểu. `feat(hw2): build validated appeal form`
4. **SLA timer** — viết `useAppealSlaTimer()` dựa trên deadline và system clock delta; xử lý refresh/tab ngủ. `feat(hw2): add drift-resistant SLA timer`
5. **Gửi và lưu kháng nghị** — API lưu hồ sơ kháng nghị và trạng thái gửi. `feat(hw2): persist appeal submissions`
6. **AI failure audit** — ghi `AI_FAILURE_AUDIT.md` phân tích rủi ro/giới hạn kiến trúc và cách giảm thiểu. `docs(hw2): add AI failure audit`
7. **Hoàn thiện bài** — loading/error/empty states, responsive và cập nhật hướng dẫn. `feat(hw2): polish appeal tribunal`

## Ghi chú

- Không commit file `.env` hoặc thông tin kết nối thật.
- Các task được tách nhỏ để mình và bạn có thể hoàn tất, review, rồi commit từng phần.
