import os
import re
import copy
import datetime
from typing import Dict, List, Tuple, Optional, Any
from docx import Document
from docx.shared import RGBColor
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


# ---------------------------------------------------------------------------
# Formatting helpers
# ---------------------------------------------------------------------------

def parse_vn_date(date_str: str) -> Optional[datetime.date]:
    if not date_str:
        return None
    s = date_str.strip()
    m = re.match(r"^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$", s)
    if not m:
        return None
    d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
    try:
        return datetime.date(y, mo, d)
    except ValueError:
        return None


def fmt_date(dt: Optional[datetime.date], fallback: str = "") -> str:
    if not dt:
        return fallback
    return f"{dt.day:02d}/{dt.month:02d}/{dt.year:04d}"


def date_parts(date_str: str) -> Tuple[str, str, str]:
    dt = parse_vn_date(date_str)
    if dt:
        return f"{dt.day:02d}", f"{dt.month:02d}", f"{dt.year:04d}"
    now = datetime.date.today()
    return f"{now.day:02d}", f"{now.month:02d}", f"{now.year:04d}"


def parse_money_int(money_str: str) -> Optional[int]:
    if not money_str:
        return None
    digits = re.sub(r"[^\d]", "", str(money_str))
    if not digits:
        return None
    return int(digits)


def fmt_money_dot(val: int) -> str:
    return f"{val:,}".replace(",", ".")


def fmt_money_comma(val: int) -> str:
    return f"{val:,}"


def sanitize_filename(name: str) -> str:
    cleaned = re.sub(r'[<>:"/\\|?*]+', " ", name or "").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned or "Ho_So"


def is_red_run(run) -> bool:
    if run.font.color and run.font.color.rgb:
        rgb = str(run.font.color.rgb).upper()
        if len(rgb) == 6:
            r, g, b = int(rgb[0:2], 16), int(rgb[2:4], 16), int(rgb[4:6], 16)
            if r >= 180 and g <= 70 and b <= 70:
                return True
    return False


# ---------------------------------------------------------------------------
# Surgical run-level span replacement with exact formatting preservation
# and optional YELLOW highlight + red->black cleanup
# ---------------------------------------------------------------------------

def _clone_rpr(src_run):
    rpr = src_run._r.find(qn("w:rPr"))
    return copy.deepcopy(rpr) if rpr is not None else None


def _make_run_element(text: str, rpr_elem=None, highlight_yellow: bool = False, force_black: bool = False):
    r = OxmlElement("w:r")
    rpr = copy.deepcopy(rpr_elem) if rpr_elem is not None else OxmlElement("w:rPr")
    if force_black:
        for old_c in rpr.findall(qn("w:color")):
            rpr.remove(old_c)
        c = OxmlElement("w:color")
        c.set(qn("w:val"), "000000")
        rpr.append(c)
    if highlight_yellow:
        for old_h in rpr.findall(qn("w:highlight")):
            rpr.remove(old_h)
        h = OxmlElement("w:highlight")
        h.set(qn("w:val"), "yellow")
        rpr.append(h)
    r.append(rpr)
    t = OxmlElement("w:t")
    if text.startswith(" ") or text.endswith(" ") or "  " in text:
        t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    t.text = text
    r.append(t)
    return r


def replace_spans_in_paragraph(
    paragraph,
    spans: List[Tuple[int, int, str]],
    highlight: bool = True,
    clear_red: bool = True,
) -> int:
    """
    Replace character spans [(start, end, replacement), ...] in paragraph.runs.
    Preserves all surrounding runs, tabs, styles, smartTags, and exact font settings.
    Highlights ONLY the replaced text in YELLOW if highlight=True.
    """
    if not spans:
        return 0
    runs = paragraph.runs
    if not runs:
        return 0

    # Sort descending so right-most edits never shift left indices
    spans_sorted = sorted(spans, key=lambda x: x[0], reverse=True)
    replaced_count = 0

    for start, end, replacement in spans_sorted:
        runs = paragraph.runs
        full_text = "".join(r.text for r in runs)
        if start < 0 or end > len(full_text) or start > end:
            continue

        # Map char offsets to runs
        boundaries = []
        pos = 0
        for idx, r in enumerate(runs):
            length = len(r.text)
            boundaries.append((pos, pos + length, idx))
            pos += length

        if start == end:
            # Insertion at position `start`
            target_idx = len(runs) - 1
            local_off = len(runs[-1].text)
            for b_start, b_end, idx in boundaries:
                if b_start <= start <= b_end:
                    target_idx = idx
                    local_off = start - b_start
                    break
            target_run = runs[target_idx]
            prefix = target_run.text[:local_off]
            suffix = target_run.text[local_off:]
            rpr = _clone_rpr(target_run)
            target_run.text = prefix
            new_el = _make_run_element(replacement, rpr, highlight_yellow=highlight, force_black=clear_red)
            target_run._r.addnext(new_el)
            if suffix:
                suf_el = _make_run_element(suffix, rpr, highlight_yellow=False, force_black=False)
                new_el.addnext(suf_el)
            replaced_count += 1
            continue

        # Find first and last overlapping runs
        first_idx = None
        last_idx = None
        first_off = 0
        last_off = 0
        for b_start, b_end, idx in boundaries:
            if b_end <= start:
                continue
            if b_start >= end:
                break
            if first_idx is None:
                first_idx = idx
                first_off = start - b_start
            last_idx = idx
            last_off = end - b_start

        if first_idx is None or last_idx is None:
            continue

        first_run = runs[first_idx]
        last_run = runs[last_idx]
        first_rpr = _clone_rpr(first_run)
        last_rpr = _clone_rpr(last_run)

        prefix = first_run.text[:first_off]
        suffix = last_run.text[last_off:]

        # Clear text in intermediate runs (keeping XML structure safe)
        for mid_idx in range(first_idx + 1, last_idx + 1):
            runs[mid_idx].text = ""

        # Rebuild around first_run
        if prefix:
            first_run.text = prefix
            rep_el = _make_run_element(replacement, first_rpr, highlight_yellow=highlight, force_black=clear_red)
            first_run._r.addnext(rep_el)
            anchor = rep_el
        else:
            first_run.text = replacement
            if clear_red:
                first_run.font.color.rgb = RGBColor(0, 0, 0)
            if highlight:
                first_run.font.highlight_color = WD_COLOR_INDEX.YELLOW
            anchor = first_run._r

        if suffix:
            suf_el = _make_run_element(suffix, last_rpr, highlight_yellow=False, force_black=False)
            anchor.addnext(suf_el)

        replaced_count += 1

    return replaced_count


def replace_regex_in_paragraph(
    paragraph,
    pattern: str,
    replacement: str,
    highlight: bool = True,
    clear_red: bool = True,
    flags: int = 0,
    group: int = 0,
    count: int = 0,
) -> int:
    text = "".join(r.text for r in paragraph.runs)
    if not text:
        return 0
    spans = []
    for i, m in enumerate(re.finditer(pattern, text, flags=flags)):
        if count and i >= count:
            break
        s, e = m.span(group)
        spans.append((s, e, replacement))
    return replace_spans_in_paragraph(paragraph, spans, highlight=highlight, clear_red=clear_red)


def replace_literal_in_paragraph(
    paragraph,
    old_text: str,
    new_text: str,
    highlight: bool = True,
    clear_red: bool = True,
    case_insensitive: bool = False,
) -> int:
    if not old_text:
        return 0
    flags = re.IGNORECASE if case_insensitive else 0
    return replace_regex_in_paragraph(
        paragraph,
        re.escape(old_text),
        new_text,
        highlight=highlight,
        clear_red=clear_red,
        flags=flags,
    )


def iter_all_paragraphs(doc: Document):
    """Yield every paragraph in body and all tables (deduplicated by underlying XML element)."""
    seen = set()
    for p in doc.paragraphs:
        if p._p not in seen:
            seen.add(p._p)
            yield p
    for tbl in doc.tables:
        for row in tbl.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    if p._p not in seen:
                        seen.add(p._p)
                        yield p


def clear_remaining_red_in_doc(doc: Document):
    """Ensure no stray red punctuation/spaces remain if user wants clean black output."""
    for p in iter_all_paragraphs(doc):
        for r in p.runs:
            if is_red_run(r):
                r.font.color.rgb = RGBColor(0, 0, 0)


# ---------------------------------------------------------------------------
# Scanning new custom uploaded templates for RED (#FF0000) spans
# ---------------------------------------------------------------------------

def convert_doc_to_docx(src_doc_path: str, dst_docx_path: str):
    import pythoncom
    import win32com.client as win32

    pythoncom.CoInitialize()
    word = None
    try:
        word = win32.DispatchEx("Word.Application")
        word.Visible = False
        word.DisplayAlerts = 0
        doc = word.Documents.Open(os.path.abspath(src_doc_path), False, True)
        doc.SaveAs2(os.path.abspath(dst_docx_path), FileFormat=16)
        doc.Close(False)
    finally:
        if word is not None:
            try:
                word.Quit()
            except Exception:
                pass
        pythoncom.CoUninitialize()


def guess_field_for_red_text(text: str, context: str = "") -> str:
    t = text.strip()
    ctx = (context or "").lower()
    if re.fullmatch(r"\d{9,12}", t):
        return "cccd"
    if re.fullmatch(r"\d{1,2}/\d{1,2}/\d{4}", t):
        if "sinh" in ctx:
            return "ngay_sinh"
        if "cấp" in ctx:
            return "ngay_cap"
        if "đến" in ctx and ctx.find(t.lower()) > ctx.find("đến"):
            return "ngay_ket_thuc"
        if "nghỉ" in ctx or "chấm dứt" in ctx:
            return "ngay_cham_dut"
        return "ngay_bat_dau"
    if re.search(r"ngày\s*\d{1,2}\s*tháng\s*\d{1,2}\s*năm\s*\d{4}", t, re.I):
        return "ngay_thang_nam_full"
    if re.fullmatch(r"[\d.,]+(\s*(vnđ|đ|vnd))?(/tháng)?", t, re.I) and len(re.sub(r"\D", "", t)) >= 6:
        return "luong"
    if "số:" in ctx or "/202" in t or "hđ" in ctx:
        return "so_hd_nam"
    if "thường trú" in ctx or "phường" in t.lower() or "xã" in t.lower() or "," in t:
        return "thuong_tru"
    if "tại:" in ctx and "sinh" in ctx:
        return "que_quan"
    if "chức" in ctx or "vị trí" in ctx or "nhân viên" in t.lower() or "tư vấn" in t.lower() or "kỹ thuật" in t.lower():
        return "chuc_danh"
    if "phòng" in t.lower() or "phòng" in ctx:
        return "phong_ban"
    if "ông/bà" in ctx or "họ" in ctx or "bên lao động" in ctx or len(t.split()) >= 2:
        return "ho_ten"
    return "ho_ten"


def scan_red_fields(docx_path: str) -> List[Dict[str, Any]]:
    """
    Scan a .docx file for contiguous RED (#FF0000) text spans across paragraphs & tables.
    Returns deduplicated spans with occurrence counts, context preview, and smart field guess.
    """
    doc = Document(docx_path)
    found: Dict[str, Dict[str, Any]] = {}
    order: List[str] = []

    for p in iter_all_paragraphs(doc):
        runs = p.runs
        if not runs:
            continue
        p_text = "".join(r.text for r in runs).strip()
        buf = ""
        for r in runs:
            if is_red_run(r):
                buf += r.text
            else:
                cleaned = buf.strip()
                if cleaned and len(cleaned) >= 2:
                    if cleaned not in found:
                        order.append(cleaned)
                        found[cleaned] = {
                            "text": cleaned,
                            "count": 1,
                            "context": p_text[:140],
                            "suggested_field": guess_field_for_red_text(cleaned, p_text),
                        }
                    else:
                        found[cleaned]["count"] += 1
                buf = ""
        cleaned = buf.strip()
        if cleaned and len(cleaned) >= 2:
            if cleaned not in found:
                order.append(cleaned)
                found[cleaned] = {
                    "text": cleaned,
                    "count": 1,
                    "context": p_text[:140],
                    "suggested_field": guess_field_for_red_text(cleaned, p_text),
                }
            else:
                found[cleaned]["count"] += 1

    return [found[k] for k in order]


# ---------------------------------------------------------------------------
# Normalized employee data builder
# ---------------------------------------------------------------------------

def build_context(person: Dict[str, Any]) -> Dict[str, Any]:
    ho_ten = (person.get("ho_ten") or "").strip()
    so_hd_raw = (person.get("so_hd") or "").strip()
    cccd = (person.get("cccd") or "").strip()
    ngay_cap = (person.get("ngay_cap") or "").strip()
    noi_cap = (person.get("noi_cap") or "Cục CS").strip()
    ngay_sinh = (person.get("ngay_sinh") or "").strip()
    que_quan = (person.get("que_quan") or "").strip()
    thuong_tru = (person.get("thuong_tru") or "").strip()
    chuc_danh = (person.get("chuc_danh") or "").strip()
    phong_ban = (person.get("phong_ban") or "").strip()
    luong_raw = (person.get("luong") or "").strip()
    ngay_bat_dau = (person.get("ngay_bat_dau") or "").strip()
    ngay_ket_thuc = (person.get("ngay_ket_thuc") or "").strip()
    thoi_han_val = int(person.get("thoi_han_value") or 1)
    thoi_han_unit = (person.get("thoi_han_unit") or "years").strip()

    # Calculate total months for contract wording
    if thoi_han_unit == "years":
        thoi_han_months = thoi_han_val * 12
    else:
        thoi_han_months = thoi_han_val
    thoi_han_text = f"{thoi_han_months} tháng"

    d_day, d_mon, d_year = date_parts(ngay_bat_dau)

    # Contract number variants
    so_hd_short = so_hd_raw
    # If user typed pure digits like "821", pad 5 digits for HDTV ("00821") and keep "821" for HDCT/HDDT
    if re.fullmatch(r"\d+", so_hd_raw):
        so_hd_5 = so_hd_raw.zfill(5)
        so_hd_short = so_hd_raw.lstrip("0") or so_hd_raw
    else:
        so_hd_5 = so_hd_raw
        so_hd_short = so_hd_raw

    # Salary formatting
    luong_int = parse_money_int(luong_raw)
    if luong_int is not None:
        luong_dot = fmt_money_dot(luong_int)
        luong_comma = fmt_money_comma(luong_int)
    else:
        luong_dot = luong_raw
        luong_comma = luong_raw

    # Termination / settlement extras
    ngay_don_nghi = (person.get("ngay_don_nghi") or ngay_bat_dau).strip()
    ngay_cham_dut = (person.get("ngay_cham_dut") or ngay_ket_thuc or ngay_bat_dau).strip()
    ngay_ky_hd_cu = (person.get("ngay_ky_hd_cu") or ngay_bat_dau).strip()
    ngay_chot_luong = (person.get("ngay_chot_luong") or "").strip()
    if not ngay_chot_luong:
        dt_cd = parse_vn_date(ngay_cham_dut)
        if dt_cd:
            ngay_chot_luong = fmt_date(dt_cd - datetime.timedelta(days=1))
        else:
            ngay_chot_luong = ngay_bat_dau

    loai_hd_cham_dut = (person.get("loai_hd_cham_dut") or "Hợp đồng thử việc").strip()
    so_hd_cu = (person.get("so_hd_cu") or "").strip()
    if not so_hd_cu and so_hd_short:
        so_hd_cu = f"{so_hd_short}/HĐLĐ/{d_year}"

    return {
        "ho_ten": ho_ten,
        "so_hd": so_hd_raw,
        "so_hd_short": so_hd_short,
        "so_hd_5": so_hd_5,
        "so_hd_nam": f"{so_hd_short}/{d_year}" if so_hd_short else "",
        "cccd": cccd,
        "ngay_cap": ngay_cap,
        "noi_cap": noi_cap,
        "ngay_sinh": ngay_sinh,
        "que_quan": que_quan,
        "thuong_tru": thuong_tru,
        "chuc_danh": chuc_danh,
        "phong_ban": phong_ban,
        "phong_ban_upper": phong_ban.upper() if phong_ban else "",
        "luong": luong_dot,
        "luong_dot": luong_dot,
        "luong_comma": luong_comma,
        "luong_int": luong_int,
        "ngay_bat_dau": ngay_bat_dau,
        "ngay_ket_thuc": ngay_ket_thuc,
        "ngay": d_day,
        "thang": d_mon,
        "nam": d_year,
        "ngay_thang_nam_full": f"ngày {d_day} tháng {d_mon} năm {d_year}",
        "thoi_han_text": thoi_han_text,
        "thoi_han_months": str(thoi_han_months),
        "ngay_don_nghi": ngay_don_nghi,
        "ngay_cham_dut": ngay_cham_dut,
        "ngay_ky_hd_cu": ngay_ky_hd_cu,
        "ngay_chot_luong": ngay_chot_luong,
        "loai_hd_cham_dut": loai_hd_cham_dut,
        "so_hd_cu": so_hd_cu,
        "custom_fields": person.get("custom_fields") or {},
    }


# ---------------------------------------------------------------------------
# Per-template precision replacement handlers for all 8 built-in templates
# ---------------------------------------------------------------------------

def _apply_tpl_1(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if "Hà Nội, ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Nhân viên Chăm sóc khách hàng", ctx["chuc_danh"], hl, cr)
        if ctx["phong_ban"]:
            cnt += replace_literal_in_paragraph(p, "Phòng chăm sóc khách hàng", ctx["phong_ban"], hl, cr)
            cnt += replace_literal_in_paragraph(p, "Phòng CRM", ctx["phong_ban"], hl, cr)
            if txt.strip() == "PHÒNG CRM":
                cnt += replace_literal_in_paragraph(p, "PHÒNG CRM", ctx["phong_ban_upper"], hl, cr)
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["luong_dot"]:
            cnt += replace_literal_in_paragraph(p, "7.000.000", ctx["luong_dot"], hl, cr)
        if ctx["ngay_bat_dau"] and ctx["ngay_ket_thuc"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"07/09/2026\s*[–-]\s*07/11/2026",
                f"{ctx['ngay_bat_dau']} – {ctx['ngay_ket_thuc']}",
                hl, cr,
            )
    return cnt


def _apply_tpl_2(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["so_hd_5"]:
            cnt += replace_literal_in_paragraph(p, "00821/2026", f"{ctx['so_hd_5']}/{ctx['nam']}", hl, cr)
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["ngay_sinh"]:
            cnt += replace_literal_in_paragraph(p, "23/07/1999", ctx["ngay_sinh"], hl, cr)
        if ctx["que_quan"]:
            cnt += replace_literal_in_paragraph(p, "Hưng Yên", ctx["que_quan"], hl, cr)
        if ctx["thuong_tru"]:
            cnt += replace_literal_in_paragraph(p, "Lương xá, Quảng Bị, Hà Nội", ctx["thuong_tru"], hl, cr)
        if ctx["cccd"]:
            cnt += replace_literal_in_paragraph(p, "033199009817", ctx["cccd"], hl, cr)
        if ctx["ngay_cap"]:
            cnt += replace_literal_in_paragraph(p, "20/06/2023", ctx["ngay_cap"], hl, cr)
        if ctx["noi_cap"] and "Cục CS" in txt:
            cnt += replace_literal_in_paragraph(p, "Cục CS", ctx["noi_cap"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Nhân viên Chăm sóc khách hàng", ctx["chuc_danh"], hl, cr)
        if ctx["luong_comma"]:
            cnt += replace_literal_in_paragraph(p, "7,000,000", ctx["luong_comma"], hl, cr)
        if ctx["ngay_bat_dau"]:
            cnt += replace_literal_in_paragraph(p, "07/09/2026", ctx["ngay_bat_dau"], hl, cr)
        if ctx["ngay_ket_thuc"]:
            cnt += replace_literal_in_paragraph(p, "07/11/2026", ctx["ngay_ket_thuc"], hl, cr)
    return cnt


def _apply_tpl_3(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["so_hd_short"]:
            cnt += replace_literal_in_paragraph(p, "821Thd@123456", ctx["so_hd_short"], hl, cr)
        if ctx["phong_ban"] and "PHÒNG BAN CÔNG TÁC:" in txt:
            cnt += replace_regex_in_paragraph(
                p,
                r"PHÒNG BAN CÔNG TÁC:\s*$",
                f"PHÒNG BAN CÔNG TÁC: {ctx['phong_ban']}",
                hl, cr,
            )
    return cnt


def _apply_tpl_4(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if "Hà Nội, ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["phong_ban"]:
            cnt += replace_literal_in_paragraph(p, "Phòng Chăm sóc khách hàng", ctx["phong_ban"], hl, cr)
            cnt += replace_literal_in_paragraph(p, "Phòng CRM", ctx["phong_ban"], hl, cr)
            if "PHÒNG CSKH" in txt:
                cnt += replace_literal_in_paragraph(p, "PHÒNG CSKH", ctx["phong_ban_upper"], hl, cr)
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Nhân viên chăm sóc khách hàng", ctx["chuc_danh"], hl, cr, case_insensitive=True)
        if ctx["luong_dot"]:
            cnt += replace_literal_in_paragraph(p, "5.682.000", ctx["luong_dot"], hl, cr)
        if ctx["ngay_bat_dau"]:
            cnt += replace_literal_in_paragraph(p, "01/11/2026", ctx["ngay_bat_dau"], hl, cr)
    return cnt


def _apply_tpl_5(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["so_hd_short"]:
            cnt += replace_literal_in_paragraph(p, "821/2026", f"{ctx['so_hd_short']}/{ctx['nam']}", hl, cr)
        if "Hà Nội, ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["ho_ten"]:
            # Fix double colon ': : Nguyễn Thị Ngọc Anh' cleanly
            if ": : Nguyễn Thị Ngọc Anh" in txt:
                cnt += replace_literal_in_paragraph(p, ": : Nguyễn Thị Ngọc Anh", f": {ctx['ho_ten']}", hl, cr)
            else:
                cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["ngay_sinh"]:
            cnt += replace_literal_in_paragraph(p, "23/07/1999", ctx["ngay_sinh"], hl, cr)
        if ctx["que_quan"]:
            cnt += replace_literal_in_paragraph(p, "Hưng Yên", ctx["que_quan"], hl, cr)
        if ctx["thuong_tru"]:
            cnt += replace_literal_in_paragraph(p, "Lương xá, Quảng Bị, Hà Nội", ctx["thuong_tru"], hl, cr)
        if ctx["cccd"]:
            cnt += replace_literal_in_paragraph(p, "033199009817", ctx["cccd"], hl, cr)
        if ctx["ngay_cap"]:
            cnt += replace_literal_in_paragraph(p, "20/06/2023", ctx["ngay_cap"], hl, cr)
        if ctx["noi_cap"] and "Cục CS" in txt:
            cnt += replace_literal_in_paragraph(p, "Cục CS", ctx["noi_cap"], hl, cr)
        if "Loại hợp đồng" in txt and "12 tháng" in txt:
            cnt += replace_literal_in_paragraph(p, "12 tháng", ctx["thoi_han_text"], hl, cr)
        if ctx["ngay_bat_dau"]:
            cnt += replace_literal_in_paragraph(p, "01/11/2026", ctx["ngay_bat_dau"], hl, cr)
        if ctx["ngay_ket_thuc"]:
            cnt += replace_literal_in_paragraph(p, "31/10/2027", ctx["ngay_ket_thuc"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Nhân viên Chăm sóc khách hàng", ctx["chuc_danh"], hl, cr)
        if ctx["luong_dot"]:
            cnt += replace_literal_in_paragraph(p, "5.682.000", ctx["luong_dot"], hl, cr)
    return cnt


def _apply_tpl_6(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    # Compute updated training cost table numbers if salary is valid
    luong_int = ctx["luong_int"]
    other_fixed_total = 1_200_000 + 8_076_000 + 18_000_000 + 2_424_000 + 1_044_000 + 9_048_000  # 39,792,000
    luong_12_comma = fmt_money_comma(luong_int * 12) if luong_int is not None else None
    grand_total_comma = fmt_money_comma(luong_int * 12 + other_fixed_total) if luong_int is not None else None

    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["so_hd_short"]:
            cnt += replace_literal_in_paragraph(p, "821/2026", f"{ctx['so_hd_short']}/{ctx['nam']}", hl, cr)
        if "Hà Nội, Ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"Ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"Ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Nguyễn Thị Ngọc Anh", ctx["ho_ten"], hl, cr)
        if ctx["ngay_sinh"]:
            cnt += replace_literal_in_paragraph(p, "23/07/1999", ctx["ngay_sinh"], hl, cr)
        if ctx["que_quan"]:
            cnt += replace_literal_in_paragraph(p, "Hưng Yên", ctx["que_quan"], hl, cr)
        if ctx["thuong_tru"]:
            cnt += replace_literal_in_paragraph(p, "Lương xá, Quảng Bị, Hà Nội", ctx["thuong_tru"], hl, cr)
        if ctx["cccd"]:
            cnt += replace_literal_in_paragraph(p, "033199009817", ctx["cccd"], hl, cr)
        if ctx["ngay_cap"]:
            cnt += replace_literal_in_paragraph(p, "20/06/2023", ctx["ngay_cap"], hl, cr)
        if ctx["noi_cap"] and "Cục CS" in txt:
            cnt += replace_literal_in_paragraph(p, "Cục CS", ctx["noi_cap"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Nhân viên Chăm sóc khách hàng", ctx["chuc_danh"], hl, cr)
        if "36 tháng" in txt:
            cnt += replace_literal_in_paragraph(p, "36 tháng", ctx["thoi_han_text"], hl, cr)
        if ctx["ngay_bat_dau"]:
            cnt += replace_literal_in_paragraph(p, "01/11/2026", ctx["ngay_bat_dau"], hl, cr)
        if ctx["ngay_ket_thuc"]:
            cnt += replace_literal_in_paragraph(p, "31/10/2029", ctx["ngay_ket_thuc"], hl, cr)
        if ctx["luong_dot"]:
            cnt += replace_literal_in_paragraph(p, "5.682.000", ctx["luong_dot"], hl, cr)
        if ctx["luong_comma"]:
            cnt += replace_literal_in_paragraph(p, "5,682,000", ctx["luong_comma"], hl, cr)
        if luong_12_comma:
            cnt += replace_literal_in_paragraph(p, "68,184,000", luong_12_comma, hl, cr)
        if grand_total_comma:
            cnt += replace_literal_in_paragraph(p, "107,976,000", grand_total_comma, hl, cr)
    return cnt


def _apply_tpl_7(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["so_hd_short"]:
            cnt += replace_regex_in_paragraph(p, r"THB-013\s*/2026", f"{ctx['so_hd_short']}/{ctx['nam']}", hl, cr)
        if "Hà Nội, ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["loai_hd_cham_dut"] and ctx["loai_hd_cham_dut"] != "Hợp đồng thử việc":
            cnt += replace_literal_in_paragraph(p, "Hợp đồng thử việc", ctx["loai_hd_cham_dut"], hl, cr)
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Vũ Thúy Hà", ctx["ho_ten"], hl, cr)
        if ctx["ngay_don_nghi"]:
            cnt += replace_literal_in_paragraph(p, "01/12/2026", ctx["ngay_don_nghi"], hl, cr)
        if ctx["ngay_sinh"]:
            cnt += replace_literal_in_paragraph(p, "19/09/1987", ctx["ngay_sinh"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Tư vấn bán hàng", ctx["chuc_danh"], hl, cr)
        if ctx["ngay_cham_dut"]:
            cnt += replace_literal_in_paragraph(p, "01/01/2027", ctx["ngay_cham_dut"], hl, cr)
    return cnt


def _apply_tpl_8(doc: Document, ctx: Dict[str, Any], hl: bool, cr: bool) -> int:
    cnt = 0
    for p in iter_all_paragraphs(doc):
        txt = p.text
        if not txt.strip():
            continue
        if ctx["so_hd_short"]:
            cnt += replace_literal_in_paragraph(p, "THB-013/2026", f"{ctx['so_hd_short']}/{ctx['nam']}", hl, cr)
        if "Hà Nội, ngày" in txt and ctx["ngay_bat_dau"]:
            cnt += replace_regex_in_paragraph(
                p,
                r"ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}",
                f"ngày {ctx['ngay']} tháng {ctx['thang']} năm {ctx['nam']}",
                hl, cr,
            )
        if ctx["ho_ten"]:
            cnt += replace_literal_in_paragraph(p, "Vũ Thúy Hà", ctx["ho_ten"], hl, cr)
        if ctx["chuc_danh"]:
            cnt += replace_literal_in_paragraph(p, "Tư vấn bán hàng", ctx["chuc_danh"], hl, cr)
        if ctx["thuong_tru"]:
            cnt += replace_literal_in_paragraph(p, "Tổ 2, Phường Hòa Bình, tỉnh Phú Thọ", ctx["thuong_tru"], hl, cr)
        if ctx["cccd"]:
            cnt += replace_literal_in_paragraph(p, "017187013215", ctx["cccd"], hl, cr)
        if ctx["ngay_cap"]:
            cnt += replace_literal_in_paragraph(p, "25/06/2021", ctx["ngay_cap"], hl, cr)
        if ctx["noi_cap"] and "Cục cảnh sát" in txt:
            cnt += replace_literal_in_paragraph(p, "Cục cảnh sát", ctx["noi_cap"], hl, cr)
        if ctx["loai_hd_cham_dut"] and "hợp đồng thử việc" in txt:
            cnt += replace_literal_in_paragraph(p, "hợp đồng thử việc", ctx["loai_hd_cham_dut"].lower(), hl, cr)
        if ctx["so_hd_cu"]:
            cnt += replace_literal_in_paragraph(p, "THB-013/HĐLĐ/2026", ctx["so_hd_cu"], hl, cr)
        if ctx["ngay_ky_hd_cu"]:
            cnt += replace_literal_in_paragraph(p, "11/11/2026", ctx["ngay_ky_hd_cu"], hl, cr)
        if ctx["ngay_cham_dut"]:
            cnt += replace_literal_in_paragraph(p, "01/01/2027", ctx["ngay_cham_dut"], hl, cr)
        if ctx["ngay_chot_luong"]:
            cnt += replace_literal_in_paragraph(p, "31/12/2026", ctx["ngay_chot_luong"], hl, cr)
    return cnt


def _apply_custom_template(
    doc: Document,
    template_meta: Dict[str, Any],
    ctx: Dict[str, Any],
    hl: bool,
    cr: bool,
) -> int:
    """
    Apply custom mappings saved during template upload:
    mappings = [{"find_text": "...", "field": "ho_ten" | "custom:key"}]
    Sorted by longest find_text first to avoid partial collisions.
    """
    cnt = 0
    mappings = list(template_meta.get("mappings") or [])
    mappings.sort(key=lambda m: len(m.get("find_text") or ""), reverse=True)
    custom_vals = ctx.get("custom_fields") or {}

    for p in iter_all_paragraphs(doc):
        if not p.text.strip():
            continue
        for m in mappings:
            find_txt = m.get("find_text") or ""
            field_key = m.get("field") or ""
            if not find_txt or not field_key or field_key == "__ignore__":
                continue
            if field_key.startswith("custom:"):
                val = str(custom_vals.get(field_key[7:], "")).strip()
            else:
                val = str(ctx.get(field_key, "")).strip()
            if val:
                cnt += replace_literal_in_paragraph(p, find_txt, val, hl, cr)
    return cnt


BUILTIN_HANDLERS = {
    "tpl_1_tt_thuviec": _apply_tpl_1,
    "tpl_2_hdtv": _apply_tpl_2,
    "tpl_3_baomat": _apply_tpl_3,
    "tpl_4_tt_chinhthuc": _apply_tpl_4,
    "tpl_5_hdct": _apply_tpl_5,
    "tpl_6_hd_daotao": _apply_tpl_6,
    "tpl_7_qd_chamdut": _apply_tpl_7,
    "tpl_8_bb_thoathuan": _apply_tpl_8,
}


def generate_contract_docx(
    template_path: str,
    template_meta: Dict[str, Any],
    person: Dict[str, Any],
    output_path: str,
    highlight_changes: bool = True,
    clear_red_text: bool = True,
) -> Dict[str, Any]:
    doc = Document(template_path)
    ctx = build_context(person)
    tid = template_meta["id"]

    if tid in BUILTIN_HANDLERS:
        replaced = BUILTIN_HANDLERS[tid](doc, ctx, highlight_changes, clear_red_text)
    else:
        replaced = _apply_custom_template(doc, template_meta, ctx, highlight_changes, clear_red_text)

    if clear_red_text:
        clear_remaining_red_in_doc(doc)

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    doc.save(output_path)
    return {
        "output_path": output_path,
        "filename": os.path.basename(output_path),
        "replaced_count": replaced,
        "person_name": ctx["ho_ten"],
        "template_name": template_meta["name"],
    }
