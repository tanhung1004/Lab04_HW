# Task Decomposition — Lab 04

Tài liệu này chia các homework thành các chặng độc lập về nghiệp vụ nhưng cùng chạy trong một ứng dụng SPA. Các bài dùng chung lớp nền tảng (routing, cấu hình server, kết nối MongoDB) và giữ riêng page, API, model, state và quy tắc nghiệp vụ.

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

## Kiểm tra Homework 2 trước khi sang Homework 3/4

**Kết luận:** Homework 2 theo đặc tả ban đầu đã có đủ các phần cốt lõi: route dossier động, form theo cấu hình dossier có validate ở client/server, hook SLA tính từ deadline tuyệt đối, gửi/lưu appeal và `AI_FAILURE_AUDIT.md`. Các route `/dossier/himass` và `/dossier/tanvuu` mở cùng route động với dữ liệu seed trung tính.

Homework 4 bổ sung contract chi tiết hơn, vì vậy đó là một lượt nâng cấp tích hợp lên HW1/HW2 chứ không phải lý do tạo ứng dụng/repo mới. Các điểm sẽ làm ở HW4 gồm component contract `SwipeDeck.jsx` và `FairPlayAppealPortal.jsx`, ma trận disproportionality chưa có trong HW2 hiện tại, resync SLA với server khi tab hiện lại, và endpoint swipe GET/POST theo contract.

Build production của client đã chạy thành công trong quá trình H4. Dữ liệu dossier hiện là mẫu trung tính, chưa thay bằng nội dung case study chính thức.

## Homework 3 — Photo Gallery và Native Dialog

**Mục tiêu:** Thêm gallery độc lập với hai bài hiện có. Gallery đồng bộ photo đang chọn qua query string `photoId`, dùng HTML `<dialog>` native cho modal và quản lý focus theo contract WCAG 2.2 AA.

**Quyết định cấu trúc:** Cùng repo và SPA; thêm một route `/gallery` cùng component riêng `PhotoGalleryLayout.jsx`. Không đưa gallery vào page/state của HW1 hoặc HW2. Gallery có thể dùng dữ liệu mẫu phía client cho tới khi đề yêu cầu nguồn dữ liệu khác.

| ID | Task | Phạm vi | Tiêu chí hoàn thành | Commit gợi ý |
|---|---|---|---|---|
| H3-1 | Tạo gallery độc lập | Tạo `PhotoGalleryLayout.jsx`, dữ liệu photo có `id`, ảnh, alt text và thông tin hiển thị; gắn route `/gallery`. | Gallery hiển thị danh sách ảnh; đường dẫn và component không phụ thuộc state nghiệp vụ HW1/HW2. | `feat(hw3): add photo gallery route` |
| H3-2 | Đồng bộ lựa chọn với URL | Dùng `useSearchParams`; `photoId` trên URL là nguồn xác định ảnh được chọn; hỗ trợ mở link trực tiếp và browser back/forward. | Click ảnh cập nhật query; mở URL có `photoId` chọn đúng ảnh; xóa query đóng ảnh đang chọn. | `feat(hw3): sync selected photo with URL` |
| H3-3 | Dùng native `<dialog>` | Kết nối `dialogRef`, mở bằng `showModal()`, đóng bằng nút/Escape và đồng bộ thao tác đóng về query string. | Modal là HTML dialog native; URL và trạng thái dialog không lệch nhau. | `feat(hw3): add native photo dialog` |
| H3-4 | Quản lý focus và accessibility | Lưu trigger element; chuyển focus vào dialog khi mở; trả focus về trigger khi đóng; hiển thị focus ring và kiểm tra focus không bị che. | Luồng bàn phím mở/đóng được; focus có điểm đến dễ thấy, theo đúng thứ tự và không mất sau browser navigation. | `feat(hw3): manage dialog focus accessibly` |
| H3-5 | Hoàn thiện gallery | Responsive layout, alt text, ảnh lỗi/thiếu, empty state và hướng dẫn kiểm tra thao tác bàn phím. | Có trạng thái rỗng/lỗi ảnh; layout dùng được ở màn hình nhỏ; gallery vẫn tách biệt hai homework cũ. | `feat(hw3): polish accessible gallery` |

**Phụ thuộc:** H3-1 → H3-2 → H3-3 → H3-4; H3-5 làm sau khi luồng modal hoạt động.

**Tiêu chí focus tham chiếu:** kiểm tra focus hiển thị, thứ tự focus và phần tử có focus không bị che khuất; đây là các tiêu chí WCAG 2.2 liên quan trong contract.

## Homework 4 — Tích hợp và nâng cấp Swipe Deck + Appeal Portal

**Mục tiêu:** Nâng cấp luồng HW1/HW2 theo code contract ở slide 31–33 trong cùng SPA/backend. Giữ ranh giới feature; page hiện tại có thể làm wrapper cho các component contract mới.

**Quyết định cấu trúc:** Không tạo repo/app mới. Tạo/tách `SwipeDeck.jsx` và `FairPlayAppealPortal.jsx` theo contract; cập nhật model, routes, API và hook hiện hữu ở module tương ứng. Giữ `/homework-1`, `/homework-2`, `/dossier/:playerID` chạy song song.

| ID | Task | Phạm vi | Tiêu chí hoàn thành | Commit gợi ý |
|---|---|---|---|---|
| H4-1 | Tách SwipeDeck theo contract | Tạo `SwipeDeck.jsx`; pointer events; map `ArrowLeft`, `ArrowRight`, `ArrowUp` thành action; `Backspace` gọi undo; giữ stack LIFO. | Input contract hoạt động trên thẻ hiện hành; Backspace không gây browser navigation; Undo trả đúng thẻ. | `refactor(hw4): extract swipe deck contract` |
| H4-2 | Cập nhật luật score bất đối xứng | Dùng giá trị contract: LIKE `+10`, các action khác gồm UP `−5`; tính score bằng reduce/useMemo từ history, không lưu score riêng. | Swipe/undo luôn cho cùng score khi cùng history; công thức được ghi rõ cạnh UI. | `feat(hw4): align derived swipe scoring` |
| H4-3 | Hoàn thiện persistence/API HW4 | Thêm model Swipe; async `GET /api/profiles` và `POST /api/swipe`; yêu cầu `MONGODB_URI`; giữ cú pháp Mongoose 8 không dùng cờ kết nối deprecated. | Profile đọc từ MongoDB; thao tác swipe ghi nhận được bằng POST; thiếu URI báo lỗi khởi động rõ ràng. | `feat(hw4): persist swipe actions` |
| H4-4 | Tách FairPlayAppealPortal | Tạo `FairPlayAppealPortal.jsx`; khai báo route `/dossier/himass` và `/dossier/tanvuu` theo contract, tái sử dụng dữ liệu/API dossier hiện có. | Hai URL mở đúng hồ sơ; các trang HW1/HW2/HW3 không bị đổi route hoặc state. | `refactor(hw4): extract fair-play appeal portal` |
| H4-5 | Tạo disproportionality derived matrix | Xác định input/nhãn/so sánh của matrix theo slide đầy đủ; viết hàm tính thuần và memo hóa từ dossier data. | Matrix tái tính từ dữ liệu nguồn, không lưu derived values; trường hợp thiếu dữ liệu được thể hiện rõ. | `feat(hw4): derive disproportionality matrix` |
| H4-6 | Đồng bộ SLA với server | Nâng `useAppealSlaTimer.js` để lấy mốc server và resync khi `visibilitychange`; countdown vẫn tính từ deadline tuyệt đối, server kiểm tra deadline khi nhận POST. | Tab ngủ/hiện lại không làm timer trôi; client và server dùng chung quy tắc hết hạn; lỗi lấy giờ server có trạng thái dự phòng rõ ràng. | `feat(hw4): resync appeal SLA clock` |
| H4-7 | Hoàn thiện tích hợp HW4 | Rà soát URL, API, trạng thái gửi, môi trường MongoDB, responsive và cập nhật audit/decomposition. | Contract slide 31–33 được đối chiếu; không ghi đè chức năng H1/H2/H3; hướng dẫn chạy khớp endpoint mới. | `feat(hw4): complete multi-route integration` |

**Phụ thuộc:** H4-1 → H4-2; H4-3 có thể làm độc lập sau H4-1; H4-4 → H4-5; H4-6 tích hợp portal sau khi endpoint giờ server sẵn sàng; H4-7 làm cuối.

**Quy tắc đã chốt:** ArrowUp tạo action UP riêng và được tính ở nhánh non-LIKE `−5`; matrix chỉ dùng các dữ liệu dossier hiện có, không tự tạo giá trị hoặc weight. Nếu đề cung cấp mapping chi tiết hơn, thay các mặc định này theo rubric.

**Tiến độ:** H4-1 đến H4-7 đã hoàn tất, mỗi task có commit riêng. H4-3 đã kiểm tra build client và luồng MongoDB/API trên database tạm; H4-4 có hai route dossier cụ thể cùng route động; H4-5 so sánh status, số evidence, decision availability và deadline từ hai dossier; H4-6 đồng bộ đồng hồ server khi mở hồ sơ/tab hiện lại/focus, và báo trạng thái dự phòng khi API giờ lỗi. H4-7 chạy smoke test tích hợp cho health, deck, profiles, hai dossier, time, swipe/undo và appeal; phát hiện rồi sửa đăng ký model populate Card. Dữ liệu hiện không có mức phạt nên matrix không đưa ra kết luận fairness.

## Thứ tự làm chung

1. Duyệt tài liệu decomposition này và làm rõ những chi tiết đề bài chưa nêu (schema, scoring, validation, SLA).
2. Làm Homework 1 theo H1-1 đến H1-6; review và commit sau từng task.
3. Làm Homework 2 theo H2-1 đến H2-7; review và commit sau từng task.
4. Làm Homework 3 như feature gallery mới, không sửa state nghiệp vụ HW1/HW2.
5. Làm Homework 4 như đợt nâng cấp tích hợp trên các module HW1/HW2.
6. Kiểm tra toàn SPA để xác nhận các routes và luồng dữ liệu cùng tồn tại.
