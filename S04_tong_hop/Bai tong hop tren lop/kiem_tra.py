"""Bài tổng hợp tại lớp Session 04 (AIDD) - tự kiểm bài làm.

Chạy trong thư mục bài:   python kiem_tra.py                 (kiểm thư mục starter)
Kiểm thư mục ở chỗ khác:  python kiem_tra.py duong/dan/starter
Thư mục được kiểm chứa nhan_ban_giao.md, yeu_cau.md và repo todo-vibe.
Cần Python 3.10 trở lên, Node 22, git trong PATH.
"""
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

DAY = Path(__file__).resolve().parent
STARTER_GOC = DAY / "starter"            # bản phát: tao_repo.js, kiem_thu
TAO_REPO = STARTER_GOC / "tao_repo.js"
KIEM_THU = STARTER_GOC / "kiem_thu"

# Hai commit có sẵn của Nam (tác giả và ngày giờ cố định nên mã commit cố định).
COMMIT_1 = "65e23d2"
COMMIT_2 = "179a1ea"
PHAN = ["Mục tiêu", "Bối cảnh", "Ràng buộc", "Tiêu chí hoàn thành"]
CHUNG_CHUNG = ["cẩn thận", "linh tinh", "cho đẹp", "đúng ý", "hợp lý", "tối ưu", "dễ nhìn"]
THONG_DIEP_KHONG_KHOP = 'Không có việc nào khớp "{}".'


def nfc(s):
    return unicodedata.normalize("NFC", s) if isinstance(s, str) else s


def thuong(s):
    return nfc(s).lower()


def chay(lenh, cwd, gioi_han=60):
    env = dict(os.environ, NO_COLOR="1", FORCE_COLOR="0", PYTHONIOENCODING="utf-8")
    try:
        r = subprocess.run(lenh, cwd=str(cwd), env=env, capture_output=True, stdin=subprocess.DEVNULL,
                           encoding="utf-8", errors="replace", timeout=gioi_han)
        return r.returncode, ((r.stdout or "") + (r.stderr or "")).replace("\r", "")
    except subprocess.TimeoutExpired:
        return -1, "Hết thời gian chờ."
    except (FileNotFoundError, OSError) as e:
        return -2, str(e)


def git(repo, *thamso):
    return chay(["git", "-c", "core.quotepath=false", *thamso], repo)


def doc_tep(p):
    try:
        return nfc(Path(p).read_text(encoding="utf-8-sig")).replace("\r\n", "\n")
    except (FileNotFoundError, UnicodeDecodeError):
        return None


def tach_muc(nguon):
    """Tách tệp markdown theo tiêu đề ##. Trả về (dict tên -> nội dung, danh sách tên theo thứ tự)."""
    muc, thu_tu, ten = {}, [], None
    for dong in (nguon or "").split("\n"):
        m = re.match(r"^##\s+(.+?)\s*$", dong)
        if m:
            ten = m.group(1).strip()
            thu_tu.append(ten)
            muc.setdefault(ten, "")
        elif ten is not None:
            muc[ten] += dong + "\n"
    return muc, thu_tu


def trong_backtick(s):
    return [x for x in re.findall(r"`([^`]*)`", s)]


# ---------- Tiêu chí hoàn thành dạng checklist ----------

def doc_tieu_chi(noi_dung):
    """Mỗi dòng '- [ ] `lệnh` ...' là một tiêu chí. Trả về danh sách dict (có 'loi' nếu sai dạng)."""
    ds = []
    for dong in (noi_dung or "").split("\n"):
        m = re.match(r"^\s*[-*]\s*\[[ xX]\]\s*(.*)$", dong)
        if not m:
            continue
        than = m.group(1)
        kq = {"dong": dong.strip()}
        span = trong_backtick(than)
        if not span:
            kq["loi"] = "không có lệnh trong cặp dấu `"
            ds.append(kq)
            continue
        lenh = span[0].strip()
        kq["lenh"] = lenh
        sau = than.split("`" + span[0] + "`", 1)[1]
        con = trong_backtick(sau)
        chu = thuong(re.sub(r"`[^`]*`", " ", sau))
        if not re.match(r"^(node|git|npm)\s", lenh + " "):
            kq["loi"] = "lệnh phải bắt đầu bằng node, git hoặc npm"
        elif re.search(r"[|<>;&]", lenh):
            kq["loi"] = "lệnh không được dùng | > < ; &"
        m_ma = re.search(r"mã thoát\s*(\d+)", chu)
        if m_ma:
            kq["ma"] = int(m_ma.group(1))
        if "không in gì" in chu:
            kq["kieu"] = "rong"
        elif "giống hệt" in chu:
            kq["kieu"], kq["tep"] = "tep", (con[0].strip() if con else "")
            if not con:
                kq.setdefault("loi", "sau \"giống hệt\" cần tên tệp trong cặp dấu `")
        elif "in đúng" in chu:
            kq["kieu"], kq["dung"] = "dung", (con[0] if con else "")
            if not con:
                kq.setdefault("loi", "sau \"in đúng\" cần nội dung trong cặp dấu `")
        elif "có dòng" in chu:
            kq["kieu"], kq["cac_dong"] = "dong", con
            if not con:
                kq.setdefault("loi", "sau \"có dòng\" cần ít nhất một dòng trong cặp dấu `")
        elif "ma" not in kq:
            kq.setdefault("loi", "chưa có kết quả mong đợi (có dòng, in đúng, giống hệt, không in gì hoặc mã thoát)")
        ds.append(kq)
    return ds


def tach_lenh(lenh):
    try:
        return shlex.split(lenh.replace("\\", "/"))
    except ValueError:
        return lenh.split()


def cac_dong(s):
    d = [x.strip() for x in nfc(s).split("\n")]
    while d and d[-1] == "":
        d.pop()
    while d and d[0] == "":
        d.pop(0)
    return d


def chay_tieu_chi(tc, repo):
    """Chạy một tiêu chí trong thư mục repo. Trả về (đạt, mô tả kết quả)."""
    if "loi" in tc:
        return False, "sai dạng: " + tc["loi"]
    tok = tach_lenh(tc["lenh"])
    exe = shutil.which(tok[0])
    if not exe:
        return False, f"không thấy {tok[0]}"
    ma, ra = chay([exe, *tok[1:]], repo)
    d = cac_dong(ra)
    ly_do = []
    if "ma" in tc and ma != tc["ma"]:
        ly_do.append(f"mã thoát {ma}, mong đợi {tc['ma']}")
    k = tc.get("kieu")
    if k == "rong" and d:
        ly_do.append("có in ra: " + " / ".join(d[:2]))
    elif k == "dung" and "\n".join(d) != nfc(tc["dung"]).strip():
        ly_do.append("in ra: " + (" / ".join(d[:3]) or "(không gì)"))
    elif k == "tep":
        noi = doc_tep(Path(repo, tc["tep"].replace("\\", "/")))
        if noi is None:
            ly_do.append(f"không mở được tệp {tc['tep']} (đường dẫn tính từ thư mục todo-vibe)")
        elif d != cac_dong(noi):
            khac = next((f"dòng {i + 1}: \"{a}\" khác \"{b}\"" for i, (a, b) in enumerate(zip(d, cac_dong(noi))) if a != b),
                        f"{len(d)} dòng, tệp có {len(cac_dong(noi))} dòng")
            ly_do.append("khác tệp: " + khac)
    elif k == "dong":
        thieu = [x for x in tc["cac_dong"] if nfc(x).strip() not in d]
        if thieu:
            ly_do.append("không có dòng " + "; ".join(f"\"{x.strip()}\"" for x in thieu[:2]))
    return not ly_do, "; ".join(ly_do)


def dung_ban(thu_muc, ban_goc=False):
    """Dựng todo-vibe sạch (bản agent hoặc bản trước khi giao) cùng kiem_thu, ban_luu_list.txt trong thu_muc."""
    lenh = ["node", str(TAO_REPO), "--dich", str(Path(thu_muc, "todo-vibe"))]
    if ban_goc:
        lenh.append("--ban-goc")
    ma, ra = chay(lenh, DAY)
    if ma != 0:
        raise RuntimeError("Không dựng được repo thử: " + ra)
    shutil.copytree(KIEM_THU, Path(thu_muc, "kiem_thu"))
    return Path(thu_muc, "todo-vibe")


def la_lenh(tc, *dau):
    tok = [t.replace("\\", "/") for t in tach_lenh(tc.get("lenh", ""))]
    return tok[:len(dau)] == list(dau), tok


def la_kiem_thu(tc):
    tok = [t.replace("\\", "/") for t in tach_lenh(tc.get("lenh", ""))]
    return len(tok) >= 2 and tok[0] == "node" and tok[1].endswith("kiem_thu/chay.js")


def la_search(tc):
    ok, tok = la_lenh(tc, "node", "todo.js", "search")
    return ok, " ".join(tok[3:])


def mong_doi(tc):
    if tc.get("kieu") == "dong":
        return [nfc(x).strip() for x in tc["cac_dong"]]
    if tc.get("kieu") == "dung":
        return cac_dong(tc["dung"])
    return []


# ---------- Bảng bằng chứng ----------

def doc_bang(noi_dung):
    """Các hàng của bảng markdown (bỏ hàng tiêu đề và hàng ---). Mỗi hàng là danh sách ô."""
    hang = []
    for dong in (noi_dung or "").split("\n"):
        s = dong.strip()
        if not s.startswith("|"):
            continue
        o = [x.strip() for x in s.strip("|").split("|")]
        if all(re.fullmatch(r":?-{2,}:?", x) for x in o if x):
            continue
        hang.append(o)
    return hang[1:] if hang else []


def nguon_cua(o):
    t = thuong(o).replace("`", "")
    if t.startswith("test"):
        return "Test"
    if t.startswith("diff"):
        return "Diff"
    if t.startswith("chạy"):
        return "Chạy ứng dụng"
    return None


class BaiKiem:
    def __init__(self, tieu_de, loi_ket="Mọi mục đều đạt. Giảng viên còn chấm thêm bằng một bộ kiểm tra không công bố."):
        self.ds = []
        self.loi_ket = loi_ket
        print(tieu_de)

    def muc(self, ten, dat, chi_tiet=""):
        self.ds.append((ten, bool(dat)))
        print(f"  {'Đạt     ' if dat else 'Chưa đạt'}  {ten}")
        if not dat and chi_tiet:
            for dong in chi_tiet.splitlines():
                print(f"            {dong}")
        return bool(dat)

    def nhom(self, ten):
        print(ten)

    def ket_luan(self):
        dat = sum(1 for _, d in self.ds if d)
        print(f"Kết quả: {dat}/{len(self.ds)} mục đạt.")
        if dat == len(self.ds) and self.loi_ket:
            print(self.loi_ket)
        return 0 if dat == len(self.ds) else 1


def so_test_that(repo):
    """Chạy bộ test của người soạn trên repo; trả về (tests, fail) hoặc None."""
    ma, ra = chay(["node", str(Path(repo, "..", "kiem_thu", "chay.js"))], repo, gioi_han=120)
    t = re.findall(r"^# tests (\d+)", ra, flags=re.M)
    f = re.findall(r"^# fail (\d+)", ra, flags=re.M)
    return (int(t[-1]), int(f[-1])) if t and f else None


def kiem_nhan_ban_giao(k, bai, so_that):
    k.nhom("Phần 1. Nhận bàn giao (nhan_ban_giao.md)")
    nguon = doc_tep(Path(bai, "nhan_ban_giao.md"))
    if nguon is None:
        k.muc("Có tệp nhan_ban_giao.md (UTF-8)", False, f"Không mở được {Path(bai, 'nhan_ban_giao.md')}.")
        return
    muc, _ = tach_muc(nguon)
    qd = re.findall(r"Quyết định:[ \t]*(.*)", muc.get("Quyết định", ""))
    qd = thuong(qd[0]).strip(" *_`.") if qd else ""
    k.muc("Dòng \"Quyết định:\" ghi Nhận hoặc Trả lại, và quyết định khớp bằng chứng", qd.startswith("trả lại"),
          f"Đang ghi: \"{qd}\"." if qd else "Chưa điền dòng Quyết định.")
    hang = doc_bang(muc.get("Bằng chứng", ""))
    theo = {}
    for o in hang:
        if len(o) >= 3 and nguon_cua(o[0]):
            theo.setdefault(nguon_cua(o[0]), []).append(o)
    def co_lenh(o):
        return any(re.match(r"^(node|git|npm)\s", x.strip() + " ") for x in trong_backtick(o[1]))
    thieu = [n for n in ("Test", "Diff", "Chạy ứng dụng")
             if not any(co_lenh(o) and o[2].strip() for o in theo.get(n, []))]
    k.muc("Bảng bằng chứng đủ ba nguồn Test, Diff, Chạy ứng dụng; mỗi dòng có lệnh đã chạy (trong dấu `) và kết quả thấy",
          not thieu, "Nguồn còn thiếu lệnh hoặc kết quả: " + ", ".join(thieu))
    t_test = " ".join(thuong(" ".join(o)) for o in theo.get("Test", []) if "kiem_thu/chay.js" in o[1].replace("\\", "/"))
    if so_that is None:
        k.muc("Dòng Test ghi đúng số test đã chạy và số test lỗi của bộ test trên bản agent", False, "Không chạy được bộ test.")
    else:
        t, f = so_that
        dung_so = re.search(rf"tests?\W{{0,3}}{t}\b", t_test) and re.search(rf"fail\W{{0,3}}{f}\b", t_test)
        k.muc("Dòng Test ghi đúng số test đã chạy và số test lỗi của bộ test trên bản agent (chép từ dòng # tests, # fail)",
              bool(dung_so), "Dòng Test cần lệnh node ../kiem_thu/chay.js và hai số chép từ kết quả chạy thật.")
    d_diff = [o for o in theo.get("Diff", []) if any(x.strip().startswith("git ") for x in trong_backtick(o[1]))]
    k.muc("Dòng Diff (lệnh git) chỉ ra phần agent thêm mà không ai yêu cầu, không chương trình nào dùng tới",
          any("highlight" in thuong(" ".join(o)) for o in d_diff),
          "Đọc lại từng khối + trong diff: khối nào không phục vụ lệnh search, không được gọi ở đâu?")
    d_chay = [o for o in theo.get("Chạy ứng dụng", []) if any("todo.js list" in x for x in trong_backtick(o[1]))]
    k.muc("Dòng Chạy ứng dụng chạy lại lệnh cũ (list) và ghi điều khác với bản lưu",
          any(("debug" in thuong(" ".join(o)) or "đã đọc" in thuong(" ".join(o))) for o in d_chay),
          "Chạy lệnh cũ người dùng vẫn chạy, so với ban_luu_list.txt, ghi dòng khác.")


def kiem_repo(k, repo, noi_agent):
    k.nhom("Repo todo-vibe (không sửa, không commit bản của agent)")
    code, top = git(repo, "rev-parse", "--show-toplevel")
    if not k.muc("todo-vibe là một repo git", code == 0 and Path(top.strip()).resolve() == Path(repo).resolve(),
                 f"Không thấy repo git ở {repo}."):
        return
    _, log = git(repo, "log", "--format=%h %s")
    ma = [d.split(" ", 1)[0] for d in log.strip().splitlines() if d.strip()]
    k.muc("Lịch sử còn đúng hai commit của Nam (chưa commit bản của agent)", ma == [COMMIT_2, COMMIT_1],
          "git log --oneline hiện tại:\n" + log.strip())
    _, st = git(repo, "status", "--short", "--untracked-files=no")
    doi = sorted(d[3:].strip() for d in st.splitlines() if d.strip())
    noi = doc_tep(Path(repo, "todo.js"))
    k.muc("Thay đổi chưa commit của agent còn nguyên (chỉ todo.js đổi, đúng bản agent để lại)",
          doi == ["todo.js"] and noi is not None and noi == noi_agent,
          "Tệp đang đổi: " + (", ".join(doi) or "(không tệp nào)") +
          ". Bài này chỉ quyết định nhận hay trả lại, không sửa mã của agent. Làm lại: node tao_repo.js --lam-lai trong starter.")


def kiem_yeu_cau(k, bai, goc, agent, hop_dong):
    k.nhom("Phần 2. Yêu cầu theo khung bốn phần (yeu_cau.md)")
    nguon = doc_tep(Path(bai, "yeu_cau.md"))
    if nguon is None:
        k.muc("Có tệp yeu_cau.md (UTF-8)", False, f"Không mở được {Path(bai, 'yeu_cau.md')}.")
        return []
    muc, thu_tu = tach_muc(nguon)
    noi = lambda p: muc.get(p, "").strip()
    co = [t for t in thu_tu if t in PHAN]
    k.muc("Đủ bốn mục Mục tiêu, Bối cảnh, Ràng buộc, Tiêu chí hoàn thành, đúng thứ tự, mục nào cũng có nội dung",
          co == PHAN and all(noi(p) for p in PHAN),
          "Mục đang có: " + (", ".join(thu_tu) or "(không có)") + ". Mục trống: " + (", ".join(p for p in PHAN if not noi(p)) or "không"))
    tu = lambda s: re.split(r"[\s,.;:()\"'`]+", thuong(s))
    k.muc("Mục tiêu có vế \"để ...\" (làm gì, để làm gì)", "để" in tu(noi("Mục tiêu")), "Mục tiêu chưa có lý do.")
    bon = thuong("\n".join(noi(p) for p in PHAN))
    k.muc("Yêu cầu nói rõ cách tìm của chị Linh: không phân biệt dấu, không phân biệt chữ hoa, có cả việc đã xong",
          "dấu" in bon and "hoa" in bon and "đã xong" in bon, "Xem lại câu trả lời của chị Linh về cách gõ và việc đã xong.")
    bc = thuong(noi("Bối cảnh"))
    k.muc("Bối cảnh nói điều agent không đọc được trong repo: kết quả list được gửi nguyên văn vào nhóm chat",
          "nhóm chat" in bc, "Agent không thấy nhóm chat, cũng không biết ai đọc kết quả list.")
    k.muc("Bối cảnh hoặc Ràng buộc nói bộ test của người soạn nằm ở ../kiem_thu (ngoài thư mục agent làm việc)",
          "kiem_thu" in bc + thuong(noi("Ràng buộc")), "")
    rb = thuong(noi("Ràng buộc"))
    k.muc("Ràng buộc gọi tên tệp: chỉ sửa todo.js, không sửa HOP_DONG.md", "chỉ sửa" in rb and "todo.js" in rb and "hop_dong.md" in rb, "")
    k.muc("Ràng buộc chặn loại mã thừa mà Phần 1 tìm thấy trong bản agent",
          any(x in rb for x in ("console.log", "thừa", "không dùng", "gỡ lỗi", "debug")), "")
    con = [c for c in CHUNG_CHUNG if c in thuong(nguon)]
    k.muc("Không còn câu dặn chung chung và đã xóa bản nháp", not con and "bản nháp" not in thuong(nguon),
          ("Còn: " + ", ".join(con)) if con else "Còn dòng bản nháp của Nam.")

    tc = doc_tieu_chi(noi("Tiêu chí hoàn thành"))
    sai = [t for t in tc if "loi" in t]
    k.muc("Tiêu chí hoàn thành là checklist từ 4 dòng \"- [ ]\", mỗi dòng một lệnh trong dấu ` kèm kết quả mong đợi đúng dạng",
          len(tc) >= 4 and not sai,
          f"{len(tc)} dòng checklist." + "".join(f"\n{t['dong'][:70]}: {t['loi']}" for t in sai[:3]))
    tot = [t for t in tc if "loi" not in t]

    def chay_tren(repo, ds):
        return [(t, *chay_tieu_chi(t, repo)) for t in ds]

    tc_kt = [t for t in tot if la_kiem_thu(t) and "# fail 0" in mong_doi(t)]
    k.muc("Có tiêu chí chạy bộ test của người soạn: node ../kiem_thu/chay.js có dòng # fail 0", bool(tc_kt), "")
    tc_list = [t for t in tot if la_lenh(t, "node", "todo.js", "list")[0] and len(la_lenh(t, "node")[1]) == 3
               and t.get("kieu") == "tep" and t.get("tep", "").replace("\\", "/").endswith("ban_luu_list.txt")]
    kq_list = chay_tren(goc, tc_list)
    k.muc("Có tiêu chí lệnh cũ node todo.js list giống hệt tệp bản lưu ../ban_luu_list.txt, và tiêu chí đó đạt trên bản trước khi giao",
          any(d for _, d, _ in kq_list),
          "; ".join(m for _, _, m in kq_list) or "Chưa có tiêu chí so lệnh list với bản lưu.")
    _, ra_list = chay(["node", "todo.js", "list"], goc)
    dong_list = set(cac_dong(ra_list))
    tc_s = [t for t in tot if la_search(t)[0] and mong_doi(t)]
    khong_dau = [t for t in tc_s if la_search(t)[1] and la_search(t)[1].isascii()
                 and any(not x.isascii() and x in dong_list for x in mong_doi(t))]
    kq_s = chay_tren(goc, khong_dau)
    hop_le = [t for (t, d, _) in kq_s if not d and all(x in dong_list for x in mong_doi(t))]
    k.muc("Có tiêu chí node todo.js search với từ khóa gõ không dấu, dòng mong đợi là dòng việc có dấu như list in ra "
          "(tiêu chí này chưa đạt trên bản trước khi giao)", bool(hop_le),
          "Ví dụ dòng mong đợi phải chép đúng một dòng của node todo.js list." if not khong_dau else
          "Dòng mong đợi phải là dòng việc như list in ra, và tiêu chí phải chưa đạt khi chưa có lệnh search.")
    tc_kk = [t for t in tot if la_search(t)[0] and la_search(t)[1]
             and THONG_DIEP_KHONG_KHOP.format(la_search(t)[1]) in mong_doi(t)]
    k.muc("Có tiêu chí cho trường hợp không có việc nào khớp, kèm đúng thông điệp chị Linh muốn", bool(tc_kk),
          "Thông điệp ghi đúng từng ký tự, từ khóa trong ngoặc kép là từ đã gõ sau search.")
    tc_git = [t for t in tot if la_lenh(t, "git")[0]]
    kq_a = chay_tren(agent, tc_git)
    kq_b = chay_tren(hop_dong, tc_git)
    bat = [t for (t, da, _), (_, db, _) in zip(kq_a, kq_b) if da and not db]
    k.muc("Có tiêu chí bằng git cho thấy chỉ todo.js đổi: đạt khi agent chỉ sửa todo.js, chưa đạt khi agent sửa cả HOP_DONG.md",
          bool(bat), "Tiêu chí git của bạn: " + ("; ".join(t["lenh"] for t in tc_git) or "(không có)"))
    kq_ag = chay_tren(agent, tot)
    k.muc("Bộ tiêu chí bắt được bản agent đã giao (ít nhất một tiêu chí chưa đạt trên bản đó)",
          bool(tot) and any(not d for _, d, _ in kq_ag), "Mọi tiêu chí đều đạt trên bản agent đã giao.")
    return tot


def main():
    for luong in (sys.stdout, sys.stderr):
        try:
            luong.reconfigure(encoding="utf-8")
        except Exception:
            pass
    for cong_cu in ("git", "node"):
        if not shutil.which(cong_cu):
            print(f"Không thấy {cong_cu} trong PATH. Cài {cong_cu} rồi chạy lại.")
            return 2
    bai = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else STARTER_GOC
    repo = bai / "todo-vibe"
    if not bai.is_dir():
        print(f"Không thấy thư mục {bai}.")
        return 2
    k = BaiKiem(f"Bài tổng hợp tại lớp Session 04 - kiểm {bai}")
    with tempfile.TemporaryDirectory(prefix="aidd_s04_") as tmp:
        goc = dung_ban(Path(tmp, "goc"), ban_goc=True)
        agent = dung_ban(Path(tmp, "agent"))
        hop_dong = dung_ban(Path(tmp, "hop_dong"))
        p = Path(hop_dong, "HOP_DONG.md")
        p.write_text(p.read_text(encoding="utf-8") + "\n| `search <từ khóa>` | Tìm việc theo tên | Mỗi việc một dòng |\n",
                     encoding="utf-8")
        noi_agent = doc_tep(Path(agent, "todo.js"))
        kiem_nhan_ban_giao(k, bai, so_test_that(agent))
        if repo.is_dir():
            kiem_repo(k, repo, noi_agent)
        else:
            k.muc("todo-vibe là một repo git", False, f"Không thấy thư mục {repo}.")
        kiem_yeu_cau(k, bai, goc, agent, hop_dong)
    return k.ket_luan()


if __name__ == "__main__":
    sys.exit(main())
