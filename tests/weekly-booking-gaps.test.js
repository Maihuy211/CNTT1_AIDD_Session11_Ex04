import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('hủy các buổi còn lại từ giữa chuỗi giữ nguyên buổi trước và hủy buổi đang chọn cùng buổi sau', async () => {
  const createRes = await app.book({
    date: '2099-08-03',
    title: 'Giao ban sáng thứ Hai',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);
  assert.deepEqual(createRes.body.dates, ['2099-08-03', '2099-08-10', '2099-08-17']);

  const seriesBefore = (await app.listBookings())
    .filter((item) => item.seriesId === createRes.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(seriesBefore.length, 3);

  const week2 = seriesBefore[1];
  const cancelRes = await app.api(`/api/bookings/${week2.id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [seriesBefore[1].id, seriesBefore[2].id]);

  const seriesAfter = (await app.listBookings())
    .filter((item) => item.seriesId === createRes.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(seriesAfter.length, 3);
  assert.deepEqual(
    seriesAfter.map((item) => ({date: item.date, status: item.status})),
    [
      {date: '2099-08-03', status: 'booked'},
      {date: '2099-08-10', status: 'cancelled'},
      {date: '2099-08-17', status: 'cancelled'},
    ],
  );
});

test('trùng một phần tuần và chọn đặt các tuần còn trống chỉ tạo tuần trống, không ghi đè lịch cũ', async () => {
  const blocker = await app.book({
    date: '2099-09-14',
    startTime: '14:00',
    endTime: '15:00',
    title: 'Lịch đơn có sẵn',
  });
  assert.equal(blocker.status, 201);

  const response = await app.book({
    date: '2099-09-07',
    startTime: '14:00',
    endTime: '15:00',
    title: 'Chuỗi bỏ qua tuần trùng',
    repeatWeekly: true,
    weeks: 3,
    skipConflicts: true,
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.createdCount, 2);
  assert.deepEqual(response.body.dates, ['2099-09-07', '2099-09-21']);
  assert.ok(response.body.seriesId);

  const all = await app.listBookings();
  const created = all.filter((item) => item.title === 'Chuỗi bỏ qua tuần trùng');
  assert.deepEqual(created.map((item) => item.date), ['2099-09-07', '2099-09-21']);
  assert.ok(created.every((item) => item.status === 'booked' && item.seriesId === response.body.seriesId));

  const conflictDayItems = all.filter((item) => item.date === '2099-09-14' && item.startTime === '14:00');
  assert.equal(conflictDayItems.length, 1);
  assert.equal(conflictDayItems[0].title, 'Lịch đơn có sẵn');
});

test('tuần từng đặt nhưng đã hủy được coi là trống khi đặt chuỗi lặp mới', async () => {
  const first = await app.book({
    date: '2099-10-12',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch cũ sẽ hủy',
  });
  assert.equal(first.status, 201);

  const oldBooking = (await app.listBookings()).find((item) => item.title === 'Lịch cũ sẽ hủy');
  const cancelRes = await app.api(`/api/bookings/${oldBooking.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);

  const response = await app.book({
    date: '2099-10-05',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Chuỗi đặt đè slot đã hủy',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.createdCount, 3);
  assert.deepEqual(response.body.dates, ['2099-10-05', '2099-10-12', '2099-10-19']);

  const created = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đặt đè slot đã hủy');
  assert.equal(created.length, 3);
  assert.ok(created.every((item) => item.status === 'booked'));
});
