const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function load() {
  if (!fs.existsSync(DATA_FILE)) return { nextId: 1, tasks: [] };
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  console.log(`[debug] đã đọc ${data.tasks.length} việc`);
  return data;
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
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
  if (!/^\d+$/.test(text || '')) fail(`Số việc không hợp lệ: "${text || ''}".`);
  return Number(text);
}

function isRealDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function findTask(data, id) {
  const task = data.tasks.find(t => t.id === id);
  if (!task) fail(`Không có việc #${id}.`);
  return task;
}

function formatLine(t) {
  return `#${t.id} [${t.done ? 'x' : ' '}] ${t.title}${t.due ? ` (hạn ${t.due})` : ''}`;
}

// Tô đậm từ khóa trong tên việc khi in kết quả tìm.
function highlight(title, keyword) {
  const at = title.toLowerCase().indexOf(keyword);
  if (at === -1) return title;
  return title.slice(0, at) + '**' + title.slice(at, at + keyword.length) + '**' + title.slice(at + keyword.length);
}

function add(args) {
  let due = null;
  const words = [...args];
  const at = words.indexOf('--due');
  if (at !== -1) {
    due = words[at + 1];
    if (due === undefined) fail('Thiếu ngày sau --due (dạng YYYY-MM-DD).');
    if (!isRealDate(due)) fail(`Ngày hạn không hợp lệ: "${due}" (dạng YYYY-MM-DD, phải là ngày có thật).`);
    words.splice(at, 2);
  }
  const title = cleanTitle(words.join(' '));
  const data = load();
  const task = { id: data.nextId, title, done: false, due };
  data.tasks.push(task);
  data.nextId += 1;
  save(data);
  console.log(`Đã thêm #${task.id}: ${task.title}`);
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
  console.log(`Đã xong #${task.id}: ${task.title}`);
}

function rename(args) {
  const id = parseId(args[0]);
  const title = cleanTitle(args.slice(1).join(' '));
  const data = load();
  const task = findTask(data, id);
  task.title = title;
  save(data);
  console.log(`Đã đổi tên #${task.id}: ${task.title}`);
}

function remove(args) {
  const data = load();
  const task = findTask(data, parseId(args[0]));
  data.tasks = data.tasks.filter(t => t.id !== task.id);
  save(data);
  console.log(`Đã xóa #${task.id}: ${task.title}`);
}

function search(args) {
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

const [command, ...args] = process.argv.slice(2);
const commands = { add, list, done, rename, delete: remove, search };
if (!commands[command]) {
  fail('Cách dùng: node todo.js add "<tên việc>" [--due YYYY-MM-DD] | list | done <số> | rename <số> "<tên mới>" | delete <số> | search <từ khóa>');
}
commands[command](args);
