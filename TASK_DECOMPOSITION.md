# Task Decomposition — Lab 04

Tài liệu này chia hai homework thành các chặng độc lập về nghiệp vụ nhưng cùng chạy trong một ứng dụng SPA. Hai homework dùng chung lớp nền tảng (routing, cấu hình server, kết nối MongoDB) và giữ riêng page, API, model, state và quy tắc nghiệp vụ.

## Quy ước thực hiện

- Làm lần lượt theo thứ tự bên dưới; mỗi task có thể review và commit riêng.
- Chỉ bắt đầu task nghiệp vụ sau khi khung dự án được duyệt.
- Mỗi task hoàn tất khi các tiêu chí nghiệm thu của task đó được đáp ứng và bạn đã xem diff.
- Các tên commit là gợi ý; thống nhất lại trước mỗi commit.

## Homework 1 — Full-Stack Interactive Card-Swipe Deck

**Mục tiêu:** Xây bộ thẻ swipe cho phiên bản “Hẹn Hò Nhưng Không Yêu”, có thao tác bàn phím/pointer, undo LIFO, score suy ra từ state và persistence qua Express/Mongoose.

| ID | Task | Phạm vi | Tiêu chí hoàn thành | Commit gợi ý |
|---|---|---|---|---|
| H1-1 | Chốt dữ liệu và API deck | Thiết kế Card/Deck schema, seed dữ liệu ban đầu, API lấy deck và xử lý lỗi cơ bản. Tách route/model HW1 khỏi HW2. | Server kết nối MongoDB; API trả cấu trúc deck nhất quán; dữ liệu không có trong component. | `feat(hw1): add card deck API` |
| H1-2 | Tạo giao diện deck | Gọi API, hiển thị một thẻ hiện hành, thông tin thẻ, trạng thái loading/error/empty/đã hết thẻ. | Người dùng xem được deck từ dữ liệu backend; các trạng thái biên có nội dung rõ ràng. | `feat(hw1): build swipe deck view` |
| H1-3 | Swipe bằng pointer và bàn phím | Hỗ trợ thao tác pointer/touch và phím điều hướng; phân biệt lựa chọn trái/phải; ngăn thao tác lặp khi transition đang chạy. | Có thể thao tác trên thiết bị trỏ và bàn phím; thẻ hiện hành và queue cập nhật đúng một lần mỗi thao tác. | `feat(hw1): add pointer and keyboard swipes` |
| H1-4 | Undo bằng stack LIFO | Tạo stack riêng chứa snapshot/thông tin cần thiết để phục hồi; xử lý undo khi stack rỗng. | Undo khôi phục đúng thẻ gần nhất đã swipe; nhiều lần undo trả thẻ về đúng thứ tự. | `feat(hw1): add LIFO undo stack` |
| H1-5 | Tính score từ derived state | Dùng luật bất đối xứng khởi đầu: chọn phải +2, bỏ qua trái −1; tính score và metrics từ danh sách hành động hiện có. | Score thay đổi đúng theo hành động và undo; không lưu một bản score trùng lặp có thể lệch với state. | `feat(hw1): derive deck scores` |
| H1-6 | Hoàn thiện trải nghiệm HW1 | Rà soát giới hạn đầu/cuối deck, responsive, thông báo và cách ly code theo module. | Luồng chính và trạng thái biên rõ ràng; module HW1 không phụ thuộc nghiệp vụ HW2. | `feat(hw1): polish card swipe experience` |

**Phụ thuộc:** H1-1 → H1-2 → H1-3; H1-4 cần H1-3; H1-5 cần state từ H1-3/H1-4; H1-6 làm sau các luồng chính.

## Homework 2 — Full-Stack Esports Fair-Play Appeal Tribunal

**Mục tiêu:** Tạo dossier kháng nghị fair-play theo người chơi, form theo ngữ cảnh có realtime validation, đồng hồ SLA dựa trên chênh lệch system clock, lưu dữ liệu và tài liệu hậu kiểm `AI_FAILURE_AUDIT.md`.

| ID | Task | Phạm vi | Tiêu chí hoàn thành | Commit gợi ý |
|---|---|---|---|---|
| H2-1 | Chốt dữ liệu dossier và API | Thiết kế model Player/Case/Appeal phù hợp; API lấy dossier theo player ID; trả lỗi not found/invalid rõ ràng. | Dữ liệu dossier đọc từ backend; model và route HW2 tách khỏi HW1. | `feat(hw2): add player dossier API` |
| H2-2 | Hoàn thiện route dossier động | Dùng `/dossier/:playerID`; đọc tham số route, tải đúng hồ sơ và hiển thị loading/error/not found. | Mỗi ID mở đúng hồ sơ; ID không hợp lệ hoặc không có dữ liệu không làm vỡ SPA. | `feat(hw2): add dynamic dossier route` |
| H2-3 | Xây form appeal theo ngữ cảnh | Hiển thị thông tin case/player liên quan; định nghĩa trường và quy tắc kiểm tra theo đề; cập nhật lỗi khi nhập. | Lỗi realtime dễ hiểu; không gửi form thiếu hoặc sai dữ liệu; dữ liệu thuộc đúng dossier đang mở. | `feat(hw2): build validated appeal form` |
| H2-4 | Viết `useAppealSlaTimer()` | Tính thời gian còn lại từ deadline và system clock; cập nhật hiển thị; xác định hành vi khi hết hạn, tab ngủ hoặc refresh. | Timer được tính lại từ mốc thời gian chuẩn thay vì trừ dần tick để hạn chế drift; hết hạn được thể hiện nhất quán. | `feat(hw2): add drift-resistant SLA timer` |
| H2-5 | Gửi và lưu appeal | Tạo API ghi nhận submission, nối form với API, phản hồi thành công/lỗi và chống gửi lặp trong lúc chờ. | Appeal được gắn với đúng dossier và lưu qua backend; giao diện phản ánh kết quả gửi. | `feat(hw2): persist appeal submissions` |
| H2-6 | Viết hậu kiểm kiến trúc AI | Tạo `AI_FAILURE_AUDIT.md`: mô tả failure modes, tác động, cách phát hiện, giảm thiểu và phần cần con người quyết định. | Tài liệu bám vào thiết kế thực tế của app; không khẳng định hệ thống có bảo đảm mà code chưa thực hiện. | `docs(hw2): add AI failure audit` |
| H2-7 | Hoàn thiện trải nghiệm HW2 | Rà soát responsive, trạng thái chờ/lỗi/hết hạn/đã gửi và ranh giới module. | Các luồng chính có phản hồi rõ; code HW2 không làm thay đổi nghiệp vụ HW1. | `feat(hw2): polish appeal tribunal` |

**Phụ thuộc:** H2-1 → H2-2 → H2-3 → H2-5; H2-4 có thể triển khai sau khi chốt deadline trong H2-1 và tích hợp vào dossier/form; H2-6 nên viết sau khi kiến trúc và luồng chính đã rõ; H2-7 làm cuối.

## Thứ tự làm chung

1. Duyệt tài liệu decomposition này và làm rõ những chi tiết đề bài chưa nêu (schema, scoring, validation, SLA).
2. Làm Homework 1 theo H1-1 đến H1-6; review và commit sau từng task.
3. Làm Homework 2 theo H2-1 đến H2-7; review và commit sau từng task.
4. Kiểm tra toàn SPA để xác nhận hai luồng cùng tồn tại và không ghi đè nghiệp vụ của nhau.
