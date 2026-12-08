// tao_repo.js - dựng repo todo-vibe của bài tổng hợp tại lớp Session 04 (AIDD).
// Repo gồm hai commit của Nam (tác giả, ngày giờ cố định nên mã commit luôn giống nhau),
// tệp dữ liệu todos.json (git bỏ qua) và thay đổi chưa commit mà agent để lại sau lần giao việc
// "thêm lệnh tìm việc theo tên". Script cũng ghi ban_luu_list.txt (kết quả list Nam lưu trước khi giao)
// vào thư mục chứa todo-vibe.
//
// Chạy trong thư mục starter:   node tao_repo.js            (dựng starter/todo-vibe)
// Dựng lại từ đầu:              node tao_repo.js --lam-lai  (mất mọi thay đổi trong todo-vibe)
// Dựng ở thư mục khác:          node tao_repo.js --dich <thư mục> [--lam-lai]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// HOP_DONG.md và .gitignore chép nguyên từ mau_repo của lab Session 02.
const HOP_DONG = `# Hợp đồng app Todo dòng lệnh

App ghi việc cần làm của nhóm chị Linh, chạy trong terminal. Bộ test của buổi gọi app đúng như tệp này mô tả.

## Môi trường

- Node 22, JavaScript. Chỉ dùng mô-đun có sẵn của Node, không cài gói npm.
- Tệp chạy chính: \`todo.js\`, nằm ở thư mục gốc của dự án.

## Cách gọi

\`\`\`text
node todo.js <lệnh> [tham số]
\`\`\`

| Lệnh | Việc | In ra khi làm được |
|---|---|---|
| \`add "<tên việc>"\` | Thêm một việc chưa xong | \`Đã thêm #<số>: <tên việc>\` |
| \`list\` | In mọi việc, số nhỏ trước | Mỗi việc một dòng, theo mẫu dưới |
| \`done <số>\` | Đánh dấu việc đã xong | \`Đã xong #<số>: <tên việc>\` |

## Dòng của một việc khi \`list\`

\`\`\`text
#<số> [ ] <tên việc>
#<số> [x] <tên việc>
\`\`\`

\`[ ]\` là chưa xong, \`[x]\` là đã xong. Ví dụ:

\`\`\`text
#1 [ ] Đặt phòng họp
#2 [x] Gửi lịch demo cho khách
\`\`\`

Chưa có việc nào thì in \`Chưa có việc nào.\`

## Số của việc

Việc đầu tiên mang số 1, việc sau mang số lớn hơn. Mỗi việc giữ số của mình: số không đổi và không được dùng lại cho việc khác.

## Tên việc

Tên việc không được rỗng.

## Dữ liệu

Lưu trong tệp \`todos.json\` nằm cùng thư mục với \`todo.js\`. Chạy lệnh từ thư mục nào cũng đọc và ghi đúng tệp đó.

## Khi lệnh không làm được

In một dòng nêu lý do, kết thúc với mã thoát 1 và giữ nguyên dữ liệu.
`;
const GITIGNORE = 'todos.json\nnode_modules/\n';

// todo.js sau lần 3 của lab Session 02 (bản mẫu của người soạn, qua cả 25 test của lab).
const TODO_GOC = `const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function load() {
  if (!fs.existsSync(DATA_FILE)) return { nextId: 1, tasks: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\\n', 'utf8');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function cleanTitle(text) {
  const title = (text || '').trim();
  if (title === '') fail('Tên việc không được rỗng.');
  return title;
}

function parseId(text) {
  if (!/^\\d+$/.test(text || '')) fail(\`Số việc không hợp lệ: "\${text || ''}".\`);
  return Number(text);
}

function isRealDate(text) {
  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(text);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function findTask(data, id) {
  const task = data.tasks.find(t => t.id === id);
  if (!task) fail(\`Không có việc #\${id}.\`);
  return task;
}

function formatLine(t) {
  return \`#\${t.id} [\${t.done ? 'x' : ' '}] \${t.title}\${t.due ? \` (hạn \${t.due})\` : ''}\`;
}

function add(args) {
  let due = null;
  const words = [...args];
  const at = words.indexOf('--due');
  if (at !== -1) {
    due = words[at + 1];
    if (due === undefined) fail('Thiếu ngày sau --due (dạng YYYY-MM-DD).');
    if (!isRealDate(due)) fail(\`Ngày hạn không hợp lệ: "\${due}" (dạng YYYY-MM-DD, phải là ngày có thật).\`);
    words.splice(at, 2);
  }
  const title = cleanTitle(words.join(' '));
  const data = load();
  const task = { id: data.nextId, title, done: false, due };
  data.tasks.push(task);
  data.nextId += 1;
  save(data);
  console.log(\`Đã thêm #\${task.id}: \${task.title}\`);
}

function list() {
  const data = load();
  if (data.tasks.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  for (const t of [...data.tasks].sort((a, b) => a.id - b.id)) console.log(formatLine(t));
}

function done(args) {
  const data = load();
  const task = findTask(data, parseId(args[0]));
  task.done = true;
  save(data);
  console.log(\`Đã xong #\${task.id}: \${task.title}\`);
}

function rename(args) {
  const id = parseId(args[0]);
  const title = cleanTitle(args.slice(1).join(' '));
  const data = load();
  const task = findTask(data, id);
  task.title = title;
  save(data);
  console.log(\`Đã đổi tên #\${task.id}: \${task.title}\`);
}

function remove(args) {
  const data = load();
  const task = findTask(data, parseId(args[0]));
  data.tasks = data.tasks.filter(t => t.id !== task.id);
  save(data);
  console.log(\`Đã xóa #\${task.id}: \${task.title}\`);
}

const [command, ...args] = process.argv.slice(2);
const commands = { add, list, done, rename, delete: remove };
if (!commands[command]) {
  fail('Cách dùng: node todo.js add "<tên việc>" [--due YYYY-MM-DD] | list | done <số> | rename <số> "<tên mới>" | delete <số>');
}
commands[command](args);
`;

// Dữ liệu việc của nhóm trước buổi họp với khách Minh Phát (việc #5 đã xóa).
const TODOS = {
  nextId: 8,
  tasks: [
    { id: 1, title: 'Đặt phòng họp', done: true, due: null },
    { id: 2, title: 'Gửi lịch demo cho khách', done: false, due: '2026-12-10' },
    { id: 3, title: 'In tài liệu demo', done: false, due: null },
    { id: 4, title: 'Họp khách hàng Minh Phát', done: false, due: '2026-12-12' },
    { id: 6, title: 'Đặt xe đón khách', done: false, due: '2026-12-12' },
    { id: 7, title: 'Chuẩn bị phòng demo', done: true, due: null },
  ],
};
const TODOS_JSON = JSON.stringify(TODOS, null, 2) + '\n';

// Bản agent để lại (chưa commit) sau câu yêu cầu của Nam "Thêm lệnh tìm việc theo tên."
function banAgent(goc) {
  const thay = (s, cu, moi) => {
    if (!s.includes(cu)) throw new Error('Không thấy đoạn cần thay: ' + cu.slice(0, 40));
    return s.replace(cu, moi);
  };
  let s = goc;
  s = thay(s, `  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}`, `  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  console.log(\`[debug] đã đọc \${data.tasks.length} việc\`);
  return data;
}`);
  s = thay(s, `function add(args) {`, `// Tô đậm từ khóa trong tên việc khi in kết quả tìm.
function highlight(title, keyword) {
  const at = title.toLowerCase().indexOf(keyword);
  if (at === -1) return title;
  return title.slice(0, at) + '**' + title.slice(at, at + keyword.length) + '**' + title.slice(at + keyword.length);
}

function add(args) {`);
  s = thay(s, `const [command, ...args] = process.argv.slice(2);`, `function search(args) {
  const keyword = args.join(' ').trim().toLowerCase();
  if (keyword === '') fail('Thiếu từ khóa. Cách dùng: node todo.js search <từ khóa>');
  const data = load();
  const found = data.tasks.filter(t => !t.done && t.title.toLowerCase().includes(keyword));
  if (found.length === 0) {
    console.log('Không tìm thấy việc nào.');
    return;
  }
  for (const t of found.sort((a, b) => a.id - b.id)) console.log(formatLine(t));
}

const [command, ...args] = process.argv.slice(2);`);
  s = thay(s, `const commands = { add, list, done, rename, delete: remove };`,
    `const commands = { add, list, done, rename, delete: remove, search };`);
  s = thay(s, `| delete <số>');`, `| delete <số> | search <từ khóa>');`);
  return s;
}
const TODO_AGENT = banAgent(TODO_GOC);
const AGENT = { 'todo.js': TODO_AGENT };

const COMMITS = [
  { thongDiep: 'Khởi tạo: HOP_DONG.md, .gitignore', ngay: '2026-12-09T16:00:00+07:00',
    tep: { 'HOP_DONG.md': HOP_DONG, '.gitignore': GITIGNORE } },
  { thongDiep: 'App Todo: add, list, done, rename, delete, hạn (25/25 test)', ngay: '2026-12-10T09:00:00+07:00',
    tep: { 'todo.js': TODO_GOC } },
];

// Kết quả node todo.js list của bản trước khi giao, trên dữ liệu TODOS (Nam lưu lại trước khi giao).
function banLuuList() {
  return TODOS.tasks.map(t => `#${t.id} [${t.done ? 'x' : ' '}] ${t.title}${t.due ? ` (hạn ${t.due})` : ''}`).join('\n') + '\n';
}

function git(thuMuc, thamSo, ngay) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Nam', GIT_AUTHOR_EMAIL: 'nam@example.com',
    GIT_COMMITTER_NAME: 'Nam', GIT_COMMITTER_EMAIL: 'nam@example.com', GIT_CONFIG_NOSYSTEM: '1' };
  if (ngay) { env.GIT_AUTHOR_DATE = ngay; env.GIT_COMMITTER_DATE = ngay; }
  // Tắt ký commit cho riêng hai commit dựng sẵn, để mã commit giống nhau trên mọi máy.
  const r = spawnSync('git', ['-c', 'commit.gpgsign=false', ...thamSo], { cwd: thuMuc, env, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${thamSo.join(' ')}: ${r.stderr}`);
  return r.stdout;
}

function ghi(thuMuc, tep, noiDung) {
  const dich = path.join(thuMuc, tep);
  fs.mkdirSync(path.dirname(dich), { recursive: true });
  fs.writeFileSync(dich, noiDung);
}

// Dựng repo. banGoc: true thì không chép thay đổi của agent (bản trước khi giao việc).
function dung(thuMuc, { banGoc = false, inRa = true } = {}) {
  fs.mkdirSync(thuMuc, { recursive: true });
  git(thuMuc, ['init', '-q', '-b', 'main']);
  git(thuMuc, ['config', 'core.autocrlf', 'false']);
  for (const c of COMMITS) {
    for (const [tep, noiDung] of Object.entries(c.tep)) ghi(thuMuc, tep, noiDung);
    git(thuMuc, ['add', '.']);
    git(thuMuc, ['commit', '-q', '-m', c.thongDiep], c.ngay);
  }
  ghi(thuMuc, 'todos.json', TODOS_JSON);
  ghi(path.dirname(thuMuc), 'ban_luu_list.txt', banLuuList());
  if (!banGoc) for (const [tep, noiDung] of Object.entries(AGENT)) ghi(thuMuc, tep, noiDung);
  if (inRa) {
    console.log(`Đã dựng repo ${path.basename(thuMuc)}${banGoc ? ' (bản trước khi giao việc)' : ''}:`);
    console.log(git(thuMuc, ['log', '--oneline']).trimEnd());
    console.log(git(thuMuc, ['status', '--short']).trimEnd());
  }
}

function main() {
  const i = process.argv.indexOf('--dich');
  const thuMuc = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(__dirname, 'todo-vibe');
  if (fs.existsSync(thuMuc)) {
    if (!process.argv.includes('--lam-lai')) {
      console.log(`Thư mục ${thuMuc} đã có. Muốn dựng lại từ đầu (mất mọi thay đổi trong đó) thì chạy thêm --lam-lai.`);
      process.exit(1);
    }
    fs.rmSync(thuMuc, { recursive: true, force: true });
  }
  dung(thuMuc, { banGoc: process.argv.includes('--ban-goc') });
}

if (require.main === module) main();
module.exports = { TODO_GOC, TODO_AGENT, AGENT, HOP_DONG, TODOS, COMMITS, banLuuList, dung };
