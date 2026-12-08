// Cách in kết quả test: mỗi test một dòng ok / not ok, kèm lý do khi chưa qua (chép từ bộ test lab Session 02). Không sửa tệp này.
function soThuTu(ten) {
  const m = /^(\d+)\.(\d+)/.exec(ten);
  return m ? Number(m[1]) * 100 + Number(m[2]) : 9999;
}

function lyDo(loi) {
  let e = loi;
  while (e && e.cause) e = e.cause;
  const chu = (e && e.message) || String(loi);
  return chu.replace(/\s*\n\s*/g, ' ').trim();
}

export default async function* baoCao(nguon) {
  const ketQua = [];
  for await (const su of nguon) {
    if (su.type !== 'test:pass' && su.type !== 'test:fail') continue;
    if (su.data.nesting !== 0 || su.data.details?.type === 'suite') continue;
    ketQua.push({ ten: su.data.name, qua: su.type === 'test:pass', lyDo: su.type === 'test:fail' ? lyDo(su.data.details.error) : '' });
  }
  ketQua.sort((a, b) => soThuTu(a.ten) - soThuTu(b.ten));
  let so = 0;
  for (const k of ketQua) {
    so += 1;
    yield `${k.qua ? 'ok' : 'not ok'} ${so} - ${k.ten}\n`;
    if (!k.qua) yield `    lý do: ${k.lyDo}\n`;
  }
  const qua = ketQua.filter(k => k.qua).length;
  yield `# tests ${ketQua.length}\n# pass ${qua}\n# fail ${ketQua.length - qua}\n`;
}
