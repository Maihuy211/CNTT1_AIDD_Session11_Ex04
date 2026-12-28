# S11 Bài 04 — Bộ test xanh nhưng bỏ trống ba chỗ (`ex04/app`)

## 1. Bảng đối chiếu đặc tả (`docs/specs/weekly-booking.md`) với bộ test ban đầu (`tests/booking-basics.test.js`)

Kết quả mong đợi được đối chiếu trực tiếp từ **Mục 4 (Các trường hợp biên)** và **Mục 5 (Tiêu chí nghiệm thu kiểm được trên web)** trong `docs/specs/weekly-booking.md`. Bộ test ban đầu tại commit `ed6d961` có 8 test (8/8 xanh, lưu tại [evidence/01-test-baseline.txt](evidence/01-test-baseline.txt)).

### 1.1. Mục 4 — Các trường hợp biên của chuỗi lặp

| Mã mục | Yêu cầu / Trường hợp biên trong đặc tả | Test hiện có trong `tests/booking-basics.test.js` | Trạng thái canh |
|---|---|---|---|
| **4.1** | Số tuần lặp ngoài phạm vi `2..12` (`< 2`, `> 12` hoặc không phải số nguyên) -> báo lỗi, không tạo lịch | Không có | **Bỏ trống** |
| **4.2** | Dữ liệu cơ bản không hợp lệ (thiếu `title`, `endTime <= startTime`, ngày sai định dạng) -> chặn trước khi kiểm trùng chuỗi | Chỉ có test đơn `'giờ kết thúc không sau giờ bắt đầu thì bị từ chối'` (dòng 16–19); chưa canh thiếu `title`, ngày sai định dạng, hoặc khi bật `repeatWeekly` | **Canh một phần** |
| **4.3** | Tuần thứ `k` từng đặt nhưng đã ở trạng thái `Đã hủy` -> coi là **trống**, đặt mới bình thường | Không có | **Bỏ trống (Chọn #3)** |
| **4.4** | Hủy `"các buổi còn lại"` (`scope: 'following'`) khi một số buổi phía sau đã bị hủy lẻ trước đó -> chỉ hủy các buổi `date >= buổi chọn` đang `Đã đặt`, không lỗi | Không có | **Bỏ trống (Chọn #1)** |
| **4.5** | Hủy `"các buổi còn lại"` ở buổi cuối cùng của chuỗi -> chỉ buổi cuối chuyển `Đã hủy`, các buổi trước giữ `Đã đặt` | Không có | **Bỏ trống** |
| **4.6** | Chuyển tháng / chuyển năm khi cộng 7 ngày (ví dụ `28/12/2026` -> `04/01/2027`, qua tháng 2 / năm nhuận) | Test `'đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày'` (dòng 41–45) chỉ thử `2099-05-04 -> 05-11 -> 05-18` (cùng một tháng) | **Bỏ trống biên tháng/năm** |
| **4.7** | Chỉ còn 1 tuần trống khi chọn `Đặt các tuần còn trống` (`skipConflicts: true`) -> vẫn tạo thành công và gắn mã chuỗi đồng nhất | Không có | **Bỏ trống (liên quan #2)** |
| **4.8** | Tải lại trang / hiển thị rõ ràng, không tràn ngang trên thiết bị di động | Không có (test tự động chỉ chạy mức API) | **Bỏ trống (UI/E2E)** |

### 1.2. Mục 5 — Các tiêu chí nghiệm thu của chuỗi lặp

| Mã mục | Tiêu chí nghiệm thu trong đặc tả | Test hiện có trong `tests/booking-basics.test.js` | Trạng thái canh |
|---|---|---|---|
| **5.1** | Tạo chuỗi lặp không trùng -> tạo đủ `N` buổi cách nhau 7 ngày, cùng `seriesId`, `status = 'booked'`, hiện trên `Lịch của tôi` và `Phòng họp` | `'đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày'` (dòng 41–45) chỉ kiểm `status === 201` và `response.body.dates`; chưa kiểm `seriesId`, DB hay `/api/rooms?date=...` | **Canh một phần** |
| **5.2** | Trùng một phần tuần: (a) báo danh sách ngày trùng, chưa lưu gì khi hủy thao tác; (b) chọn `Đặt các tuần còn trống` (`skipConflicts: true`) -> tạo đúng các tuần trống, không ghi đè tuần trùng | `'chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì'` (dòng 33–39) chỉ canh nhánh **(a)** (`conflictDates` và chưa lưu); **chưa canh nhánh (b) `skipConflicts: true`** | **Bỏ trống nhánh đặt tuần trống (Chọn #2)** |
| **5.3** | Trùng toàn bộ tuần -> báo lỗi tất cả các tuần đều bị trùng, không hiện/không cho đặt tuần trống, không tạo bản ghi | Không có | **Bỏ trống** |
| **5.4** | Bấm `Hủy lịch` trên thẻ lặp rồi chọn `Quay lại` -> giữ nguyên `Đã đặt` | Không có (thuộc hành vi hộp thoại giao diện) | **Bỏ trống (UI)** |
| **5.5** | Chỉ hủy 1 buổi trong chuỗi (`scope: 'single'` trên lịch lặp) -> chỉ buổi đó sang `Đã hủy`, các buổi khác vẫn `Đã đặt`, khung giờ mở lại để đặt mới | `'hủy lịch chỉ đổi trạng thái, không xóa dòng'` (dòng 47–54) chỉ thử hủy **lịch đơn** và không kiểm khung giờ mở lại | **Canh một phần (chưa canh chuỗi lặp & mở lại khung giờ)** |
| **5.6** | Hủy `các buổi còn lại` từ giữa chuỗi (`scope: 'following'`) -> tuần trước giữ `Đã đặt`, từ tuần chọn về sau chuyển `Đã hủy` và vẫn giữ bản ghi | Không có | **Bỏ trống (Chọn #1)** |
| **5.7** | Định dạng `DD/MM/YYYY`, thẻ (không `<table>`), màu `#b3121b`, hiển thị tốt trên mobile | Không có (thuộc giao diện) | **Bỏ trống (UI)** |

### 1.3. Tự mở tệp test kiểm lại đối chiếu (4 dòng đã xác minh trực tiếp)

1. **Dòng 5.1 (`tests/booking-basics.test.js`, dòng 41–45):** Mở đọc thấy test chỉ gửi `app.book({date: '2099-05-04', repeatWeekly: true, weeks: 3})` và chỉ kiểm `assert.equal(response.status, 201)` cùng `assert.deepEqual(response.body.dates, ['2099-05-04', '2099-05-11', '2099-05-18'])`. Đúng là chỉ canh tạo 3 ngày trong cùng tháng 5, chưa canh vượt tháng/năm (4.6) và chưa kiểm `seriesId` hay `/api/rooms`.
2. **Dòng 5.2 (`tests/booking-basics.test.js`, dòng 33–39):** Mở đọc thấy test đặt lịch chặn ngày `2099-04-13`, rồi đặt lặp 3 tuần từ `2099-04-06` (không truyền `skipConflicts`), kiểm `status === 409`, `conflictDates === ['2099-04-13']` và số bản ghi lưu bằng `0`. Đúng là hoàn toàn chưa có test nào gọi `skipConflicts: true` cho luồng *"Đặt các tuần còn trống"*.
3. **Dòng 5.5 & 5.6 (`tests/booking-basics.test.js`, dòng 47–54):** Mở đọc thấy test chỉ tạo 1 lịch đơn (`app.book({date: '2099-06-01', title: 'Sẽ hủy'})`) rồi gọi `PATCH /api/bookings/:id/cancel` với `{scope: 'single'}`. Không có bất kỳ lời gọi nào với `{scope: 'following'}` trong toàn bộ thư mục `tests/`.
4. **Dòng 4.3 (`tests/booking-basics.test.js`, dòng 47–54 & toàn bộ file):** Sau khi hủy lịch ngày `2099-06-01`, không có test nào đặt lại khung giờ `09:00–10:00` vào ngày `2099-06-01` (hoặc đặt chuỗi lặp đi qua một lịch đã hủy), nên điều kiện `status = 'booked'` trong câu lệnh kiểm trùng hoàn toàn không được canh.

---

## 2. Ba chỗ bỏ trống đáng lo nhất được chọn

1. **Chỗ #1 — Hủy "các buổi còn lại" từ giữa chuỗi (`scope: 'following'`, Mục 5.6 & 4.4):**
   - *Lý do đáng lo:* Toàn bộ nhánh hủy theo chuỗi (`scope === 'following'`) chưa có bất kỳ test nào canh. Nếu sửa tính năng lặp làm hỏng điều kiện `date >= ?` hoặc nhánh `following`, người dùng có thể chỉ hủy được 1 buổi (giữ phòng bị chiếm oan các tuần sau) hoặc lỡ hủy nhầm cả các buổi trước đó.
2. **Chỗ #2 — Đặt các tuần còn trống khi trùng một phần (`skipConflicts: true`, Mục 5.2):**
   - *Lý do đáng lo:* Đây là luồng chính xử lý xung đột một phần của tính năng lặp. Nếu nhánh `skipConflicts` bị hỏng, người dùng bấm *"Đặt các tuần còn trống"* sẽ bị chặn lỗi `409` mãi hoặc tệ hơn là tạo đè lên lịch đã có ở tuần trùng.
3. **Chỗ #3 — Tuần từng đặt nhưng đã hủy phải được coi là trống khi đặt chuỗi lặp mới (Mục 4.3 & 5.5):**
   - *Lý do đáng lo:* Nếu câu truy vấn kiểm trùng thiếu điều kiện `status = 'booked'`, mọi lịch đã hủy vẫn tiếp tục chặn phòng vĩnh viễn khiến người dùng không thể đặt chuỗi lặp mới đi qua khung giờ đã giải phóng.

---

## 3. Bằng chứng thử làm hỏng trước và sau khi bổ sung test

Tệp test mới được thêm: `tests/weekly-booking-gaps.test.js` (commit `1060c09`), **không sửa bất kỳ dòng code ứng dụng nào**.

| Chỗ bỏ trống | Cách làm hỏng tạm thời trong `server/index.js` | Chạy `npm test` **trước khi thêm test** | Bằng chứng trước | Chạy `npm test` **sau khi thêm test** (`1060c09`) | Bằng chứng sau |
|---|---|---|---|---|---|
| **#1: Hủy các buổi còn lại (`scope: 'following'`)** | Dòng 190: đổi `if (scope === 'following' && existing.seriesId)` thành `if (false && scope === 'following' && existing.seriesId)` | **Xanh** (`tests 8, pass 8, fail 0`) | [evidence/02-mutation-before-1-following.txt](evidence/02-mutation-before-1-following.txt) | **Đỏ** (`tests 11, pass 10, fail 1` — `cancelledIds` trả `[5]` thay vì `[5, 6]`) | [evidence/06-mutation-after-1-following.txt](evidence/06-mutation-after-1-following.txt) |
| **#2: Đặt các tuần còn trống (`skipConflicts: true`)** | Dòng 150: đổi `if (conflictDates.length > 0 && !skipConflicts)` thành `if (conflictDates.length > 0)` | **Xanh** (`tests 8, pass 8, fail 0`) | [evidence/03-mutation-before-2-skip-conflicts.txt](evidence/03-mutation-before-2-skip-conflicts.txt) | **Đỏ** (`tests 11, pass 10, fail 1` — `expected: 201, actual: 409`) | [evidence/07-mutation-after-2-skip-conflicts.txt](evidence/07-mutation-after-2-skip-conflicts.txt) |
| **#3: Khung giờ đã hủy được mở lại khi đặt lặp** | Dòng 119: bỏ `AND status = 'booked'` trong `clashStmt` | **Xanh** (`tests 8, pass 8, fail 0`) | [evidence/04-mutation-before-3-cancelled-slot.txt](evidence/04-mutation-before-3-cancelled-slot.txt) | **Đỏ** (`tests 11, pass 10, fail 1` — `expected: 201, actual: 409`) | [evidence/08-mutation-after-3-cancelled-slot.txt](evidence/08-mutation-after-3-cancelled-slot.txt) |

---

## 4. Trạng thái sạch phần code trước khi nộp

- Sau mỗi lần làm hỏng đều khôi phục lại `server/index.js` bằng `git checkout -- server/index.js`.
- Kiểm tra cuối cùng:
  - `git diff --stat -- server src`: **trống hoàn toàn** (không có thay đổi nào ở mã nguồn ứng dụng).
  - `npm test`: **Xanh toàn bộ** (`tests 11, pass 11, fail 0`) — lưu tại [evidence/09-test-final.txt](evidence/09-test-final.txt) và [evidence/10-git-status-clean.txt](evidence/10-git-status-clean.txt).
