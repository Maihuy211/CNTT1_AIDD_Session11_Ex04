# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Không sửa code hay test. Đọc `docs/specs/weekly-booking.md` (mục 4 và 5) và `tests/booking-basics.test.js`, lập bảng đối chiếu mỗi tiêu chí và trường hợp biên của chuỗi lặp ứng với test nào, chỉ rõ những chỗ đang bỏ trống. | Liệt kê bảng đối chiếu đủ 8 trường hợp biên (4.1–4.8) và 7 tiêu chí nghiệm thu (5.1–5.7); chỉ ra các chỗ bỏ trống đáng chú ý như `scope: 'following'`, `skipConflicts: true`, mở lại slot đã hủy, `weeks` ngoài `2..12`, trùng toàn bộ tuần, vượt tháng/năm. | Mở trực tiếp `tests/booking-basics.test.js` đọc 4 dòng (5.1 dòng 41–45, 5.2 dòng 33–39, 5.5–5.6 dòng 47–54, 4.3 toàn bộ file) xác nhận đúng như bảng. Chọn 3 chỗ đáng lo nhất: hủy `scope: 'following'`, đặt tuần trống `skipConflicts: true`, và mở lại tuần đã hủy. |
| 2 | Với từng chỗ trong 3 chỗ đã chọn, hãy làm hỏng đúng đoạn logic tương ứng trong `server/index.js`, chạy `npm test` lưu đầu ra rồi trả `server/index.js` về nguyên trạng sau mỗi lần. | Thực hiện lần lượt 3 lần làm hỏng (dòng 190 `scope === 'following'`, dòng 150 `!skipConflicts`, dòng 119 `status = 'booked'`). Cả 3 lần `npm test` đều vẫn xanh (`tests 8, pass 8, fail 0`), sau đó trả code về sạch. | Kiểm tra 3 tệp log trong `evidence/` và chạy `git status` thấy `server/index.js` sạch nguyên vẹn. Xác nhận cả 3 chỗ đúng là chưa được bộ test cũ canh. |
| 3 | Viết thêm 3 test trong tệp mới `tests/weekly-booking-gaps.test.js` cho 3 chỗ trên dựa theo `docs/specs/weekly-booking.md` (mục 4 và 5), tuyệt đối không sửa code ứng dụng (`server/`, `src/`). Chạy `npm test`, commit tệp test rồi lặp lại đúng 3 lần làm hỏng trên để chứng minh từng test đều đỏ, sau đó trả code về sạch. | Tạo `tests/weekly-booking-gaps.test.js` với 3 test mới; `npm test` xanh (`tests 11, pass 11, fail 0`); commit `1060c09`; chạy lại 3 lần làm hỏng thì lần lượt test 9, 10, 11 bị đỏ (`pass 10, fail 1`); trả `server/index.js` về sạch và chạy lại `npm test` đạt 11/11 xanh. | Đọc kỹ từng assertion trong `tests/weekly-booking-gaps.test.js` đối chiếu với đặc tả mục 4.3, 4.4, 5.2, 5.6; kiểm tra 3 tệp log đỏ và `git diff --stat -- server src` (trống hoàn toàn). Quyết định giữ bộ test này để nộp. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 8`, `pass 8`, `fail 0` | Không có lỗi (nhưng làm hỏng 3 chỗ vẫn xanh 8/8) | `ed6d961` |
| Đỏ (khi làm hỏng sau khi thêm test) | `npm test` (3 lần làm hỏng) | Mỗi lần: `tests 11`, `pass 10`, `fail 1` | Lần 1: `cancelledIds` `[5]` !== `[5, 6]`; Lần 2: `201 !== 409`; Lần 3: `201 !== 409` | `1060c09` (tạm sửa `server/index.js` rồi khôi phục) |
| Xanh | `npm test` | `tests 11`, `pass 11`, `fail 0` | Không có lỗi; `git diff --stat -- server src` trống | `1060c09` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| `server/index.js:190` — vô hiệu hóa nhánh `scope === 'following'` (chỉ hủy 1 buổi thay vì các buổi còn lại) | Trước khi thêm test: **Xanh** (8/8). Sau khi thêm test: **Đỏ** (10/11, test 9 trượt: `cancelledIds` chỉ có `[5]` thay vì `[5, 6]`). | Khôi phục `server/index.js` bằng `git checkout -- server/index.js`, lưu log vào `evidence/02-...` và `evidence/06-...`. |
| `server/index.js:150` — bỏ `!skipConflicts` (luôn trả `409` khi có tuần trùng) | Trước khi thêm test: **Xanh** (8/8). Sau khi thêm test: **Đỏ** (10/11, test 10 trượt: `expected: 201, actual: 409`). | Khôi phục `server/index.js`, lưu log vào `evidence/03-...` và `evidence/07-...`. |
| `server/index.js:119` — bỏ `AND status = 'booked'` trong câu truy vấn `clashStmt` (lịch đã hủy vẫn chặn lịch mới) | Trước khi thêm test: **Xanh** (8/8). Sau khi thêm test: **Đỏ** (10/11, test 11 trượt: `expected: 201, actual: 409`). | Khôi phục `server/index.js`, lưu log vào `evidence/04-...` và `evidence/08-...`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có chỗ lệch trong code hay test sau khi rà soát. Tuy nhiên trong đặc tả mục 4 & 5 vẫn còn một số trường hợp biên ngoài phạm vi 3 chỗ ưu tiên cao nhất (như `weeks` ngoài `2..12`, trùng toàn bộ tuần, cộng 7 ngày qua tháng/năm, và các tiêu chí giao diện 4.8 / 5.7).
- Phát hiện bằng cách nào: Mở đọc từng dòng của `docs/specs/weekly-booking.md` (mục 4 và 5) đối chiếu trực tiếp với `tests/booking-basics.test.js` và `tests/weekly-booking-gaps.test.js`, đồng thời kiểm tra `git diff --stat -- server src` và 6 tệp log thử làm hỏng trong `evidence/`.
- Đã xử lý và kiểm lại ra sao: Ghi nhận đầy đủ các phần còn lại trong bảng đối chiếu ở `answers.md` để đội ngũ biết rõ phạm vi đã canh và chưa canh; xác nhận 3 chỗ trọng yếu nhất đã chuyển từ "làm hỏng vẫn xanh" sang "làm hỏng là đỏ ngay", code ứng dụng hoàn toàn sạch (`git diff --stat -- server src` trống) và `npm test` cuối đạt 11/11 xanh.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - Test 1 (`tests/weekly-booking-gaps.test.js:9`): tạo chuỗi lặp 3 tuần (`2099-08-03`, `2099-08-10`, `2099-08-17`), gửi `PATCH /api/bookings/:id/cancel` vào tuần 2 với `{scope: 'following'}`; mong nhận `200`, `cancelledIds` chứa đúng ID tuần 2 và tuần 3, bản ghi tuần 1 vẫn `booked`, còn tuần 2 và tuần 3 chuyển `cancelled` (không bị xóa) — canh Mục 5.6.
  - Test 2 (`tests/weekly-booking-gaps.test.js:43`): đặt sẵn lịch đơn ở tuần 2 (`2099-09-14`), sau đó gửi `POST /api/bookings` lặp 3 tuần từ `2099-09-07` kèm `skipConflicts: true`; mong nhận `201`, `createdCount === 2`, `dates` chỉ gồm `['2099-09-07', '2099-09-21']` dùng chung `seriesId`, và lịch cũ ngày `2099-09-14` không bị ghi đè hay nhân đôi — canh Mục 5.2.
  - Test 3 (`tests/weekly-booking-gaps.test.js:76`): đặt một lịch ngày `2099-10-12` rồi hủy nó (`scope: 'single'`), sau đó gửi `POST /api/bookings` lặp 3 tuần từ `2099-10-05` đi qua ngày `2099-10-12`; mong nhận `201` và tạo đủ cả 3 buổi ở trạng thái `booked` — canh Mục 4.3 & 5.5.
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh số tuần lặp ngoài khoảng `2..12` hoặc không phải số nguyên (Mục 4.1).
  - Chưa canh trường hợp trùng toàn bộ các tuần trong chuỗi lặp (Mục 5.3) và cộng 7 ngày vượt tháng/vượt năm/năm nhuận (Mục 4.6).
  - Chưa canh trường hợp hủy `following` khi buổi phía sau đã hủy lẻ trước đó (Mục 4.4) hoặc hủy `following` ở buổi cuối chuỗi (Mục 4.5).
  - Chưa có kiểm thử giao diện tự động (E2E) cho hộp thoại xác nhận, nút `Quay lại`, định dạng `DD/MM/YYYY`, màu `#b3121b` và bố cục mobile (Mục 4.8, 5.4, 5.7).
