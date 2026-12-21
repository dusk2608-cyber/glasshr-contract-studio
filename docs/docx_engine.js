/* GlassHR Browser-Native DOCX Replacement & Auto-Yellow-Highlight Engine */

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const XML_NS = "http://www.w3.org/XML/1998/namespace";

function parseVnDateParts(dateStr) {
  const m = (dateStr || "").trim().match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  if (m) {
    return {
      day: String(Number(m[1])).padStart(2, "0"),
      month: String(Number(m[2])).padStart(2, "0"),
      year: m[3],
      dateObj: new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])),
    };
  }
  const now = new Date();
  return {
    day: String(now.getDate()).padStart(2, "0"),
    month: String(now.getMonth() + 1).padStart(2, "0"),
    year: String(now.getFullYear()),
    dateObj: now,
  };
}

function fmtDateObj(dt) {
  if (!dt) return "";
  return `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}`;
}

function parseMoneyInt(moneyStr) {
  const digits = String(moneyStr || "").replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : null;
}

function fmtMoneyDot(val) {
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function fmtMoneyComma(val) {
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function sanitizeFileName(name) {
  return String(name || "")
    .replace(/[<>:"/\\|?*]+/g, " ")
    .replace(/\s+/g, " ")
    .trim() || "Ho_So";
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPersonContext(person) {
  const ho_ten = (person.ho_ten || "").trim();
  const so_hd_raw = (person.so_hd || "").trim();
  const cccd = (person.cccd || "").trim();
  const ngay_cap = (person.ngay_cap || "").trim();
  const noi_cap = (person.noi_cap || "Cục CS").trim();
  const ngay_sinh = (person.ngay_sinh || "").trim();
  const que_quan = (person.que_quan || "").trim();
  const thuong_tru = (person.thuong_tru || "").trim();
  const chuc_danh = (person.chuc_danh || "").trim();
  const phong_ban = (person.phong_ban || "").trim();
  const luong_raw = (person.luong || "").trim();
  const ngay_bat_dau = (person.ngay_bat_dau || "").trim();
  const ngay_ket_thuc = (person.ngay_ket_thuc || "").trim();
  const thoi_han_val = Number(person.thoi_han_value) || 1;
  const thoi_han_unit = (person.thoi_han_unit || "years").trim();

  const thoi_han_months = thoi_han_unit === "years" ? thoi_han_val * 12 : thoi_han_val;
  const thoi_han_text = `${thoi_han_months} tháng`;

  const dp = parseVnDateParts(ngay_bat_dau);
  const d_day = dp.day;
  const d_mon = dp.month;
  const d_year = dp.year;

  let so_hd_5 = so_hd_raw;
  let so_hd_short = so_hd_raw;
  if (/^\d+$/.test(so_hd_raw)) {
    so_hd_5 = so_hd_raw.padStart(5, "0");
    so_hd_short = so_hd_raw.replace(/^0+/, "") || so_hd_raw;
  }

  const luong_int = parseMoneyInt(luong_raw);
  const luong_dot = luong_int !== null ? fmtMoneyDot(luong_int) : luong_raw;
  const luong_comma = luong_int !== null ? fmtMoneyComma(luong_int) : luong_raw;

  const ngay_don_nghi = (person.ngay_don_nghi || ngay_bat_dau).trim();
  const ngay_cham_dut = (person.ngay_cham_dut || ngay_ket_thuc || ngay_bat_dau).trim();
  const ngay_ky_hd_cu = (person.ngay_ky_hd_cu || ngay_bat_dau).trim();
  let ngay_chot_luong = (person.ngay_chot_luong || "").trim();
  if (!ngay_chot_luong) {
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(ngay_cham_dut)) {
      const cd = parseVnDateParts(ngay_cham_dut).dateObj;
      const prev = new Date(cd.getFullYear(), cd.getMonth(), cd.getDate() - 1);
      ngay_chot_luong = fmtDateObj(prev);
    } else {
      ngay_chot_luong = ngay_bat_dau;
    }
  }

  const loai_hd_cham_dut = (person.loai_hd_cham_dut || "Hợp đồng thử việc").trim();
  let so_hd_cu = (person.so_hd_cu || "").trim();
  if (!so_hd_cu && so_hd_short) {
    so_hd_cu = `${so_hd_short}/HĐLĐ/${d_year}`;
  }

  return {
    ho_ten,
    so_hd: so_hd_raw,
    so_hd_short,
    so_hd_5,
    so_hd_nam: so_hd_short ? `${so_hd_short}/${d_year}` : "",
    cccd,
    ngay_cap,
    noi_cap,
    ngay_sinh,
    que_quan,
    thuong_tru,
    chuc_danh,
    phong_ban,
    phong_ban_upper: phong_ban ? phong_ban.toUpperCase() : "",
    luong: luong_dot,
    luong_dot,
    luong_comma,
    luong_int,
    ngay_bat_dau,
    ngay_ket_thuc,
    ngay: d_day,
    thang: d_mon,
    nam: d_year,
    ngay_thang_nam_full: `ngày ${d_day} tháng ${d_mon} năm ${d_year}`,
    thoi_han_text,
    thoi_han_months: String(thoi_han_months),
    ngay_don_nghi,
    ngay_cham_dut,
    ngay_ky_hd_cu,
    ngay_chot_luong,
    loai_hd_cham_dut,
    so_hd_cu,
    custom_fields: person.custom_fields || {},
  };
}

// ---------------------------------------------------------------------------
// XML Run-Level Inspection & Surgical Span Replacement
// ---------------------------------------------------------------------------

function getDirectRuns(pEl) {
  const runs = [];
  for (let child = pEl.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === "r" && child.namespaceURI === W_NS) {
      runs.push(child);
    }
  }
  return runs;
}

function getRunTextNodes(rEl) {
  const nodes = [];
  for (let child = rEl.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === "t" && child.namespaceURI === W_NS) {
      nodes.push(child);
    }
  }
  return nodes;
}

function getRunText(rEl) {
  return getRunTextNodes(rEl)
    .map((t) => t.textContent || "")
    .join("");
}

function setRunText(xmlDoc, rEl, text) {
  const tNodes = getRunTextNodes(rEl);
  if (tNodes.length === 0) {
    const t = xmlDoc.createElementNS(W_NS, "w:t");
    if (/^\s|\s$|  /.test(text)) t.setAttributeNS(XML_NS, "xml:space", "preserve");
    t.textContent = text;
    rEl.appendChild(t);
    return;
  }
  tNodes[0].textContent = text;
  if (/^\s|\s$|  /.test(text)) {
    tNodes[0].setAttributeNS(XML_NS, "xml:space", "preserve");
  }
  for (let i = 1; i < tNodes.length; i++) {
    tNodes[i].parentNode.removeChild(tNodes[i]);
  }
}

function getOrCloneRpr(xmlDoc, rEl) {
  for (let child = rEl.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === "rPr" && child.namespaceURI === W_NS) {
      return child.cloneNode(true);
    }
  }
  return xmlDoc.createElementNS(W_NS, "w:rPr");
}

function styleRpr(xmlDoc, rpr, highlightYellow, forceBlack) {
  if (forceBlack) {
    const oldCols = Array.from(rpr.getElementsByTagNameNS(W_NS, "color"));
    oldCols.forEach((c) => c.parentNode && c.parentNode.removeChild(c));
    const col = xmlDoc.createElementNS(W_NS, "w:color");
    col.setAttributeNS(W_NS, "w:val", "000000");
    rpr.appendChild(col);
  }
  if (highlightYellow) {
    const oldHls = Array.from(rpr.getElementsByTagNameNS(W_NS, "highlight"));
    oldHls.forEach((h) => h.parentNode && h.parentNode.removeChild(h));
    const hl = xmlDoc.createElementNS(W_NS, "w:highlight");
    hl.setAttributeNS(W_NS, "w:val", "yellow");
    rpr.appendChild(hl);
  }
}

function makeRunEl(xmlDoc, text, srcRpr, highlightYellow, forceBlack) {
  const r = xmlDoc.createElementNS(W_NS, "w:r");
  const rpr = srcRpr ? srcRpr.cloneNode(true) : xmlDoc.createElementNS(W_NS, "w:rPr");
  styleRpr(xmlDoc, rpr, highlightYellow, forceBlack);
  r.appendChild(rpr);
  const t = xmlDoc.createElementNS(W_NS, "w:t");
  if (/^\s|\s$|  /.test(text)) t.setAttributeNS(XML_NS, "xml:space", "preserve");
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function insertAfter(newNode, refNode) {
  if (refNode.nextSibling) {
    refNode.parentNode.insertBefore(newNode, refNode.nextSibling);
  } else {
    refNode.parentNode.appendChild(newNode);
  }
}

function isRedRunEl(rEl) {
  for (let child = rEl.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === "rPr" && child.namespaceURI === W_NS) {
      const cols = child.getElementsByTagNameNS(W_NS, "color");
      if (cols.length > 0) {
        const val = (cols[0].getAttributeNS(W_NS, "val") || cols[0].getAttribute("w:val") || "").toUpperCase();
        if (/^[0-9A-F]{6}$/.test(val)) {
          const r = parseInt(val.slice(0, 2), 16);
          const g = parseInt(val.slice(2, 4), 16);
          const b = parseInt(val.slice(4, 6), 16);
          if (r >= 180 && g <= 70 && b <= 70) return true;
        }
      }
    }
  }
  return false;
}

function isYellowHighlightRunEl(rEl) {
  for (let child = rEl.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === "rPr" && child.namespaceURI === W_NS) {
      const hls = child.getElementsByTagNameNS(W_NS, "highlight");
      if (hls.length > 0) {
        const val = (hls[0].getAttributeNS(W_NS, "val") || hls[0].getAttribute("w:val") || "").toLowerCase();
        if (val && val !== "none") return true;
      }
      const shds = child.getElementsByTagNameNS(W_NS, "shd");
      if (shds.length > 0) {
        const fill = (shds[0].getAttributeNS(W_NS, "fill") || shds[0].getAttribute("w:fill") || "").toUpperCase();
        if (fill === "FFFF00" || fill === "FEF08A" || fill === "FDE047" || fill === "FFEB3B") return true;
      }
    }
  }
  return false;
}

function getMarkType(rEl) {
  if (isYellowHighlightRunEl(rEl)) return "yellow";
  if (isRedRunEl(rEl)) return "red";
  return null;
}

function getParagraphDirectText(pEl) {
  return getDirectRuns(pEl).map(getRunText).join("");
}

function replaceSpansInParagraph(xmlDoc, pEl, spans, highlight, clearRed) {
  if (!spans || !spans.length) return 0;
  const sorted = [...spans].sort((a, b) => b[0] - a[0]);
  let replaced = 0;

  for (const [start, end, replacement] of sorted) {
    const runs = getDirectRuns(pEl);
    if (!runs.length) continue;
    const texts = runs.map(getRunText);
    const fullText = texts.join("");
    if (start < 0 || end > fullText.length || start > end) continue;

    const bounds = [];
    let pos = 0;
    for (let i = 0; i < runs.length; i++) {
      const len = texts[i].length;
      bounds.push([pos, pos + len, i]);
      pos += len;
    }

    let firstIdx = -1;
    let lastIdx = -1;
    let firstOff = 0;
    let lastOff = 0;

    for (const [bStart, bEnd, idx] of bounds) {
      if (bEnd <= start) continue;
      if (bStart >= end) break;
      if (firstIdx === -1) {
        firstIdx = idx;
        firstOff = start - bStart;
      }
      lastIdx = idx;
      lastOff = end - bStart;
    }

    if (firstIdx === -1 || lastIdx === -1) continue;

    const firstRun = runs[firstIdx];
    const lastRun = runs[lastIdx];
    const firstRpr = getOrCloneRpr(xmlDoc, firstRun);
    const lastRpr = getOrCloneRpr(xmlDoc, lastRun);

    const prefix = texts[firstIdx].slice(0, firstOff);
    const suffix = texts[lastIdx].slice(lastOff);

    for (let mid = firstIdx + 1; mid <= lastIdx; mid++) {
      setRunText(xmlDoc, runs[mid], "");
    }

    let anchor;
    if (prefix) {
      setRunText(xmlDoc, firstRun, prefix);
      const repEl = makeRunEl(xmlDoc, replacement, firstRpr, highlight, clearRed);
      insertAfter(repEl, firstRun);
      anchor = repEl;
    } else {
      // Check if firstRun has non-text elements like <w:tab/> before <w:t>
      const hasTabOrBreak = Array.from(firstRun.childNodes).some(
        (n) => n.nodeType === 1 && n.namespaceURI === W_NS && (n.localName === "tab" || n.localName === "br")
      );
      if (hasTabOrBreak) {
        setRunText(xmlDoc, firstRun, "");
        const repEl = makeRunEl(xmlDoc, replacement, firstRpr, highlight, clearRed);
        insertAfter(repEl, firstRun);
        anchor = repEl;
      } else {
        setRunText(xmlDoc, firstRun, replacement);
        let rpr = null;
        for (let c = firstRun.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 1 && c.localName === "rPr" && c.namespaceURI === W_NS) {
            rpr = c;
            break;
          }
        }
        if (!rpr) {
          rpr = xmlDoc.createElementNS(W_NS, "w:rPr");
          firstRun.insertBefore(rpr, firstRun.firstChild);
        }
        styleRpr(xmlDoc, rpr, highlight, clearRed);
        anchor = firstRun;
      }
    }

    if (suffix) {
      const sufEl = makeRunEl(xmlDoc, suffix, lastRpr, false, false);
      insertAfter(sufEl, anchor);
    }

    replaced++;
  }
  return replaced;
}

function replaceRegexInP(xmlDoc, pEl, regex, replacement, hl, cr) {
  const txt = getParagraphDirectText(pEl);
  if (!txt) return 0;
  const re = new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : regex.flags + "g");
  const spans = [];
  let m;
  while ((m = re.exec(txt)) !== null) {
    if (m[0].length === 0) break;
    spans.push([m.index, m.index + m[0].length, replacement]);
  }
  return replaceSpansInParagraph(xmlDoc, pEl, spans, hl, cr);
}

function replaceLiteralInP(xmlDoc, pEl, oldText, newText, hl, cr, caseInsensitive = false) {
  if (!oldText) return 0;
  const flags = caseInsensitive ? "gi" : "g";
  return replaceRegexInP(xmlDoc, pEl, new RegExp(escapeRegExp(oldText), flags), newText, hl, cr);
}

function clearRemainingRedInXml(xmlDoc) {
  const allRuns = Array.from(xmlDoc.getElementsByTagNameNS(W_NS, "r"));
  for (const r of allRuns) {
    if (isRedRunEl(r)) {
      let rpr = null;
      for (let c = r.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1 && c.localName === "rPr" && c.namespaceURI === W_NS) {
          rpr = c;
          break;
        }
      }
      if (rpr) styleRpr(xmlDoc, rpr, false, true);
    }
  }
}

// ---------------------------------------------------------------------------
// Per-Template Handlers (matching anonymized docs/templates/*.docx)
// ---------------------------------------------------------------------------

function applyBuiltinHandler(tid, xmlDoc, ctx, hl, cr) {
  const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS(W_NS, "p"));
  let cnt = 0;

  for (const p of paragraphs) {
    const txt = getParagraphDirectText(p);
    if (!txt.trim()) continue;

    if (tid === "tpl_1_tt_thuviec") {
      if (txt.includes("Hà Nội, ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Nhân viên Chăm sóc khách hàng", ctx.chuc_danh, hl, cr);
      if (ctx.phong_ban) {
        cnt += replaceLiteralInP(xmlDoc, p, "Phòng chăm sóc khách hàng", ctx.phong_ban, hl, cr);
        cnt += replaceLiteralInP(xmlDoc, p, "Phòng CRM", ctx.phong_ban, hl, cr);
        if (txt.trim() === "PHÒNG CRM") cnt += replaceLiteralInP(xmlDoc, p, "PHÒNG CRM", ctx.phong_ban_upper, hl, cr);
      }
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.luong_dot) cnt += replaceLiteralInP(xmlDoc, p, "7.000.000", ctx.luong_dot, hl, cr);
      if (ctx.ngay_bat_dau && ctx.ngay_ket_thuc) {
        cnt += replaceRegexInP(xmlDoc, p, /07\/09\/2026\s*[–-]\s*07\/11\/2026/, `${ctx.ngay_bat_dau} – ${ctx.ngay_ket_thuc}`, hl, cr);
      }
    } else if (tid === "tpl_2_hdtv") {
      if (ctx.so_hd_5) cnt += replaceLiteralInP(xmlDoc, p, "00821/2026", `${ctx.so_hd_5}/${ctx.nam}`, hl, cr);
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.ngay_sinh) cnt += replaceLiteralInP(xmlDoc, p, "01/01/2000", ctx.ngay_sinh, hl, cr);
      if (ctx.que_quan) cnt += replaceLiteralInP(xmlDoc, p, "Hưng Yên", ctx.que_quan, hl, cr);
      if (ctx.thuong_tru) cnt += replaceLiteralInP(xmlDoc, p, "Thôn Mẫu, Xã Quảng Bị, Hà Nội", ctx.thuong_tru, hl, cr);
      if (ctx.cccd) cnt += replaceLiteralInP(xmlDoc, p, "001200000001", ctx.cccd, hl, cr);
      if (ctx.ngay_cap) cnt += replaceLiteralInP(xmlDoc, p, "20/06/2023", ctx.ngay_cap, hl, cr);
      if (ctx.noi_cap && txt.includes("Cục CS")) cnt += replaceLiteralInP(xmlDoc, p, "Cục CS", ctx.noi_cap, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Nhân viên Chăm sóc khách hàng", ctx.chuc_danh, hl, cr);
      if (ctx.luong_comma) cnt += replaceLiteralInP(xmlDoc, p, "7,000,000", ctx.luong_comma, hl, cr);
      if (ctx.ngay_bat_dau) cnt += replaceLiteralInP(xmlDoc, p, "07/09/2026", ctx.ngay_bat_dau, hl, cr);
      if (ctx.ngay_ket_thuc) cnt += replaceLiteralInP(xmlDoc, p, "07/11/2026", ctx.ngay_ket_thuc, hl, cr);
    } else if (tid === "tpl_3_baomat") {
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.so_hd_short && txt.includes("MÃ NHÂN VIÊN:")) {
        cnt += replaceLiteralInP(xmlDoc, p, "821", ctx.so_hd_short, hl, cr);
      }
      if (ctx.phong_ban && txt.includes("PHÒNG BAN CÔNG TÁC:")) {
        cnt += replaceRegexInP(xmlDoc, p, /PHÒNG BAN CÔNG TÁC:\s*$/, `PHÒNG BAN CÔNG TÁC: ${ctx.phong_ban}`, hl, cr);
      }
    } else if (tid === "tpl_4_tt_chinhthuc") {
      if (txt.includes("Hà Nội, ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.phong_ban) {
        cnt += replaceLiteralInP(xmlDoc, p, "Phòng Chăm sóc khách hàng", ctx.phong_ban, hl, cr);
        cnt += replaceLiteralInP(xmlDoc, p, "Phòng CRM", ctx.phong_ban, hl, cr);
        if (txt.includes("PHÒNG CSKH")) cnt += replaceLiteralInP(xmlDoc, p, "PHÒNG CSKH", ctx.phong_ban_upper, hl, cr);
      }
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Nhân viên chăm sóc khách hàng", ctx.chuc_danh, hl, cr, true);
      if (ctx.luong_dot) cnt += replaceLiteralInP(xmlDoc, p, "5.682.000", ctx.luong_dot, hl, cr);
      if (ctx.ngay_bat_dau) cnt += replaceLiteralInP(xmlDoc, p, "01/11/2026", ctx.ngay_bat_dau, hl, cr);
    } else if (tid === "tpl_5_hdct") {
      if (ctx.so_hd_short) cnt += replaceLiteralInP(xmlDoc, p, "821/2026", `${ctx.so_hd_short}/${ctx.nam}`, hl, cr);
      if (txt.includes("Hà Nội, ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.ho_ten) {
        if (txt.includes(": : Nguyễn Văn Mẫu")) {
          cnt += replaceLiteralInP(xmlDoc, p, ": : Nguyễn Văn Mẫu", `: ${ctx.ho_ten}`, hl, cr);
        } else {
          cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
        }
      }
      if (ctx.ngay_sinh) cnt += replaceLiteralInP(xmlDoc, p, "01/01/2000", ctx.ngay_sinh, hl, cr);
      if (ctx.que_quan) cnt += replaceLiteralInP(xmlDoc, p, "Hưng Yên", ctx.que_quan, hl, cr);
      if (ctx.thuong_tru) cnt += replaceLiteralInP(xmlDoc, p, "Thôn Mẫu, Xã Quảng Bị, Hà Nội", ctx.thuong_tru, hl, cr);
      if (ctx.cccd) cnt += replaceLiteralInP(xmlDoc, p, "001200000001", ctx.cccd, hl, cr);
      if (ctx.ngay_cap) cnt += replaceLiteralInP(xmlDoc, p, "20/06/2023", ctx.ngay_cap, hl, cr);
      if (ctx.noi_cap && txt.includes("Cục CS")) cnt += replaceLiteralInP(xmlDoc, p, "Cục CS", ctx.noi_cap, hl, cr);
      if (txt.includes("Loại hợp đồng") && txt.includes("12 tháng")) {
        cnt += replaceLiteralInP(xmlDoc, p, "12 tháng", ctx.thoi_han_text, hl, cr);
      }
      if (ctx.ngay_bat_dau) cnt += replaceLiteralInP(xmlDoc, p, "01/11/2026", ctx.ngay_bat_dau, hl, cr);
      if (ctx.ngay_ket_thuc) cnt += replaceLiteralInP(xmlDoc, p, "31/10/2027", ctx.ngay_ket_thuc, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Nhân viên Chăm sóc khách hàng", ctx.chuc_danh, hl, cr);
      if (ctx.luong_dot) cnt += replaceLiteralInP(xmlDoc, p, "5.682.000", ctx.luong_dot, hl, cr);
    } else if (tid === "tpl_6_hd_daotao") {
      const luongInt = ctx.luong_int;
      const fixedOther = 1200000 + 8076000 + 18000000 + 2424000 + 1044000 + 9048000;
      const luong12 = luongInt !== null ? fmtMoneyComma(luongInt * 12) : null;
      const grandTotal = luongInt !== null ? fmtMoneyComma(luongInt * 12 + fixedOther) : null;

      if (ctx.so_hd_short) cnt += replaceLiteralInP(xmlDoc, p, "821/2026", `${ctx.so_hd_short}/${ctx.nam}`, hl, cr);
      if (txt.includes("Hà Nội, Ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /Ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `Ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Nguyễn Văn Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.ngay_sinh) cnt += replaceLiteralInP(xmlDoc, p, "01/01/2000", ctx.ngay_sinh, hl, cr);
      if (ctx.que_quan) cnt += replaceLiteralInP(xmlDoc, p, "Hưng Yên", ctx.que_quan, hl, cr);
      if (ctx.thuong_tru) cnt += replaceLiteralInP(xmlDoc, p, "Thôn Mẫu, Xã Quảng Bị, Hà Nội", ctx.thuong_tru, hl, cr);
      if (ctx.cccd) cnt += replaceLiteralInP(xmlDoc, p, "001200000001", ctx.cccd, hl, cr);
      if (ctx.ngay_cap) cnt += replaceLiteralInP(xmlDoc, p, "20/06/2023", ctx.ngay_cap, hl, cr);
      if (ctx.noi_cap && txt.includes("Cục CS")) cnt += replaceLiteralInP(xmlDoc, p, "Cục CS", ctx.noi_cap, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Nhân viên Chăm sóc khách hàng", ctx.chuc_danh, hl, cr);
      if (txt.includes("36 tháng")) cnt += replaceLiteralInP(xmlDoc, p, "36 tháng", ctx.thoi_han_text, hl, cr);
      if (ctx.ngay_bat_dau) cnt += replaceLiteralInP(xmlDoc, p, "01/11/2026", ctx.ngay_bat_dau, hl, cr);
      if (ctx.ngay_ket_thuc) cnt += replaceLiteralInP(xmlDoc, p, "31/10/2029", ctx.ngay_ket_thuc, hl, cr);
      if (ctx.luong_dot) cnt += replaceLiteralInP(xmlDoc, p, "5.682.000", ctx.luong_dot, hl, cr);
      if (ctx.luong_comma) cnt += replaceLiteralInP(xmlDoc, p, "5,682,000", ctx.luong_comma, hl, cr);
      if (luong12) cnt += replaceLiteralInP(xmlDoc, p, "68,184,000", luong12, hl, cr);
      if (grandTotal) cnt += replaceLiteralInP(xmlDoc, p, "107,976,000", grandTotal, hl, cr);
    } else if (tid === "tpl_7_qd_chamdut") {
      if (ctx.so_hd_short) cnt += replaceRegexInP(xmlDoc, p, /THB-013\s*\/2026/, `${ctx.so_hd_short}/${ctx.nam}`, hl, cr);
      if (txt.includes("Hà Nội, ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.loai_hd_cham_dut && ctx.loai_hd_cham_dut !== "Hợp đồng thử việc") {
        cnt += replaceLiteralInP(xmlDoc, p, "Hợp đồng thử việc", ctx.loai_hd_cham_dut, hl, cr);
      }
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Trần Thị Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.ngay_don_nghi) cnt += replaceLiteralInP(xmlDoc, p, "01/12/2026", ctx.ngay_don_nghi, hl, cr);
      if (ctx.ngay_sinh) cnt += replaceLiteralInP(xmlDoc, p, "02/02/1990", ctx.ngay_sinh, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Tư vấn bán hàng", ctx.chuc_danh, hl, cr);
      if (ctx.ngay_cham_dut) cnt += replaceLiteralInP(xmlDoc, p, "01/01/2027", ctx.ngay_cham_dut, hl, cr);
    } else if (tid === "tpl_8_bb_thoathuan") {
      if (ctx.so_hd_short) cnt += replaceLiteralInP(xmlDoc, p, "THB-013/2026", `${ctx.so_hd_short}/${ctx.nam}`, hl, cr);
      if (txt.includes("Hà Nội, ngày") && ctx.ngay_bat_dau) {
        cnt += replaceRegexInP(xmlDoc, p, /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/, `ngày ${ctx.ngay} tháng ${ctx.thang} năm ${ctx.nam}`, hl, cr);
      }
      if (ctx.ho_ten) cnt += replaceLiteralInP(xmlDoc, p, "Trần Thị Mẫu", ctx.ho_ten, hl, cr);
      if (ctx.chuc_danh) cnt += replaceLiteralInP(xmlDoc, p, "Tư vấn bán hàng", ctx.chuc_danh, hl, cr);
      if (ctx.thuong_tru) cnt += replaceLiteralInP(xmlDoc, p, "Tổ 1, Phường Hòa Bình, tỉnh Phú Thọ", ctx.thuong_tru, hl, cr);
      if (ctx.cccd) cnt += replaceLiteralInP(xmlDoc, p, "001200000002", ctx.cccd, hl, cr);
      if (ctx.ngay_cap) cnt += replaceLiteralInP(xmlDoc, p, "25/06/2021", ctx.ngay_cap, hl, cr);
      if (ctx.noi_cap && txt.includes("Cục cảnh sát")) cnt += replaceLiteralInP(xmlDoc, p, "Cục cảnh sát", ctx.noi_cap, hl, cr);
      if (ctx.loai_hd_cham_dut && txt.includes("hợp đồng thử việc")) {
        cnt += replaceLiteralInP(xmlDoc, p, "hợp đồng thử việc", ctx.loai_hd_cham_dut.toLowerCase(), hl, cr);
      }
      if (ctx.so_hd_cu) cnt += replaceLiteralInP(xmlDoc, p, "THB-013/HĐLĐ/2026", ctx.so_hd_cu, hl, cr);
      if (ctx.ngay_ky_hd_cu) cnt += replaceLiteralInP(xmlDoc, p, "11/11/2026", ctx.ngay_ky_hd_cu, hl, cr);
      if (ctx.ngay_cham_dut) cnt += replaceLiteralInP(xmlDoc, p, "01/01/2027", ctx.ngay_cham_dut, hl, cr);
      if (ctx.ngay_chot_luong) cnt += replaceLiteralInP(xmlDoc, p, "31/12/2026", ctx.ngay_chot_luong, hl, cr);
    }
  }
  return cnt;
}

function applyCustomMappings(templateMeta, xmlDoc, ctx, hl, cr) {
  const mappings = [...(templateMeta.mappings || [])].sort(
    (a, b) => (b.find_text || "").length - (a.find_text || "").length
  );
  const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS(W_NS, "p"));
  let cnt = 0;

  for (const p of paragraphs) {
    if (!getParagraphDirectText(p).trim()) continue;
    for (const m of mappings) {
      const findTxt = m.find_text || "";
      const fk = m.field || "";
      if (!findTxt || !fk || fk === "__ignore__") continue;
      const val = fk.startsWith("custom:")
        ? String((ctx.custom_fields || {})[fk.slice(7)] || "").trim()
        : String(ctx[fk] || "").trim();
      if (val) {
        cnt += replaceLiteralInP(xmlDoc, p, findTxt, val, hl, cr);
      }
    }
  }
  return cnt;
}

// ---------------------------------------------------------------------------
// Public Browser Engine API
// ---------------------------------------------------------------------------

function guessFieldForRedText(text, context = "") {
  const t = (text || "").trim();
  const ctx = (context || "").toLowerCase();
  if (/^\d{9,12}$/.test(t)) return "cccd";
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(t)) {
    if (ctx.includes("sinh")) return "ngay_sinh";
    if (ctx.includes("cấp")) return "ngay_cap";
    if (ctx.includes("đến") && ctx.indexOf(t.toLowerCase()) > ctx.indexOf("đến")) return "ngay_ket_thuc";
    if (ctx.includes("nghỉ") || ctx.includes("chấm dứt")) return "ngay_cham_dut";
    return "ngay_bat_dau";
  }
  if (/ngày\s*\d{1,2}\s*tháng\s*\d{1,2}\s*năm\s*\d{4}/i.test(t)) return "ngay_thang_nam_full";
  if (/^[\d.,]+(\s*(vnđ|đ|vnd))?(\/tháng)?$/i.test(t) && t.replace(/\D/g, "").length >= 6) return "luong";
  if (ctx.includes("số:") || t.includes("/202") || ctx.includes("hđ")) return "so_hd_nam";
  if (ctx.includes("thường trú") || t.toLowerCase().includes("phường") || t.toLowerCase().includes("xã") || t.includes(",")) return "thuong_tru";
  if (ctx.includes("tại:") && ctx.includes("sinh")) return "que_quan";
  if (ctx.includes("chức") || ctx.includes("vị trí") || /nhân viên|tư vấn|kỹ thuật/i.test(t)) return "chuc_danh";
  if (t.toLowerCase().includes("phòng") || ctx.includes("phòng")) return "phong_ban";
  if (ctx.includes("ông/bà") || ctx.includes("họ và tên") || ctx.includes("bên lao động") || ctx.includes("của bà") || ctx.includes("của ông")) return "ho_ten";
  return "__custom__";
}

async function scanRedFieldsInDocx(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docEntry = zip.file("word/document.xml");
  if (!docEntry) throw new Error("File .docx không hợp lệ (thiếu word/document.xml)");
  const xmlStr = await docEntry.async("string");
  const xmlDoc = new DOMParser().parseFromString(xmlStr, "application/xml");

  const found = new Map();
  const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS(W_NS, "p"));
  for (const p of paragraphs) {
    const runs = getDirectRuns(p);
    if (!runs.length) continue;
    const pText = runs.map(getRunText).join("").trim();
    let buf = "";
    let bufType = null;
    const flush = () => {
      const cleaned = buf.trim();
      if (cleaned.length >= 1) {
        if (!found.has(cleaned)) {
          found.set(cleaned, {
            text: cleaned,
            count: 1,
            mark_type: bufType || "red",
            context: pText.slice(0, 140),
            suggested_field: guessFieldForRedText(cleaned, pText),
          });
        } else {
          found.get(cleaned).count++;
        }
      }
      buf = "";
      bufType = null;
    };
    for (const r of runs) {
      const mType = getMarkType(r);
      if (mType) {
        if (bufType && bufType !== mType) flush();
        bufType = mType;
        buf += getRunText(r);
      } else {
        flush();
      }
    }
    flush();
  }
  return Array.from(found.values());
}

async function generateDocxBlob(arrayBuffer, templateMeta, person, { highlightChanges = true, clearRedText = true } = {}) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docEntry = zip.file("word/document.xml");
  if (!docEntry) throw new Error("Mẫu Word không hợp lệ");
  const xmlStr = await docEntry.async("string");
  const xmlDoc = new DOMParser().parseFromString(xmlStr, "application/xml");

  const ctx = buildPersonContext(person);
  let replaced = 0;

  if (templateMeta.builtin) {
    replaced = applyBuiltinHandler(templateMeta.id, xmlDoc, ctx, highlightChanges, clearRedText);
  } else {
    replaced = applyCustomMappings(templateMeta, xmlDoc, ctx, highlightChanges, clearRedText);
  }

  if (clearRedText) {
    clearRemainingRedInXml(xmlDoc);
  }

  const outXml = new XMLSerializer().serializeToString(xmlDoc);
  zip.file("word/document.xml", outXml);
  const blob = await zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    compression: "DEFLATE",
  });

  return {
    blob,
    replaced_count: replaced,
    person_name: ctx.ho_ten,
    template_name: templateMeta.name,
  };
}

window.GlassDocxEngine = {
  scanRedFieldsInDocx,
  generateDocxBlob,
  sanitizeFileName,
};
