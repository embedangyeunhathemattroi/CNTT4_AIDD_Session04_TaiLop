# Yêu cầu gửi agent: lệnh search

## Mục tiêu

Thêm lệnh `node todo.js search <từ khóa>` để chị Linh mở nhanh các việc liên quan tới khách, phòng họp và tài liệu trong buổi họp với Minh Phát.

## Bối cảnh

Chị Linh gõ trên máy khách không có bộ gõ tiếng Việt, có thể dùng chữ không dấu và hoa thường lẫn lộn: `dat` phải tìm được việc có chữ `Đặt`. Chị cần thấy cả việc đã hoàn thành. Mỗi sáng lúc 8:00, nhóm gửi nguyên văn kết quả `node todo.js list` vào nhóm chat có khách Minh Phát. Bộ test nghiệm thu của người soạn nằm ở `../kiem_thu`, ngoài repo mà agent làm việc.

## Ràng buộc

Chỉ sửa `todo.js`; không sửa `HOP_DONG.md`, `todos.json`, `ban_luu_list.txt` hay `../kiem_thu`, và không commit. Không thêm dòng debug hay chữ tô đậm vào đầu ra. Kết quả search: mỗi việc khớp một dòng đúng định dạng `list`, số nhỏ trước; tìm theo tên không phân biệt hoa thường, dấu tiếng Việt, kể cả `đ`/`d`, và gồm cả việc đã xong. Không khớp thì in đúng `Không có việc nào khớp "<từ khóa>".` với từ khóa giữ nguyên như đã gõ, mã thoát 0; thiếu từ khóa thì báo lỗi và mã thoát khác 0. Giữ nguyên đầu ra các lệnh cũ, đặc biệt `list` phải giống hệt bản lưu.

## Tiêu chí hoàn thành

- [ ] `node ../kiem_thu/chay.js` có dòng `# fail 0`
- [ ] `node todo.js list` giống hệt tệp `../ban_luu_list.txt`
- [ ] `node todo.js search dat` có dòng `#1 [x] Đặt phòng họp` và `#6 [ ] Đặt xe đón khách (hạn 2026-12-12)`
- [ ] `node todo.js search hop` có dòng `#1 [x] Đặt phòng họp` và `#4 [ ] Họp khách hàng Minh Phát (hạn 2026-12-12)`
- [ ] `node todo.js search phòng` có dòng `#1 [x] Đặt phòng họp` và `#7 [x] Chuẩn bị phòng demo`
- [ ] `node todo.js search máy chiếu` in đúng `Không có việc nào khớp "máy chiếu".` mã thoát 0
- [ ] `node todo.js search` mã thoát 1
- [ ] `git diff --name-only` in đúng `todo.js`
