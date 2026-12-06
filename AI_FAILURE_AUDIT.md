# AI Failure Audit — Fair-Play Appeal Tribunal

## Phạm vi và trạng thái hiện tại

Homework 2 hiện dùng dossier trong MongoDB để hiển thị hồ sơ và cấu hình form. Người chơi tự nhập nội dung appeal; frontend kiểm tra để phản hồi nhanh, backend kiểm tra lại trước khi lưu. `useAppealSlaTimer()` chỉ hiển thị thời gian còn lại. Backend đối chiếu deadline khi nhận submission.

**Hiện không có mô hình AI hoặc tự động chấm/phán quyết nào trong luồng này.** Các dossier Himass và TanVuu đang là dữ liệu seed trung tính để dựng UI; chúng không phải kết luận về người chơi. Ảnh case study được lấy từ URL Tuổi Trẻ do người dùng cung cấp.

Homework 4 có bảng derived để đối chiếu status, số evidence, trạng thái decision và deadline của hai dossier. Schema hiện không có trường mức phạt/thời lượng xử lý; bảng chỉ nêu chênh lệch dữ liệu có sẵn và không kết luận bên nào bị xử lý bất tương xứng.

## Bản đồ luồng dữ liệu

```text
MongoDB Dossier
  ├─ player + case + deadline + evidence
  └─ appealForm field definitions
        ↓ GET /api/hw2/dossiers/:playerID
React dossier page → form validation → POST /api/hw2/dossiers/:playerID/appeals
                                      ↓
                         deadline + schema validation → MongoDB Appeal
```

## Failure modes và biện pháp

| Failure mode | Tác động | Phát hiện/giảm thiểu hiện có | Việc cần giữ hoặc bổ sung |
|---|---|---|---|
| Dossier sai người, thiếu hoặc dùng dữ liệu seed | Người nộp xem nhầm hồ sơ hoặc bị hiểu rằng dữ liệu minh họa là kết luận thật. | Route tra cứu theo `playerID`; trang ghi rõ nội dung trung tính; API trả 404 nếu không có dossier. | Trước khi dùng dữ liệu thật, đối chiếu ID và từng trường với đề/nguồn có thẩm quyền; không biến placeholder thành sự kiện. |
| Field definition lỗi hoặc không khớp giữa client và server | Form có thể chặn nội dung hợp lệ hoặc nhận nội dung sai. | Client validate theo `appealForm`; server lặp lại required, độ dài, URL và option validation. | Giữ server là nơi quyết định cuối; khi thêm loại field mới, cập nhật cả schema, renderer và validator. |
| Đồng hồ thiết bị sai, bị chỉnh hoặc tab bị ngủ | Countdown hiển thị sai hoặc nhảy sau khi người dùng quay lại. | Hook lấy mốc từ `GET /api/time`, áp dụng server offset khi tính từ deadline tuyệt đối, và đồng bộ lại khi tab visible/focus; API appeal tự kiểm tra deadline bằng clock phía server. Nếu đồng bộ giờ lỗi, UI báo đang dùng clock thiết bị. | Không xem đồng hồ trình duyệt là bằng chứng thời gian; ghi receipt/time theo server khi tiếp nhận appeal và giữ audit trail nếu cần đối soát. |
| Gửi lặp hoặc hai request đồng thời | Một appeal có thể bị lưu nhiều lần nếu chỉ dựa vào trạng thái nút ở client. | Nút gửi bị khóa trong lúc request; API kiểm tra appeal đã tồn tại và unique index theo dossier chặn race condition; duplicate trả 409. | Nếu sau này hỗ trợ appeal lại, chuyển từ unique dossier sang policy/version hoặc idempotency key theo lần gửi. |
| API/DB ngắt kết nối hoặc lưu thất bại | Người dùng tưởng appeal đã được nhận dù dữ liệu chưa lưu. | API trả lỗi; form giữ nội dung và báo lỗi; chỉ báo thành công sau HTTP 201. | Không xóa bản nháp khi lỗi; cân nhắc mã tiếp nhận để người dùng đối chiếu sau này. |
| URL ảnh hoặc evidence ngoài không còn truy cập / nội dung thay đổi | Dossier thiếu ngữ cảnh hoặc người xem bị chuyển đến tài liệu không còn đúng. | URL ảnh được ghi kèm nguồn; evidence URL mở tab mới. | Xác minh nguồn, lưu thời điểm thu thập và metadata; không coi nội dung tại URL là bằng chứng đã được xác thực. |
| Thêm AI để tóm tắt hoặc phân loại appeal trong tương lai | AI có thể bỏ sót ngữ cảnh, suy diễn từ dữ liệu thiếu, thiên vị ngôn ngữ hoặc nhầm người chơi. | Chưa tích hợp AI, nên hiện không có quyết định AI nào tác động tới appeal. | Nếu tích hợp, chỉ dùng AI để hỗ trợ sắp xếp/tóm tắt; hiển thị nguồn trích dẫn, cho phép sửa, lưu phiên bản và yêu cầu người có thẩm quyền quyết định. |
| Không có xác thực danh tính/quyền truy cập | Người khác có thể xem dossier hoặc gửi appeal thay người chơi. | Chưa có đăng nhập trong phạm vi bài hiện tại. | Trước khi dùng ngoài môi trường học tập, thêm xác thực, kiểm tra quyền sở hữu hồ sơ, rate limit và bảo vệ dữ liệu cá nhân. |

## Giới hạn và vai trò con người

- Dữ liệu demo và deadline tương đối được tạo cho môi trường học tập; thay bằng case facts và SLA chính thức trước khi đánh giá nghiệp vụ.
- Các kiểm tra hiện tại bảo đảm định dạng cơ bản, không xác minh tính đúng sự thật của nội dung hay chứng cứ.
- Hội đồng/con người phải quyết định cách diễn giải chứng cứ và kết quả appeal. Không có score hoặc trạng thái UI nào được xem là phán quyết.
- Nếu dùng AI về sau, ghi rõ model/version, input, output, người duyệt và thay đổi cuối cùng để có thể kiểm toán.

## Checklist trước khi mở rộng

- [ ] Thay dữ liệu demo bằng dossier đã được xác minh.
- [ ] Xác thực người gửi và phân quyền xem/sửa dossier.
- [x] Chặn gửi trùng bằng unique index theo dossier (mỗi dossier hiện có tối đa một appeal).
- [ ] Ghi receipt/time theo server clock và lưu audit trail tối thiểu.
- [ ] Có người duyệt mọi kết luận liên quan fair-play.
