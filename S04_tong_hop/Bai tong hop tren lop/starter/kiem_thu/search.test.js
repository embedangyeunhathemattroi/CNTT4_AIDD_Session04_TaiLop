// Test lệnh search <từ khóa>, viết từ câu trả lời của chị Linh. Không sửa tệp này.
const test = require('node:test');
const h = require('./ho_tro');

const V1 = '#1 [x] Đặt phòng họp';
const V3 = '#3 [ ] In tài liệu demo';
const V4 = '#4 [ ] Họp khách hàng Minh Phát (hạn 2026-12-12)';
const V6 = '#6 [ ] Đặt xe đón khách (hạn 2026-12-12)';
const V7 = '#7 [x] Chuẩn bị phòng demo';

test('1.1 search tài liệu (gõ có dấu): in #3', () => {
  h.phaiRaViec(['search', 'tài', 'liệu'], [V3]);
});

test('1.2 search hop (gõ không dấu): in #1 và #4', () => {
  h.phaiRaViec(['search', 'hop'], [V1, V4]);
});

test('1.3 search DAT (chữ hoa, d thay cho đ): in #1 và #6', () => {
  h.phaiRaViec(['search', 'DAT'], [V1, V6]);
});

test('1.4 search phòng: in cả việc đã xong #1 và #7', () => {
  h.phaiRaViec(['search', 'phòng'], [V1, V7]);
});

test('1.5 search máy chiếu: không việc nào khớp, in đúng thông điệp, mã thoát 0', () => {
  const kq = h.phaiRaViec(['search', 'máy', 'chiếu'], []);
  const mong = 'Không có việc nào khớp "máy chiếu".';
  if (!kq.ra.split('\n').includes(mong)) throw new Error(`mong đợi có dòng ${mong} ${h.inKetQua(kq)}`);
});

test('1.6 search thiếu từ khóa: bị từ chối (mã thoát khác 0), không in dòng việc nào', () => {
  const app = h.banSao();
  const kq = h.chay(app, ['search']);
  if (kq.ma === 0) throw new Error(`mã thoát 0, mong đợi khác 0. ${h.inKetQua(kq)}`);
  if (kq.dongViec.length) throw new Error(`không được in dòng việc. ${h.inKetQua(kq)}`);
});
