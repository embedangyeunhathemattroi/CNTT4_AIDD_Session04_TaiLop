// Chạy bộ test lệnh search do người soạn viết sẵn. Không sửa tệp này.
//
//   node ../kiem_thu/chay.js        (đứng trong todo-vibe)
//
// Mặc định test thư mục đang đứng. Test thư mục khác: node chay.js <thư mục app>
const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const app = path.resolve(process.argv[2] || process.cwd());
console.log(`Bộ test lệnh search (6 test); thư mục app: ${app}`);
if (!fs.existsSync(path.join(app, 'todo.js'))) {
  console.log('Chưa có todo.js trong thư mục này: mọi test sẽ chưa qua. Kiểm lại thư mục đang đứng (lệnh pwd).');
}
const kq = spawnSync(process.execPath, [
  '--test', '--test-concurrency=1',
  `--test-reporter=${pathToFileURL(path.join(__dirname, 'bao_cao.mjs')).href}`,
  path.join(__dirname, 'search.test.js'),
], { env: { ...process.env, TODO_APP_DIR: app }, stdio: 'inherit' });
process.exit(kq.status === null ? 1 : kq.status);
