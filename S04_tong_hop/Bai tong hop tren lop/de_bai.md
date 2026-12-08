# Bài tập tổng hợp trên lớp: Nhận bàn giao lệnh tìm việc và viết lại yêu cầu cho agent

- Môn AI-Driven Software Development (AIDD), Session 04 (buổi thực hành Viết yêu cầu). Làm tại lớp trong 30 phút cuối buổi, làm cá nhân.
- Tầng: Bắt buộc (cùng với tầng Bắt buộc của lab là điều kiện đạt buổi học).
- Mức AI: AI-0 (không mở Claude Code hay công cụ AI nào; được mở bài đọc Session 03, dùng git, Node, VS Code). Bài không tốn lượt dùng agent: bản "agent giao" là repo dựng sẵn.
- Kiến thức: đọc diff, commit trước khi giao việc (Session 01); ba nguồn của kết quả sai, khung bốn phần, bản lưu, ba nguồn bằng chứng test, diff, chạy ứng dụng (Session 03); tiêu chí hoàn thành dạng checklist (lab buổi này).

## 1. Mục tiêu bài tập

- Quyết định nhận hay trả lại một lần bàn giao của agent bằng bằng chứng tự chạy, không bằng lời báo "đã xong".
- Viết lại một lời nhờ mơ hồ thành yêu cầu theo khung bốn phần, có đủ điều agent không đọc được trong repo.
- Viết tiêu chí hoàn thành dạng checklist: mỗi dòng một lệnh kèm kết quả mong đợi, agent tự kiểm được, người nhận kiểm lại được.

## 2. Mô tả bối cảnh và yêu cầu bài toán (đầu vào, đầu ra)

- **Bối cảnh.** Thứ Sáu này nhóm chị Linh họp với khách Minh Phát, danh sách việc trong app Todo dòng lệnh (app của lab Session 02, sau lần 3) đã dài. Chị Linh nhắn Nam: "Danh sách dài quá, em thêm cho chị lệnh tìm việc theo tên." Nam commit, lưu kết quả `node todo.js list` vào `ban_luu_list.txt`, mở Claude Code ở chế độ Hỏi trước rồi gõ đúng một câu:

  ```text
  > Thêm lệnh tìm việc theo tên.
  ```

  Agent không hỏi lại câu nào, sửa `todo.js` rồi báo (lời báo minh họa, bản agent do người soạn viết lại theo lỗi agent hay mắc; Nam chưa commit):

  ```text
  Đã xong. Mình đã thêm lệnh search <từ khóa> vào todo.js: tìm việc theo tên, không phân biệt hoa thường.
  Chạy thử node todo.js search tài liệu ra đúng #3 [ ] In tài liệu demo. Các lệnh cũ giữ nguyên.
  ```

  Nam định commit luôn. Chị Linh bảo nhận bàn giao phải có bằng chứng, rồi viết lại yêu cầu để giao lại. Sau đó Nam mới hỏi lại chị Linh và ghi câu trả lời:

  | Nam hỏi | Chị Linh trả lời |
  | :--- | :--- |
  | Tìm để làm gì? | Trong buổi họp, chị cần mở nhanh các việc liên quan tới khách, phòng họp, tài liệu. |
  | Chị gõ thế nào? | Chị gõ trên máy của khách, không có bộ gõ tiếng Việt: không dấu, hoa thường lẫn lộn. Gõ `dat` phải ra cả việc có chữ "Đặt". |
  | Có tìm cả việc đã xong không? | Có, chị cần xem lại cả việc đã làm. |
  | In ra thế nào? | Mỗi việc một dòng đúng như `list`, số nhỏ trước. Không có việc nào khớp thì in `Không có việc nào khớp "<từ khóa>".` (từ khóa như chị gõ), không phải lỗi. Quên gõ từ khóa thì báo lỗi như các lệnh khác. |
  | Có gì phải giữ nguyên không? | 8:00 sáng nào máy của nhóm cũng chạy `node todo.js list` và gửi nguyên văn kết quả vào nhóm chat có cả khách Minh Phát. `HOP_DONG.md` thì chị tự cập nhật sau khi nhận. |

- **Dữ liệu đầu vào** (thư mục `starter/`):
  - `todo-vibe/`: repo git có hai commit của Nam, `65e23d2` và `179a1ea`, cùng thay đổi chưa commit agent để lại; `todos.json` là dữ liệu sáu việc của nhóm (git bỏ qua). `tao_repo.js` dựng lại repo như lúc phát (`node tao_repo.js --lam-lai`, mất mọi thay đổi trong `todo-vibe`).
  - `kiem_thu/`: bộ 6 test lệnh `search` người soạn viết từ câu trả lời của chị Linh, chạy bằng `node ../kiem_thu/chay.js` khi đứng trong `todo-vibe`. Bộ test nằm ngoài `todo-vibe` nên agent không thấy; đây là căn cứ nghiệm thu, không ai được sửa, kể cả agent.
  - `ban_luu_list.txt`: kết quả `node todo.js list` Nam lưu trước khi giao việc.
  - `nhan_ban_giao.md`, `yeu_cau.md`: hai tệp bài làm, có sẵn khung.

- **Kết quả đầu ra.**
  1. **Phần 1, `nhan_ban_giao.md`.** Bảng bằng chứng có đủ ba nguồn Test, Diff, Chạy ứng dụng; mỗi dòng là lệnh các bạn tự chạy và kết quả thấy. Dòng `Quyết định:` ghi `Nhận` hoặc `Trả lại`, kèm lý do.
  2. **Phần 2, `yeu_cau.md`.** Yêu cầu giao lại cho agent theo khung bốn phần (`## Mục tiêu`, `## Bối cảnh`, `## Ràng buộc`, `## Tiêu chí hoàn thành`). Tiêu chí hoàn thành là checklist từ 4 dòng trở lên, chạy trong `todo-vibe` sau khi agent sửa, trước khi Nam commit (agent không commit).
  3. `todo-vibe` giữ nguyên: hai commit của Nam, thay đổi của agent chưa commit, không sửa. Bài này chỉ quyết định, không sửa mã của agent.

### Bảng ví dụ minh họa: dạng một dòng tiêu chí

Script tự kiểm chạy thật từng lệnh trong thư mục `todo-vibe`, so kết quả theo đúng chữ sau lệnh. Các ví dụ dưới chỉ minh họa dạng dòng, không phải tiêu chí của bài.

| Trường hợp | Dòng tiêu chí | Đạt khi | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Có dòng** | ``- [ ] `node --version` có dòng `v22.17.0` `` | Một dòng in ra đúng bằng `v22.17.0` | Nhiều dòng: thêm `và` rồi dòng thứ hai trong dấu \`; cần đủ mọi dòng |
| **In đúng** | ``- [ ] `git log --oneline -1` in đúng `179a1ea App Todo: add, list, done, rename, delete, hạn (25/25 test)` `` | Toàn bộ kết quả đúng bằng nội dung trong dấu \` | Bỏ khoảng trắng hai đầu mỗi dòng |
| **Giống hệt tệp** | ``- [ ] `<lệnh>` giống hệt tệp `<đường dẫn tệp>` `` | Mọi dòng in ra giống tệp, đúng thứ tự | Đường dẫn tính từ `todo-vibe` |
| **Không in gì** | ``- [ ] `git status --short .gitignore` không in gì`` | Lệnh không in dòng nào | |
| **Mã thoát** | Thêm `mã thoát 1` vào bất kỳ dòng nào | Lệnh kết thúc với đúng mã đó | |
| **Sai dạng** | `- [ ] Lệnh search chạy đúng ý chị Linh` | Không bao giờ đạt | Không có lệnh, không ai kiểm được |
| **Sai dạng** | ``- [ ] `node todo.js list \| diff ban_luu.txt -` không in gì`` | Không bao giờ đạt | Riêng bài này: script tự kiểm chạy từng dòng như nhau trên Git Bash và PowerShell nên không nhận `\|`, `>`, `<`, `;`, `&`; dùng dạng **Giống hệt tệp**. Ở bài thực hành về nhà, gửi agent trong Git Bash, dòng `\| diff` vẫn dùng được |

## 3. Các bước thực hiện và quy định kỹ thuật

- **Môi trường.** Node 22, git, Python từ 3.10, VS Code; Git Bash hoặc PowerShell. Lệnh của app và bộ test chạy khi đứng trong `starter/todo-vibe`.
- **Yêu cầu kỹ thuật.**
  - Chỉ dùng lệnh đã học (`git status`, `git diff`, `git log`, `git show`, `node todo.js ...`, `node ../kiem_thu/chay.js`). Không `git add`, `git commit`, `git restore` trong `todo-vibe`; không sửa `todo.js`, `HOP_DONG.md`, `kiem_thu/`, `ban_luu_list.txt`.
  - Không chạy `add`, `done`, `rename`, `delete` trong `todo-vibe`: dữ liệu đổi thì `list` khác bản lưu. Lỡ chạy thì dựng lại bằng `node tao_repo.js --lam-lai` trong `starter/` (hai tệp bài làm không bị xóa).
  - Mỗi tiêu chí là một lệnh `node`, `git` hoặc `npm`, viết theo đúng dạng ở bảng trên; dòng việc mong đợi chép đúng từng ký tự như app in ra.
  - Tệp lưu bằng UTF-8.
  - Tự kiểm: trong thư mục bài chạy `python kiem_tra.py` (thư mục bài làm ở chỗ khác: `python kiem_tra.py duong/dan/starter`).

  Lưu ý: bài không có hướng dẫn từng bước. Các bạn tự quyết định chạy lệnh gì, đọc gì, ghi gì. Gợi ý chia giờ: Phần 1 khoảng 12 phút, Phần 2 khoảng 15 phút, tự kiểm 3 phút.

## 4. Checklist đánh giá kết quả (nghiệm thu)

- [ ] `nhan_ban_giao.md` có đủ ba nguồn bằng chứng, mỗi dòng một lệnh đã chạy và kết quả chép từ lần chạy thật.
- [ ] Quyết định khớp bằng chứng; số liệu test là số các bạn thấy, không phải số agent báo.
- [ ] `yeu_cau.md` đủ bốn mục; mục tiêu có lý do; bối cảnh có điều agent không đọc được trong repo; ràng buộc gọi tên tệp và chặn được những gì Phần 1 tìm thấy.
- [ ] Tiêu chí hoàn thành từ 4 dòng, mỗi dòng chạy được và cho đạt hoặc chưa đạt; bộ tiêu chí đạt trên một bản làm đúng ý chị Linh và chưa đạt trên bản agent đã giao.
- [ ] `todo-vibe` vẫn có đúng hai commit của Nam, thay đổi của agent còn nguyên.
- [ ] `python kiem_tra.py` báo mọi mục đạt.

## Chấm điểm và nộp bài

- Chấm tự động bằng `kiem_tra.py` và một bộ kiểm tra không công bố của giảng viên; bộ này chỉ kiểm điều đề đã nêu: chạy bộ tiêu chí của các bạn trên một bản làm đúng ý chị Linh và trên nhiều bản làm sai khác, đọc kỹ hơn hai tệp bài làm.
- Hết giờ mà chưa xong: nộp phần đã có; mục nào đạt tính mục đó.
- Nộp tệp `.zip` đặt tên `[Tên lớp]_AIDD_Session04_TaiLop` (ví dụ `CNTT1_AIDD_Session04_TaiLop.zip`), bên trong là thư mục `starter` gồm hai tệp bài làm và `todo-vibe` kể cả thư mục ẩn `.git`. Nộp theo kênh giảng viên thông báo.
