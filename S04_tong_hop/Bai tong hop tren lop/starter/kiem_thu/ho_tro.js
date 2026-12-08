// Hàm dùng chung cho bộ test lệnh search. Không sửa tệp này.
// Mỗi test chạy app trên một bản sao tạm có dữ liệu cố định, nên todos.json của bạn không bị đụng tới.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const APP_DIR = path.resolve(process.env.TODO_APP_DIR || process.cwd());
const THU_MUC_TAM = [];
process.on('exit', () => {
  for (const d of THU_MUC_TAM) fs.rmSync(d, { recursive: true, force: true });
});
const DONG_VIEC = /^#\d+ \[( |x)\] /;

// Dữ liệu cố định của bộ test: sáu việc của nhóm, việc #5 đã xóa.
const DU_LIEU = {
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

// Bản sao tạm: chỉ chép todo.js, ghi dữ liệu cố định. Trả về thư mục app trong bản sao.
function banSao() {
  const tep = path.join(APP_DIR, 'todo.js');
  if (!fs.existsSync(tep)) {
    throw new Error(`Không thấy todo.js trong ${APP_DIR}. Chạy lệnh test từ thư mục app (todo-vibe).`);
  }
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-s04-'));
  THU_MUC_TAM.push(goc);
  fs.copyFileSync(tep, path.join(goc, 'todo.js'));
  fs.writeFileSync(path.join(goc, 'todos.json'), JSON.stringify(DU_LIEU, null, 2) + '\n');
  return goc;
}

function trichLenh(args) {
  return 'node todo.js ' + args.map(a => (a === '' || /\s/.test(a) ? `"${a}"` : a)).join(' ');
}

function chay(app, args) {
  const kq = spawnSync(process.execPath, [path.join(app, 'todo.js'), ...args], {
    cwd: app, encoding: 'utf8', timeout: 10000,
  });
  const ra = (kq.stdout || '').replace(/\r/g, '').trim();
  return { lenh: trichLenh(args), ma: kq.status, ra, loi: (kq.stderr || '').trim(), dongViec: ra.split('\n').filter(d => DONG_VIEC.test(d)) };
}

function moTa(dong) {
  return dong.length === 0 ? '(không có dòng việc nào)' : dong.join(' | ');
}

function inKetQua(kq) {
  const phan = [`$ ${kq.lenh}`, `mã thoát ${kq.ma}`];
  if (kq.ra) phan.push(`in ra: ${kq.ra.split('\n').slice(0, 4).join(' / ')}`);
  if (kq.loi) phan.push(`lỗi: ${kq.loi.split(/\r?\n/).filter(Boolean).slice(0, 2).join(' / ')}`);
  return phan.join('; ');
}

// Lệnh phải chạy được (mã thoát 0) và in đúng các dòng việc mong đợi, đúng thứ tự.
function phaiRaViec(args, mongDoi) {
  const app = banSao();
  const kq = chay(app, args);
  if (kq.ma !== 0) throw new Error(`lệnh phải chạy được (mã thoát 0). ${inKetQua(kq)}`);
  if (moTa(kq.dongViec) !== moTa(mongDoi)) {
    throw new Error(`mong đợi ${moTa(mongDoi)}; thực tế ${moTa(kq.dongViec)}. ${inKetQua(kq)}`);
  }
  return kq;
}

module.exports = { banSao, chay, inKetQua, moTa, phaiRaViec };
