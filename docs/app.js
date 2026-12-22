/* GlassHR Contract Studio — Static Online App (GitHub Pages Ready) */

const STORAGE_OPTIONS_KEY = "glasshr_options_v1";
const STORAGE_CUSTOM_TPLS_KEY = "glasshr_custom_templates_v1";
const STORAGE_THEME_CFG_KEY = "glasshr_theme_cfg_v2";
const IDB_NAME = "GlassHR_Templates_DB";
const IDB_STORE = "files";

const THEME_PALETTES = [
  {
    id: "ocean",
    name: "Xanh Đại Dương",
    accent: "#2563eb",
    accent2: "#0ea5e9",
    light: { bg1: "#dceeff", bg2: "#eaf3ff", bg3: "#f0e9ff", bg4: "#dff5f2", orb1: "#7dd3fc", orb2: "#c4b5fd", orb3: "#6ee7b7", orb4: "#fbcfe8" },
    dark: { bg1: "#071324", bg2: "#0c1d38", bg3: "#151633", bg4: "#09212c", orb1: "#0284c7", orb2: "#4f46e5", orb3: "#0d9488", orb4: "#2563eb" },
  },
  {
    id: "violet",
    name: "Tím Oải Hương",
    accent: "#7c3aed",
    accent2: "#a855f7",
    light: { bg1: "#ede9fe", bg2: "#f5f3ff", bg3: "#fce7f3", bg4: "#e0e7ff", orb1: "#c4b5fd", orb2: "#f9a8d4", orb3: "#a5b4fc", orb4: "#ddd6fe" },
    dark: { bg1: "#120a26", bg2: "#1c1238", bg3: "#251133", bg4: "#121530", orb1: "#7c3aed", orb2: "#db2777", orb3: "#6366f1", orb4: "#9333ea" },
  },
  {
    id: "emerald",
    name: "Ngọc Lục Bảo",
    accent: "#059669",
    accent2: "#14b8a6",
    light: { bg1: "#d1fae5", bg2: "#ecfdf5", bg3: "#cffafe", bg4: "#e0f2fe", orb1: "#6ee7b7", orb2: "#5eead4", orb3: "#7dd3fc", orb4: "#a7f3d0" },
    dark: { bg1: "#041c18", bg2: "#082924", bg3: "#08242e", bg4: "#071b24", orb1: "#059669", orb2: "#0d9488", orb3: "#0284c7", orb4: "#10b981" },
  },
  {
    id: "sakura",
    name: "Hồng Anh Đào",
    accent: "#e11d48",
    accent2: "#ec4899",
    light: { bg1: "#ffe4e6", bg2: "#fff1f2", bg3: "#fce7f3", bg4: "#fef3c7", orb1: "#fda4af", orb2: "#f9a8d4", orb3: "#fcd34d", orb4: "#f472b6" },
    dark: { bg1: "#210913", bg2: "#2d0f20", bg3: "#22102c", bg4: "#1b0d1a", orb1: "#e11d48", orb2: "#db2777", orb3: "#9333ea", orb4: "#f43f5e" },
  },
  {
    id: "sunset",
    name: "Cam Hoàng Hôn",
    accent: "#ea580c",
    accent2: "#f59e0b",
    light: { bg1: "#ffedd5", bg2: "#fff7ed", bg3: "#fef3c7", bg4: "#ffe4e6", orb1: "#fdba74", orb2: "#fcd34d", orb3: "#fda4af", orb4: "#fb923c" },
    dark: { bg1: "#1f1007", bg2: "#2c160a", bg3: "#26121a", bg4: "#1c130a", orb1: "#ea580c", orb2: "#d97706", orb3: "#e11d48", orb4: "#f59e0b" },
  },
  {
    id: "slate",
    name: "Bạch Kim Tối Giản",
    accent: "#475569",
    accent2: "#64748b",
    light: { bg1: "#e2e8f0", bg2: "#f1f5f9", bg3: "#e5e7eb", bg4: "#eef2f6", orb1: "#cbd5e1", orb2: "#94a3b8", orb3: "#cbd5e1", orb4: "#e2e8f0" },
    dark: { bg1: "#090d14", bg2: "#111827", bg3: "#18202c", bg4: "#0f172a", orb1: "#334155", orb2: "#475569", orb3: "#1e293b", orb4: "#64748b" },
  },
];

let themeCfg = {
  mode: "light",
  paletteId: "ocean",
  custom: false,
  accent: "#2563eb",
  accent2: "#0ea5e9",
  bg1: "#dceeff",
  bg2: "#f0e9ff",
  blur: 22,
};

const state = {
  templates: [],
  builtinBuffers: new Map(),
  options: {
    positions: [],
    salaries: [],
    departments: [],
    durations: [],
    issue_places: [],
    termination_types: [],
  },
  vnAdmin: [],
  selectedTemplateIds: ["tpl_5_hdct"],
  multiSelect: false,
  people: [],
  editingIndex: -1,
  selectedTtProvince: null,
  stagedUpload: null,
  quickAddCategory: null,
  lastExportFiles: [],
  lastZipUrl: null,
  entryMode: "form",
  quickRows: [],
};

const FIELD_CHOICES = [
  { value: "ho_ten", label: "Họ và tên" },
  { value: "so_hd_nam", label: "Số HĐ / Năm (vd: 821/2026)" },
  { value: "so_hd_short", label: "Số HĐ / Mã NV (vd: 821)" },
  { value: "cccd", label: "Số CCCD" },
  { value: "ngay_cap", label: "Ngày cấp CCCD" },
  { value: "noi_cap", label: "Nơi cấp CCCD" },
  { value: "ngay_sinh", label: "Ngày sinh (dd/mm/yyyy)" },
  { value: "que_quan", label: "Quê quán" },
  { value: "thuong_tru", label: "Địa chỉ thường trú" },
  { value: "chuc_danh", label: "Chức danh / Chức vụ" },
  { value: "phong_ban", label: "Phòng ban" },
  { value: "luong", label: "Mức lương (7.000.000)" },
  { value: "luong_comma", label: "Mức lương phẩy (7,000,000)" },
  { value: "ngay_bat_dau", label: "Ngày bắt đầu / Ngày ký" },
  { value: "ngay_ket_thuc", label: "Ngày kết thúc" },
  { value: "ngay_thang_nam_full", label: "Ngày ... tháng ... năm ..." },
  { value: "thoi_han_text", label: "Thời hạn (vd: 12 tháng)" },
  { value: "ngay_cham_dut", label: "Ngày chấm dứt HĐ" },
  { value: "__custom__", label: "+ Tạo ô nhập riêng (tùy chỉnh)" },
  { value: "__ignore__", label: "— Bỏ qua (không thay) —" },
];

// ---------------------------------------------------------------------------
// IndexedDB Storage for User-Uploaded Custom .docx Templates
// ---------------------------------------------------------------------------

function openTemplateDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPutBuffer(key, arrayBuffer) {
  const db = await openTemplateDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(arrayBuffer, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetBuffer(key) {
  const db = await openTemplateDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDeleteBuffer(key) {
  const db = await openTemplateDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normVN(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function stripAdminPrefix(name) {
  return (name || "")
    .replace(/^(Thành phố|Tỉnh|Phường|Xã|Thị trấn|Đặc khu)\s+/i, "")
    .trim();
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function todayVN() {
  const d = new Date();
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function parseVNDate(str) {
  const m = (str || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const mon = Number(m[2]);
  const yr = Number(m[3]);
  const dt = new Date(yr, mon - 1, day);
  if (dt.getFullYear() !== yr || dt.getMonth() !== mon - 1 || dt.getDate() !== day) return null;
  return dt;
}

function fmtVNDate(dt) {
  if (!dt) return "";
  return `${pad2(dt.getDate())}/${pad2(dt.getMonth() + 1)}/${dt.getFullYear()}`;
}

function computeEndDate(startStr, val, unit, minusOneDay) {
  const dt = parseVNDate(startStr);
  if (!dt || !val || val <= 0) return "";
  const end = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  if (unit === "years") end.setFullYear(end.getFullYear() + Number(val));
  else end.setMonth(end.getMonth() + Number(val));
  if (minusOneDay) end.setDate(end.getDate() - 1);
  return fmtVNDate(end);
}

function formatMoneyDots(str) {
  const digits = (str || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function handleSmartDateInput(el, e) {
  const prevVal = el.value;
  const cursor = el.selectionStart ?? prevVal.length;
  const isDeleting = Boolean(e && e.inputType && e.inputType.startsWith("delete"));

  // Allow digits and '/', normalize '-' or '.' to '/'
  const clean = prevVal.replace(/[-.]/g, "/").replace(/[^\d/]/g, "").slice(0, 10);
  if (clean !== prevVal) {
    const diff = prevVal.length - clean.length;
    el.value = clean;
    const pos = Math.max(0, cursor - diff);
    try { el.setSelectionRange(pos, pos); } catch {}
  }

  // Never rearrange slashes while deleting or editing inside an existing date (e.g. changing day in 22/12/2026)
  if (isDeleting) return;

  // Auto-format only when typing pure digits (no '/' yet)
  if (!clean.includes("/")) {
    if (clean.length > 4) {
      el.value = `${clean.slice(0, 2)}/${clean.slice(2, 4)}/${clean.slice(4, 8)}`;
      try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
    } else if (clean.length > 2) {
      el.value = `${clean.slice(0, 2)}/${clean.slice(2)}`;
      try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
    }
    return;
  }

  // Auto-insert second slash only when appending forward at the very end (e.g. "26/082" -> "26/08/2")
  const parts = clean.split("/");
  if (parts.length === 2 && parts[1].length > 2 && cursor === clean.length) {
    el.value = `${parts[0]}/${parts[1].slice(0, 2)}/${parts[1].slice(2, 6)}`;
    try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
  }
}

function normalizeVnDateString(str) {
  const s = (str || "").trim().replace(/[-.]/g, "/");
  if (!s) return "";
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 2)}/${s.slice(2, 4)}/${s.slice(4, 8)}`;
  }
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    return `${pad2(Number(m[1]))}/${pad2(Number(m[2]))}/${m[3]}`;
  }
  return s;
}

function autoSlashDateInput(el) {
  el.addEventListener("input", (e) => handleSmartDateInput(el, e));
  el.addEventListener("blur", () => {
    const norm = normalizeVnDateString(el.value);
    if (norm && norm !== el.value) {
      el.value = norm;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

function toast(msg, type = "info") {
  const box = document.getElementById("toastBox");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 220);
  }, 3200);
}

function triggerDownloadUrl(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// ---------------------------------------------------------------------------
// Smart Autocomplete Combobox (34 Provinces + 3,321 Wards)
// ---------------------------------------------------------------------------

function attachCombobox({ inputId, dropdownId, getItems, onSelect, formatItem }) {
  const input = document.getElementById(inputId);
  const dd = document.getElementById(dropdownId);
  let activeIdx = -1;
  let currentList = [];

  function render(query) {
    const q = normVN(query);
    const items = getItems() || [];
    let filtered;
    if (!q) {
      filtered = items.slice(0, 60);
    } else {
      const startsShort = [];
      const startsFull = [];
      const contains = [];
      for (const item of items) {
        const shortN = normVN(item.short || stripAdminPrefix(item.label));
        const fullN = normVN(item.label);
        if (shortN.startsWith(q)) startsShort.push(item);
        else if (fullN.startsWith(q)) startsFull.push(item);
        else if (fullN.includes(q) || shortN.includes(q)) contains.push(item);
      }
      filtered = [...startsShort, ...startsFull, ...contains].slice(0, 60);
    }
    currentList = filtered;
    activeIdx = filtered.length ? 0 : -1;

    if (!filtered.length) {
      dd.innerHTML = `<div class="combo-empty">Không thấy kết quả phù hợp — bạn vẫn có thể giữ nguyên chữ đã gõ</div>`;
    } else {
      dd.innerHTML = filtered
        .map((it, idx) => {
          const rendered = formatItem ? formatItem(it) : `<span>${it.label}</span>`;
          return `<div class="combo-item ${idx === activeIdx ? "highlighted" : ""}" data-idx="${idx}">${rendered}</div>`;
        })
        .join("");
    }
    dd.classList.remove("hidden");
  }

  function close() {
    dd.classList.add("hidden");
  }

  function pick(idx) {
    const it = currentList[idx];
    if (!it) return;
    onSelect(it);
    close();
  }

  input.addEventListener("focus", () => render(input.value));
  input.addEventListener("input", () => render(input.value));

  input.addEventListener("keydown", (e) => {
    if (dd.classList.contains("hidden")) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (currentList.length) {
        activeIdx = (activeIdx + 1) % currentList.length;
        updateHighlight();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (currentList.length) {
        activeIdx = (activeIdx - 1 + currentList.length) % currentList.length;
        updateHighlight();
      }
    } else if (e.key === "Enter" && activeIdx >= 0 && currentList.length) {
      e.preventDefault();
      pick(activeIdx);
    } else if (e.key === "Escape") {
      close();
    }
  });

  function updateHighlight() {
    const rows = dd.querySelectorAll(".combo-item");
    rows.forEach((r, i) => {
      r.classList.toggle("highlighted", i === activeIdx);
      if (i === activeIdx) r.scrollIntoView({ block: "nearest" });
    });
  }

  dd.addEventListener("mousedown", (e) => {
    const row = e.target.closest(".combo-item");
    if (row) {
      e.preventDefault();
      pick(Number(row.dataset.idx));
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(`#${inputId}`) && !e.target.closest(`#${dropdownId}`)) {
      close();
    }
  });
}

function updateComposedAddress() {
  const detail = document.getElementById("fTtDetail").value.trim();
  const ward = document.getElementById("fTtWard").value.trim();
  const prov = document.getElementById("fTtProvince").value.trim();
  const shortMode = document.getElementById("optShortAddress").checked;

  const parts = [];
  if (detail) parts.push(detail);
  if (ward) parts.push(shortMode ? stripAdminPrefix(ward) : ward);
  if (prov) parts.push(shortMode ? stripAdminPrefix(prov) : prov);

  if (parts.length) {
    document.getElementById("fThuongTru").value = parts.join(", ");
  }
}

// ---------------------------------------------------------------------------
// Templates & Options Rendering
// ---------------------------------------------------------------------------

function renderTemplates() {
  const list = document.getElementById("templateList");
  document.getElementById("tplCount").textContent = state.templates.length;

  list.innerHTML = state.templates
    .map((t) => {
      const isActive = state.selectedTemplateIds.includes(t.id);
      return `
        <div class="tpl-card ${isActive ? "active" : ""}" data-id="${t.id}">
          <div class="tpl-num">${t.number}</div>
          <div class="tpl-info">
            <div class="tpl-title" title="${t.name}">${t.name}</div>
            <div class="tpl-meta">
              <span class="tpl-cat">${t.category || "Mẫu"}</span>
              ${!t.builtin ? `<span class="tpl-cat">Mới thêm</span>` : ""}
            </div>
          </div>
          ${!t.builtin ? `<button type="button" class="tpl-del-btn" data-del-tpl="${t.id}" title="Xóa mẫu tùy chỉnh">&times;</button>` : ""}
        </div>
      `;
    })
    .join("");

  updateActiveBanner();
  updateContextualSections();
}

function updateActiveBanner() {
  const selected = state.templates.filter((t) => state.selectedTemplateIds.includes(t.id));
  const titleEl = document.getElementById("activeTemplateTitle");
  const descEl = document.getElementById("activeTemplateDesc");
  const catEl = document.getElementById("activeCategory");

  if (selected.length === 1) {
    const t = selected[0];
    catEl.textContent = t.category || "Hợp đồng";
    titleEl.textContent = `${t.number}. ${t.name}`;
    descEl.textContent = t.description || "";
  } else if (selected.length > 1) {
    catEl.textContent = `${selected.length} mẫu`;
    titleEl.textContent = selected.map((t) => t.short_name).join(" + ");
    descEl.textContent = `Mỗi nhân sự trong danh sách sẽ xuất ra đồng thời ${selected.length} file Word tương ứng.`;
  } else {
    catEl.textContent = "Chưa chọn";
    titleEl.textContent = "Vui lòng chọn ít nhất 1 mẫu hợp đồng";
    descEl.textContent = "";
  }
  updateBundleTrainingBar();
  updateExportButtons();
}

function updateContextualSections() {
  const selected = state.templates.filter((t) => state.selectedTemplateIds.includes(t.id));
  const needsTermination = selected.some((t) => t.id === "tpl_7_qd_chamdut" || t.id === "tpl_8_bb_thoathuan");
  document.getElementById("terminationGroup").classList.toggle("hidden", !needsTermination);

  const customDefs = [];
  const seenKeys = new Set();
  for (const t of selected) {
    for (const cf of t.custom_fields || []) {
      if (!seenKeys.has(cf.key)) {
        seenKeys.add(cf.key);
        customDefs.push(cf);
      }
    }
  }
  const cGroup = document.getElementById("customFieldsGroup");
  const cContainer = document.getElementById("customFieldsContainer");
  if (customDefs.length) {
    cGroup.classList.remove("hidden");
    cContainer.innerHTML = customDefs
      .map(
        (cf) => `
      <div class="field">
        <label>${cf.label}</label>
        <input type="text" class="glass-input custom-field-input" data-ckey="${cf.key}" placeholder="Mẫu cũ: ${cf.sample || ""}" />
      </div>
    `
      )
      .join("");
  } else {
    cGroup.classList.add("hidden");
    cContainer.innerHTML = "";
  }
  if (typeof renderQuickEntry === "function" && state.quickRows.length) {
    renderQuickEntry();
  }
}

function applyTemplateDefaults(tpl) {
  if (!tpl) return;
  if (tpl.default_duration) {
    document.getElementById("fThoiHanVal").value = tpl.default_duration.value;
    document.getElementById("fThoiHanUnit").value = tpl.default_duration.unit;
    document.getElementById("optMinusOneDay").checked = tpl.default_duration.unit === "years";
    recalcEndDate();
    syncDurationChips();
  }
  if (tpl.default_salary && state.editingIndex === -1) {
    document.getElementById("fLuong").value = tpl.default_salary;
    syncSalaryChips();
  }
  if (typeof syncQuickEmptyRowDefaults === "function") {
    syncQuickEmptyRowDefaults(tpl);
  }
}

function renderOptions() {
  const posBar = document.getElementById("positionChips");
  const curPos = document.getElementById("fChucDanh").value.trim();
  posBar.innerHTML = (state.options.positions || [])
    .map((p) => `<span class="chip ${curPos === p ? "selected" : ""}" data-pos="${p}">${p}</span>`)
    .join("");

  const salBar = document.getElementById("salaryChips");
  const curSal = document.getElementById("fLuong").value.trim();
  salBar.innerHTML = (state.options.salaries || [])
    .map((s) => `<span class="chip ${curSal === s ? "selected" : ""}" data-sal="${s}">${s} đ</span>`)
    .join("");

  const durBar = document.getElementById("durationChips");
  const curV = Number(document.getElementById("fThoiHanVal").value);
  const curU = document.getElementById("fThoiHanUnit").value;
  durBar.innerHTML = (state.options.durations || [])
    .map(
      (d) =>
        `<span class="chip ${d.value === curV && d.unit === curU ? "selected" : ""}" data-dval="${d.value}" data-dunit="${d.unit}">${d.label}</span>`
    )
    .join("");

  fillSelect("fPhongBan", state.options.departments || []);
  fillSelect("fNoiCap", state.options.issue_places || []);
  fillSelect("fLoaiHdChamDut", state.options.termination_types || ["Hợp đồng thử việc", "Hợp đồng lao động"]);
}

function fillSelect(id, items) {
  const el = document.getElementById(id);
  const prev = el.value;
  el.innerHTML = items.map((x) => `<option value="${x}">${x}</option>`).join("");
  if (prev && items.includes(prev)) el.value = prev;
}

function syncPositionChips() {
  const val = document.getElementById("fChucDanh").value.trim();
  document.querySelectorAll("#positionChips .chip").forEach((c) => c.classList.toggle("selected", c.dataset.pos === val));
}

function syncSalaryChips() {
  const val = document.getElementById("fLuong").value.trim();
  document.querySelectorAll("#salaryChips .chip").forEach((c) => c.classList.toggle("selected", c.dataset.sal === val));
}

function syncDurationChips() {
  const v = Number(document.getElementById("fThoiHanVal").value);
  const u = document.getElementById("fThoiHanUnit").value;
  document.querySelectorAll("#durationChips .chip").forEach((c) => {
    c.classList.toggle("selected", Number(c.dataset.dval) === v && c.dataset.dunit === u);
  });
}

function recalcEndDate() {
  const startStr = document.getElementById("fNgayBatDau").value.trim();
  const val = Number(document.getElementById("fThoiHanVal").value);
  const unit = document.getElementById("fThoiHanUnit").value;
  const minusOne = document.getElementById("optMinusOneDay").checked;
  const computed = computeEndDate(startStr, val, unit, minusOne);
  if (computed) document.getElementById("fNgayKetThuc").value = computed;
}

// ---------------------------------------------------------------------------
// Form & Batch Queue
// ---------------------------------------------------------------------------

function readPersonFromForm() {
  const custom_fields = {};
  document.querySelectorAll(".custom-field-input").forEach((inp) => {
    custom_fields[inp.dataset.ckey] = inp.value.trim();
  });
  return {
    ho_ten: document.getElementById("fHoTen").value.trim(),
    so_hd: document.getElementById("fSoHd").value.trim(),
    ngay_sinh: document.getElementById("fNgaySinh").value.trim(),
    cccd: document.getElementById("fCccd").value.trim(),
    ngay_cap: document.getElementById("fNgayCap").value.trim(),
    noi_cap: document.getElementById("fNoiCap").value.trim(),
    que_quan: document.getElementById("fQueQuan").value.trim(),
    tt_province: document.getElementById("fTtProvince").value.trim(),
    tt_ward: document.getElementById("fTtWard").value.trim(),
    tt_detail: document.getElementById("fTtDetail").value.trim(),
    thuong_tru: document.getElementById("fThuongTru").value.trim(),
    chuc_danh: document.getElementById("fChucDanh").value.trim(),
    phong_ban: document.getElementById("fPhongBan").value.trim(),
    luong: document.getElementById("fLuong").value.trim(),
    ngay_bat_dau: document.getElementById("fNgayBatDau").value.trim(),
    thoi_han_value: Number(document.getElementById("fThoiHanVal").value) || 1,
    thoi_han_unit: document.getElementById("fThoiHanUnit").value,
    ngay_ket_thuc: document.getElementById("fNgayKetThuc").value.trim(),
    loai_hd_cham_dut: document.getElementById("fLoaiHdChamDut").value,
    ngay_don_nghi: document.getElementById("fNgayDonNghi").value.trim(),
    ngay_cham_dut: document.getElementById("fNgayChamDut").value.trim(),
    so_hd_cu: document.getElementById("fSoHdCu").value.trim(),
    ngay_ky_hd_cu: document.getElementById("fNgayKyHdCu").value.trim(),
    ngay_chot_luong: document.getElementById("fNgayChotLuong").value.trim(),
    custom_fields,
  };
}

function writePersonToForm(p) {
  document.getElementById("fHoTen").value = p.ho_ten || "";
  document.getElementById("fSoHd").value = p.so_hd || "";
  document.getElementById("fNgaySinh").value = p.ngay_sinh || "";
  document.getElementById("fCccd").value = p.cccd || "";
  document.getElementById("fNgayCap").value = p.ngay_cap || "";
  if (p.noi_cap) document.getElementById("fNoiCap").value = p.noi_cap;
  document.getElementById("fQueQuan").value = p.que_quan || "";
  document.getElementById("fTtProvince").value = p.tt_province || "";
  state.selectedTtProvince = state.vnAdmin.find((x) => x.name === p.tt_province || x.short === p.tt_province) || null;
  document.getElementById("fTtWard").value = p.tt_ward || "";
  document.getElementById("fTtDetail").value = p.tt_detail || "";
  document.getElementById("fThuongTru").value = p.thuong_tru || "";
  document.getElementById("fChucDanh").value = p.chuc_danh || "";
  if (p.phong_ban) document.getElementById("fPhongBan").value = p.phong_ban;
  document.getElementById("fLuong").value = p.luong || "";
  document.getElementById("fNgayBatDau").value = p.ngay_bat_dau || todayVN();
  document.getElementById("fThoiHanVal").value = p.thoi_han_value || 1;
  document.getElementById("fThoiHanUnit").value = p.thoi_han_unit || "years";
  document.getElementById("fNgayKetThuc").value = p.ngay_ket_thuc || "";
  if (p.loai_hd_cham_dut) document.getElementById("fLoaiHdChamDut").value = p.loai_hd_cham_dut;
  document.getElementById("fNgayDonNghi").value = p.ngay_don_nghi || "";
  document.getElementById("fNgayChamDut").value = p.ngay_cham_dut || "";
  document.getElementById("fSoHdCu").value = p.so_hd_cu || "";
  document.getElementById("fNgayKyHdCu").value = p.ngay_ky_hd_cu || "";
  document.getElementById("fNgayChotLuong").value = p.ngay_chot_luong || "";
  const cf = p.custom_fields || {};
  document.querySelectorAll(".custom-field-input").forEach((inp) => {
    inp.value = cf[inp.dataset.ckey] || "";
  });
  syncPositionChips();
  syncSalaryChips();
  syncDurationChips();
}

function clearPersonalFieldsForNext() {
  document.getElementById("fHoTen").value = "";
  const prevSo = document.getElementById("fSoHd").value.trim();
  if (/^\d+$/.test(prevSo)) document.getElementById("fSoHd").value = String(Number(prevSo) + 1);
  else document.getElementById("fSoHd").value = "";
  document.getElementById("fNgaySinh").value = "";
  document.getElementById("fCccd").value = "";
  document.getElementById("fNgayCap").value = "";
  document.getElementById("fQueQuan").value = "";
  document.getElementById("fTtProvince").value = "";
  document.getElementById("fTtWard").value = "";
  document.getElementById("fTtDetail").value = "";
  document.getElementById("fThuongTru").value = "";
  state.selectedTtProvince = null;
  document.getElementById("fHoTen").focus();
}

function setEditMode(idx) {
  state.editingIndex = idx;
  const isEdit = idx >= 0;
  document.getElementById("editingBadge").classList.toggle("hidden", !isEdit);
  document.getElementById("btnCancelEdit").classList.toggle("hidden", !isEdit);
  document.getElementById("editingIndex").textContent = isEdit ? idx + 1 : "";
  document.getElementById("btnAddLabel").textContent = isEdit ? "Cập nhật nhân sự" : "Thêm vào danh sách xuất";
}

function renderQueueTable() {
  const tbody = document.getElementById("queueTableBody");
  const n = state.people.length;
  document.getElementById("queueCountBadge").textContent = n;
  document.getElementById("queueTableCount").textContent = n;
  updateExportButtons();

  if (!n) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="9">Chưa có nhân sự nào trong danh sách. Điền form phía trên rồi bấm <strong>“Thêm vào danh sách xuất”</strong> (hoặc bấm <strong>“Xuất nhanh”</strong> cho 1 người).</td></tr>`;
    return;
  }

  tbody.innerHTML = state.people
    .map(
      (p, idx) => `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td><strong>${p.ho_ten}</strong><div class="muted-xs">${p.thuong_tru || p.que_quan || ""}</div></td>
        <td>${p.so_hd || "—"}</td>
        <td>${p.ngay_sinh || "—"}</td>
        <td>${p.cccd || "—"}</td>
        <td>${p.chuc_danh || "—"}</td>
        <td>${p.luong ? p.luong + " đ" : "—"}</td>
        <td>${p.ngay_bat_dau || "—"} → ${p.ngay_ket_thuc || "—"}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="icon-btn" data-edit="${idx}">Sửa</button>
            <button type="button" class="icon-btn" data-dup="${idx}">Nhân bản</button>
            <button type="button" class="icon-btn danger" data-del="${idx}">Xóa</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

function isBundleTrainingActive() {
  const hasHdct = state.selectedTemplateIds.includes("tpl_5_hdct");
  const chk = document.getElementById("optBundleTraining");
  return hasHdct && Boolean(chk && chk.checked);
}

function getEffectiveExportTemplateIds() {
  const ids = [...state.selectedTemplateIds];
  if (isBundleTrainingActive() && !ids.includes("tpl_6_hd_daotao")) {
    ids.push("tpl_6_hd_daotao");
  }
  return ids;
}

function updateBundleTrainingBar() {
  const bar = document.getElementById("bundleTrainingBar");
  const chk = document.getElementById("optBundleTraining");
  const sub = document.getElementById("bundlePreviewSub");
  if (!bar || !chk) return;

  const hasHdct = state.selectedTemplateIds.includes("tpl_5_hdct");
  const manualHasTraining = state.selectedTemplateIds.includes("tpl_6_hd_daotao");
  const showBar = hasHdct && !manualHasTraining;

  bar.classList.toggle("hidden", !showBar);
  if (!showBar && !hasHdct) {
    chk.checked = false;
  }
  bar.classList.toggle("checked", showBar && chk.checked);

  if (sub && showBar) {
    const startStr = (document.getElementById("fNgayBatDau")?.value || "").trim() || todayVN();
    const minusOne = document.getElementById("optMinusOneDay")?.checked ?? true;
    const end3y = computeEndDate(startStr, 3, "years", minusOne);
    sub.textContent = end3y
      ? `Lấy nguyên thông tin đã nhập — riêng HĐ Đào tạo tự giữ đúng 3 năm (${startStr} → ${end3y}) & tự tính bảng chi phí.`
      : "Lấy nguyên toàn bộ thông tin đã nhập — riêng thời hạn HĐ Đào tạo tự tính đúng 3 năm (36 tháng).";
  }

  // Update "Xuất nhanh người đang nhập" button text so user sees immediately
  const quickBtn = document.getElementById("btnExportCurrent");
  if (quickBtn) {
    const svg = quickBtn.querySelector("svg")?.outerHTML || "";
    const bundled = isBundleTrainingActive();
    quickBtn.innerHTML = `${svg} ${bundled ? "Xuất nhanh (HĐCT + HĐ Đào tạo 3 năm)" : "Xuất nhanh người đang nhập"}`;
  }
}

function updateExportButtons() {
  const nPeople = state.people.length;
  const effIds = getEffectiveExportTemplateIds();
  const nTpl = effIds.length;
  const totalFiles = nPeople * nTpl;
  const btn = document.getElementById("btnExportAll");
  const lbl = document.getElementById("btnExportAllLabel");
  const bundled = isBundleTrainingActive();
  btn.disabled = totalFiles === 0;
  if (totalFiles > 0) {
    lbl.textContent = bundled
      ? `Xuất ${totalFiles} file Word (${nPeople} người • kèm HĐĐT 3 năm)`
      : `Xuất ${totalFiles} file Word (${nPeople} người)`;
  } else {
    lbl.textContent = "Xuất file Word";
  }
  if (typeof updateQuickEntryCounters === "function") {
    updateQuickEntryCounters();
  }
}

// ---------------------------------------------------------------------------
// Load Template Buffer & Client-Side Batch DOCX Export
// ---------------------------------------------------------------------------

async function getTemplateArrayBuffer(tpl) {
  if (tpl.builtin) {
    if (state.builtinBuffers.has(tpl.id)) {
      return state.builtinBuffers.get(tpl.id).slice(0);
    }
    const url = `./templates/${encodeURIComponent(tpl.filename)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Không tải được mẫu: ${tpl.name}`);
    const buf = await res.arrayBuffer();
    state.builtinBuffers.set(tpl.id, buf);
    return buf.slice(0);
  } else {
    const buf = await idbGetBuffer(tpl.id);
    if (!buf) throw new Error(`Không tìm thấy file đã lưu của mẫu: ${tpl.name}`);
    return buf.slice(0);
  }
}

async function runExport(peopleList) {
  const exportTemplateIds = getEffectiveExportTemplateIds();
  if (!exportTemplateIds.length) {
    toast("Vui lòng chọn ít nhất 1 mẫu hợp đồng bên trái!", "error");
    return;
  }
  if (!peopleList.length) {
    toast("Vui lòng nhập ít nhất 1 nhân sự!", "error");
    return;
  }

  const highlightChanges = document.getElementById("optHighlight").checked;
  const clearRedText = document.getElementById("optClearRed").checked;
  const hasHdctInExport = exportTemplateIds.includes("tpl_5_hdct");
  const minusOneForTraining =
    state.entryMode === "quick"
      ? (document.getElementById("qeOptMinusOne")?.checked ?? true)
      : (document.getElementById("optMinusOneDay")?.checked ?? true);

  // Revoke previous object URLs
  for (const f of state.lastExportFiles) {
    if (f.url) URL.revokeObjectURL(f.url);
  }
  if (state.lastZipUrl) URL.revokeObjectURL(state.lastZipUrl);
  state.lastExportFiles = [];
  state.lastZipUrl = null;

  try {
    const totalExpected = peopleList.length * exportTemplateIds.length;
    toast(`Đang tạo ${totalExpected} file Word...`, "info");

    const bundleZip = new JSZip();
    const usedNames = new Set();
    const generated = [];

    // Preload buffers for selected templates
    const tplEntries = [];
    for (const tid of exportTemplateIds) {
      const tpl = state.templates.find((t) => t.id === tid);
      if (!tpl) continue;
      const tplBuf = await getTemplateArrayBuffer(tpl);
      tplEntries.push({ tpl, tplBuf });
    }

    // Group generated files per person so HĐCT + HĐ Đào tạo pairs appear together cleanly
    for (let i = 0; i < peopleList.length; i++) {
      const basePerson = peopleList[i];
      for (const { tpl, tplBuf } of tplEntries) {
        // When exporting HĐ Đào tạo alongside HĐCT, keep ALL employee data identical
        // but ALWAYS enforce 3 years (36 months) duration for HĐ Đào tạo!
        let personForTpl = basePerson;
        let extraNote = "";
        if (tpl.id === "tpl_6_hd_daotao" && hasHdctInExport) {
          const startDate = normalizeVnDateString(basePerson.ngay_bat_dau) || todayVN();
          const end3y = computeEndDate(startDate, 3, "years", minusOneForTraining);
          personForTpl = {
            ...basePerson,
            ngay_bat_dau: startDate,
            thoi_han_value: 3,
            thoi_han_unit: "years",
            ngay_ket_thuc: end3y || basePerson.ngay_ket_thuc,
          };
          extraNote = end3y ? ` • Thời hạn 3 năm (${startDate} → ${end3y})` : " • Thời hạn 3 năm";
        }

        const pName = window.GlassDocxEngine.sanitizeFileName(personForTpl.ho_ten || `NhanSu_${i + 1}`);
        const tShort = window.GlassDocxEngine.sanitizeFileName(tpl.short_name || tpl.name);
        const base = `${tShort} - ${pName}`;
        let fname = `${base}.docx`;
        let dup = 2;
        while (usedNames.has(fname.toLowerCase())) {
          fname = `${base} (${dup}).docx`;
          dup++;
        }
        usedNames.add(fname.toLowerCase());

        const res = await window.GlassDocxEngine.generateDocxBlob(tplBuf, tpl, personForTpl, {
          highlightChanges,
          clearRedText,
        });
        const url = URL.createObjectURL(res.blob);
        bundleZip.file(fname, res.blob);
        generated.push({
          filename: fname,
          url,
          replaced_count: res.replaced_count,
          person_name: res.person_name,
          template_name: res.template_name + extraNote,
        });
      }
    }

    const zipBlob = await bundleZip.generateAsync({ type: "blob" });
    const now = new Date();
    const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}_${pad2(now.getHours())}${pad2(now.getMinutes())}`;
    const zipUrl = URL.createObjectURL(zipBlob);
    state.lastExportFiles = generated;
    state.lastZipUrl = zipUrl;

    const zipBtn = document.getElementById("btnDownloadZip");
    zipBtn.href = zipUrl;
    zipBtn.download = `HoSo_HopDong_${stamp}.zip`;

    document.getElementById("exportSummaryText").textContent =
      `Đã tạo xong ${generated.length} file Word. ` +
      (highlightChanges ? "Các thông tin mới thay thế đã được tự động bôi vàng để bạn soát nhanh." : "");

    document.getElementById("exportFileList").innerHTML = generated
      .map(
        (f) => `
        <div class="export-item">
          <div>
            <div class="export-item-title">${f.filename}<span class="hl-pill">${f.replaced_count} vị trí đã sửa</span></div>
            <div class="export-item-sub">${f.template_name} • ${f.person_name}</div>
          </div>
          <a class="btn btn-glass btn-xs" href="${f.url}" download="${f.filename}">Tải .docx</a>
        </div>
      `
      )
      .join("");

    document.getElementById("modalExportResult").classList.remove("hidden");
    toast(`Đã xuất thành công ${generated.length} file Word!`, "success");

    // If only 1 file, also auto-trigger download for instant convenience? Keep modal open so user sees highlights count!
  } catch (err) {
    console.error(err);
    toast("Lỗi khi xuất file: " + err.message, "error");
  }
}

// ---------------------------------------------------------------------------
// Add Custom Template Modal (Browser-side RED Scanner + IndexedDB)
// ---------------------------------------------------------------------------

function renderRedMappings(items) {
  const list = document.getElementById("redMappingList");
  document.getElementById("redFoundCount").textContent = items.length;
  const optsHtml = (selectedVal) =>
    FIELD_CHOICES.map((c) => `<option value="${c.value}" ${c.value === selectedVal ? "selected" : ""}>${c.label}</option>`).join("");

  list.innerHTML = items
    .map((it, idx) => {
      const sel = it.suggested_field || "__custom__";
      const isCustom = sel === "__custom__";
      const badge =
        it.mark_type === "yellow"
          ? `<span class="mark-badge yellow">Bôi vàng</span>`
          : `<span class="mark-badge red">Chữ đỏ</span>`;
      const escText = (it.text || "").replace(/"/g, "&quot;");
      return `
      <div class="mapping-row" data-midx="${idx}">
        <div>
          <div style="margin-bottom:4px">${badge}</div>
          <input type="text" class="glass-input map-find" value="${escText}" style="color:${it.mark_type === "yellow" ? "#ca8a04" : "#dc2626"};font-weight:600;padding:6px 9px;font-size:0.81rem" />
          ${it.context ? `<div class="red-ctx">${it.context.slice(0, 75)}</div>` : ""}
        </div>
        <div>
          <select class="glass-input glass-select map-field" style="padding:7px 9px;font-size:0.81rem">
            ${optsHtml(sel)}
          </select>
          <input type="text" class="glass-input custom-label-input map-custom-label ${isCustom ? "" : "hidden"}" value="${escText}" placeholder="Tên ô nhập (VD: ABC, Biển số...)" />
        </div>
        <button type="button" class="icon-btn danger map-remove">&times;</button>
      </div>
    `;
    })
    .join("");
}

async function handleTemplateFileSelected(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".docx")) {
    toast("Bản web online hỗ trợ file .docx (nếu là .doc cũ, bạn mở Word rồi Lưu dưới dạng .docx nhé!)", "error");
    return;
  }

  const loading = document.getElementById("scanLoading");
  const cfgSec = document.getElementById("tplConfigSection");
  loading.classList.remove("hidden");
  cfgSec.classList.add("hidden");
  document.getElementById("btnSaveNewTemplate").disabled = true;

  try {
    const arrayBuffer = await file.arrayBuffer();
    const redFields = await window.GlassDocxEngine.scanRedFieldsInDocx(arrayBuffer);
    const stem = file.name.replace(/\.docx$/i, "");

    state.stagedUpload = {
      filename: file.name,
      arrayBuffer,
      redFields,
    };
    document.getElementById("newTplName").value = stem;
    renderRedMappings(redFields);
    cfgSec.classList.remove("hidden");
    document.getElementById("btnSaveNewTemplate").disabled = false;
    toast(`Đã quét xong! Tìm thấy ${redFields.length} vùng chữ đỏ / bôi vàng.`, "success");
  } catch (err) {
    toast("Không đọc được file .docx: " + err.message, "error");
  } finally {
    loading.classList.add("hidden");
  }
}

// ---------------------------------------------------------------------------
// Quick Add Preset Options (Persisted in localStorage)
// ---------------------------------------------------------------------------

const QUICK_ADD_META = {
  positions: { title: "Thêm chức danh mới", label: "Tên chức danh / chức vụ", placeholder: "VD: Cố vấn dịch vụ" },
  salaries: { title: "Thêm mức lương mới", label: "Mức lương (VNĐ)", placeholder: "VD: 6.500.000" },
  departments: { title: "Thêm phòng ban mới", label: "Tên phòng / ban", placeholder: "VD: Phòng Kế toán" },
  issue_places: { title: "Thêm nơi cấp CCCD mới", label: "Cơ quan cấp", placeholder: "VD: Cục Cảnh sát QLHC về TTXH" },
};

function persistOptions() {
  localStorage.setItem(STORAGE_OPTIONS_KEY, JSON.stringify(state.options));
}

function persistCustomTemplates() {
  const customs = state.templates.filter((t) => !t.builtin);
  localStorage.setItem(STORAGE_CUSTOM_TPLS_KEY, JSON.stringify(customs));
}

function openQuickAdd(category) {
  state.quickAddCategory = category;
  const meta = QUICK_ADD_META[category];
  if (!meta) return;
  document.getElementById("quickAddTitle").textContent = meta.title;
  document.getElementById("quickAddLabel").textContent = meta.label;
  const inp = document.getElementById("quickAddInput");
  inp.value = "";
  inp.placeholder = meta.placeholder;
  document.getElementById("modalQuickAdd").classList.remove("hidden");
  setTimeout(() => inp.focus(), 50);
}

function saveNewOption(category, value) {
  let cleanVal = value;
  if (category === "salaries" && typeof value === "string") {
    cleanVal = formatMoneyDots(value) || value.trim();
  }
  if (category === "durations") {
    const exists = state.options.durations.some((d) => d.value === cleanVal.value && d.unit === cleanVal.unit);
    if (!exists) state.options.durations.push(cleanVal);
  } else {
    const str = String(cleanVal).trim();
    if (str && !state.options[category].includes(str)) {
      state.options[category].push(str);
    }
    cleanVal = str;
  }
  persistOptions();
  renderOptions();
  return cleanVal;
}

// ---------------------------------------------------------------------------
// Frosted Glass Theme & Color Studio
// ---------------------------------------------------------------------------

function hexToRgba(hex, alpha) {
  const clean = (hex || "#2563eb").replace("#", "");
  if (clean.length !== 6) return `rgba(37,99,235,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyThemeConfig(save = true) {
  const root = document.documentElement;
  const isDark = themeCfg.mode === "dark";
  document.body.setAttribute("data-theme", isDark ? "dark" : "light");

  const pal = THEME_PALETTES.find((p) => p.id === themeCfg.paletteId) || THEME_PALETTES[0];
  const tone = isDark ? pal.dark : pal.light;

  const accent = themeCfg.custom ? themeCfg.accent : pal.accent;
  const accent2 = themeCfg.custom ? themeCfg.accent2 || themeCfg.accent : pal.accent2;
  const bg1 = themeCfg.custom ? themeCfg.bg1 : tone.bg1;
  const bg2 = themeCfg.custom ? themeCfg.bg2 : tone.bg2;
  const bg3 = themeCfg.custom ? themeCfg.bg2 : tone.bg3;
  const bg4 = themeCfg.custom ? themeCfg.bg1 : tone.bg4;

  root.style.setProperty("--accent", accent);
  root.style.setProperty("--accent-2", accent2);
  root.style.setProperty("--accent-glow", hexToRgba(accent, 0.28));
  root.style.setProperty("--bg-1", bg1);
  root.style.setProperty("--bg-2", bg2);
  root.style.setProperty("--bg-3", bg3);
  root.style.setProperty("--bg-4", bg4);
  root.style.setProperty("--orb-1", themeCfg.custom ? accent : tone.orb1);
  root.style.setProperty("--orb-2", themeCfg.custom ? accent2 : tone.orb2);
  root.style.setProperty("--orb-3", themeCfg.custom ? bg2 : tone.orb3);
  root.style.setProperty("--orb-4", themeCfg.custom ? accent : tone.orb4);
  root.style.setProperty("--glass-blur", `${themeCfg.blur || 22}px`);

  // Sync UI controls inside theme popover
  document.querySelectorAll(".mode-opt").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === themeCfg.mode);
  });
  document.querySelectorAll(".palette-card").forEach((card) => {
    card.classList.toggle("active", !themeCfg.custom && card.dataset.pal === themeCfg.paletteId);
  });
  const pickAccent = document.getElementById("pickAccent");
  const pickBg1 = document.getElementById("pickBg1");
  const pickBg2 = document.getElementById("pickBg2");
  const pickBlur = document.getElementById("pickBlur");
  if (pickAccent) pickAccent.value = accent;
  if (pickBg1) pickBg1.value = bg1;
  if (pickBg2) pickBg2.value = bg3;
  if (pickBlur) pickBlur.value = themeCfg.blur || 22;
  const blurLbl = document.getElementById("blurValLabel");
  if (blurLbl) blurLbl.textContent = `${themeCfg.blur || 22}px`;

  if (save) {
    localStorage.setItem(STORAGE_THEME_CFG_KEY, JSON.stringify(themeCfg));
  }
}

function initThemeStudio() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_THEME_CFG_KEY) || "null");
    if (saved && typeof saved === "object") {
      themeCfg = { ...themeCfg, ...saved };
    }
  } catch {}

  const grid = document.getElementById("paletteGrid");
  grid.innerHTML = THEME_PALETTES.map(
    (p) => `
      <button type="button" class="palette-card" data-pal="${p.id}">
        <span class="palette-preview" style="background:linear-gradient(135deg, ${p.accent}, ${p.accent2})"></span>
        <span>${p.name}</span>
      </button>
    `
  ).join("");

  applyThemeConfig(false);

  const pop = document.getElementById("themePopover");
  document.getElementById("btnOpenThemeMenu").addEventListener("click", (e) => {
    e.stopPropagation();
    pop.classList.toggle("hidden");
  });
  document.getElementById("btnCloseTheme").addEventListener("click", () => pop.classList.add("hidden"));
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#themePickerWrap")) pop.classList.add("hidden");
  });

  document.querySelectorAll(".mode-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      themeCfg.mode = btn.dataset.mode;
      themeCfg.custom = false;
      applyThemeConfig(true);
    });
  });

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".palette-card");
    if (!card) return;
    themeCfg.paletteId = card.dataset.pal;
    themeCfg.custom = false;
    applyThemeConfig(true);
  });

  const onCustomColor = () => {
    themeCfg.custom = true;
    themeCfg.accent = document.getElementById("pickAccent").value;
    themeCfg.accent2 = themeCfg.accent;
    themeCfg.bg1 = document.getElementById("pickBg1").value;
    themeCfg.bg2 = document.getElementById("pickBg2").value;
    applyThemeConfig(true);
  };
  document.getElementById("pickAccent").addEventListener("input", onCustomColor);
  document.getElementById("pickBg1").addEventListener("input", onCustomColor);
  document.getElementById("pickBg2").addEventListener("input", onCustomColor);

  document.getElementById("pickBlur").addEventListener("input", (e) => {
    themeCfg.blur = Number(e.target.value) || 22;
    applyThemeConfig(true);
  });

  document.getElementById("btnResetTheme").addEventListener("click", () => {
    themeCfg = { mode: "light", paletteId: "ocean", custom: false, accent: "#2563eb", accent2: "#0ea5e9", bg1: "#dceeff", bg2: "#f0e9ff", blur: 22 };
    applyThemeConfig(true);
    toast("Đã khôi phục giao diện mặc định!", "info");
  });
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

async function init() {
  initThemeStudio();

  const [tplRes, optRes, vnRes] = await Promise.all([
    fetch("./data/templates_config.json").then((r) => r.json()),
    fetch("./data/options.json").then((r) => r.json()),
    fetch("./data/vn_admin_2025.json").then((r) => r.json()),
  ]);

  // Merge localStorage saved options
  const savedOpts = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_OPTIONS_KEY) || "null"); } catch { return null; }
  })();
  state.options = savedOpts ? { ...optRes, ...savedOpts } : optRes;

  // Merge custom uploaded templates from localStorage
  const savedCustomTpls = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_CUSTOM_TPLS_KEY) || "[]"); } catch { return []; }
  })();
  state.templates = [...tplRes, ...savedCustomTpls];
  state.vnAdmin = vnRes;

  const defTpl = state.templates.find((t) => t.id === "tpl_5_hdct") || state.templates[0];
  if (defTpl) state.selectedTemplateIds = [defTpl.id];

  renderTemplates();
  renderOptions();

  document.getElementById("fNgayBatDau").value = todayVN();
  document.getElementById("fChucDanh").value = state.options.positions[0] || "";
  document.getElementById("fLuong").value = defTpl?.default_salary || "5.682.000";
  applyTemplateDefaults(defTpl);
  syncPositionChips();
  syncSalaryChips();
  recalcEndDate();

  document.querySelectorAll(".date-input").forEach(autoSlashDateInput);

  ["fNgayBatDau", "fThoiHanVal", "fThoiHanUnit", "optMinusOneDay"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => { recalcEndDate(); syncDurationChips(); updateBundleTrainingBar(); });
    document.getElementById(id).addEventListener("change", () => { recalcEndDate(); syncDurationChips(); updateBundleTrainingBar(); });
  });

  const optBundle = document.getElementById("optBundleTraining");
  if (optBundle) {
    optBundle.addEventListener("change", () => {
      updateBundleTrainingBar();
      updateExportButtons();
    });
  }

  document.getElementById("fLuong").addEventListener("input", syncSalaryChips);
  document.getElementById("fLuong").addEventListener("blur", (e) => {
    const fmt = formatMoneyDots(e.target.value);
    if (fmt) e.target.value = fmt;
    syncSalaryChips();
  });
  document.getElementById("fChucDanh").addEventListener("input", syncPositionChips);

  // Autocomplete Comboboxes (34 Merged Provinces + 3,321 Wards)
  attachCombobox({
    inputId: "fQueQuan",
    dropdownId: "ddQueQuan",
    getItems: () =>
      state.vnAdmin.map((p) => ({
        label: p.short,
        fullName: p.name,
        short: p.short,
        wardCount: (p.wards || []).length,
      })),
    formatItem: (it) =>
      `<span><strong>${it.short}</strong> <span class="combo-sub">(${it.fullName})</span></span><span class="combo-sub">${it.wardCount} xã/phường</span>`,
    onSelect: (it) => { document.getElementById("fQueQuan").value = it.short; },
  });

  attachCombobox({
    inputId: "fTtProvince",
    dropdownId: "ddTtProvince",
    getItems: () => state.vnAdmin.map((p) => ({ label: p.name, short: p.short, raw: p })),
    formatItem: (it) => `<span><strong>${it.label}</strong></span><span class="combo-sub">${(it.raw.wards || []).length} xã/phường mới</span>`,
    onSelect: (it) => {
      state.selectedTtProvince = it.raw;
      document.getElementById("fTtProvince").value = it.label;
      document.getElementById("fTtWard").value = "";
      updateComposedAddress();
      document.getElementById("fTtWard").focus();
    },
  });

  attachCombobox({
    inputId: "fTtWard",
    dropdownId: "ddTtWard",
    getItems: () => {
      if (state.selectedTtProvince) {
        return (state.selectedTtProvince.wards || []).map((w) => ({
          label: w,
          short: stripAdminPrefix(w),
          province: state.selectedTtProvince,
        }));
      }
      const all = [];
      for (const p of state.vnAdmin) {
        for (const w of p.wards || []) {
          all.push({ label: w, short: stripAdminPrefix(w), province: p });
        }
      }
      return all;
    },
    formatItem: (it) => `<span><strong>${it.label}</strong></span><span class="combo-sub">${it.province.short}</span>`,
    onSelect: (it) => {
      document.getElementById("fTtWard").value = it.label;
      if (!state.selectedTtProvince && it.province) {
        state.selectedTtProvince = it.province;
        document.getElementById("fTtProvince").value = it.province.name;
      }
      updateComposedAddress();
    },
  });

  document.getElementById("fTtDetail").addEventListener("input", updateComposedAddress);
  document.getElementById("optShortAddress").addEventListener("change", updateComposedAddress);

  // Template clicks
  document.getElementById("templateList").addEventListener("click", async (e) => {
    const delBtn = e.target.closest("[data-del-tpl]");
    if (delBtn) {
      e.stopPropagation();
      const tid = delBtn.dataset.delTpl;
      if (!confirm("Bạn có chắc muốn xóa mẫu hợp đồng tùy chỉnh này?")) return;
      state.templates = state.templates.filter((t) => t.id !== tid);
      persistCustomTemplates();
      await idbDeleteBuffer(tid);
      state.selectedTemplateIds = state.selectedTemplateIds.filter((id) => id !== tid);
      if (!state.selectedTemplateIds.length && state.templates.length) {
        state.selectedTemplateIds = [state.templates[0].id];
      }
      renderTemplates();
      toast("Đã xóa mẫu hợp đồng", "success");
      return;
    }

    const card = e.target.closest(".tpl-card");
    if (!card) return;
    const tid = card.dataset.id;
    const tpl = state.templates.find((t) => t.id === tid);

    if (state.multiSelect) {
      if (state.selectedTemplateIds.includes(tid)) {
        if (state.selectedTemplateIds.length > 1) {
          state.selectedTemplateIds = state.selectedTemplateIds.filter((id) => id !== tid);
        }
      } else {
        state.selectedTemplateIds.push(tid);
      }
    } else {
      state.selectedTemplateIds = [tid];
      applyTemplateDefaults(tpl);
    }
    renderTemplates();
  });

  document.getElementById("multiSelectMode").addEventListener("change", (e) => {
    state.multiSelect = e.target.checked;
    if (!state.multiSelect && state.selectedTemplateIds.length > 1) {
      state.selectedTemplateIds = [state.selectedTemplateIds[0]];
    }
    renderTemplates();
  });

  // Chips
  document.getElementById("positionChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.getElementById("fChucDanh").value = chip.dataset.pos;
    syncPositionChips();
  });

  document.getElementById("salaryChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.getElementById("fLuong").value = chip.dataset.sal;
    syncSalaryChips();
  });

  document.getElementById("durationChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const v = Number(chip.dataset.dval);
    const u = chip.dataset.dunit;
    document.getElementById("fThoiHanVal").value = v;
    document.getElementById("fThoiHanUnit").value = u;
    document.getElementById("optMinusOneDay").checked = u === "years";
    recalcEndDate();
    syncDurationChips();
  });

  // Quick Add "+"
  document.querySelectorAll("[data-add-cat]").forEach((btn) => {
    btn.addEventListener("click", () => openQuickAdd(btn.dataset.addCat));
  });

  document.querySelectorAll("[data-save-current]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.saveCurrent;
      const src = document.getElementById(btn.dataset.source);
      const val = src.value.trim();
      if (!val) { openQuickAdd(cat); return; }
      const saved = saveNewOption(cat, val);
      src.value = saved;
      syncPositionChips();
      syncSalaryChips();
      toast(`Đã lưu "${saved}" vào danh sách chọn nhanh!`, "success");
    });
  });

  document.getElementById("btnSaveDuration").addEventListener("click", () => {
    const v = Number(document.getElementById("fThoiHanVal").value);
    const u = document.getElementById("fThoiHanUnit").value;
    if (!v || v < 1) return;
    const label = u === "years" ? `${v} năm (${v * 12} tháng)` : `${v} tháng`;
    saveNewOption("durations", { label, value: v, unit: u });
    syncDurationChips();
    toast(`Đã lưu mốc thời hạn "${label}"!`, "success");
  });

  document.getElementById("btnQuickAddConfirm").addEventListener("click", () => {
    const val = document.getElementById("quickAddInput").value.trim();
    if (!val) return;
    const saved = saveNewOption(state.quickAddCategory, val);
    if (state.quickAddCategory === "positions") document.getElementById("fChucDanh").value = saved;
    if (state.quickAddCategory === "salaries") document.getElementById("fLuong").value = saved;
    if (state.quickAddCategory === "departments") document.getElementById("fPhongBan").value = saved;
    if (state.quickAddCategory === "issue_places") document.getElementById("fNoiCap").value = saved;
    if (state.qePendingAddTarget) {
      const { rowIdx, colKey } = state.qePendingAddTarget;
      if (state.quickRows[rowIdx] && colKey) {
        state.quickRows[rowIdx][colKey] = saved;
        syncQuickRowDomFields(rowIdx, [colKey]);
      }
      state.qePendingAddTarget = null;
    }
    syncPositionChips();
    syncSalaryChips();
    document.getElementById("modalQuickAdd").classList.add("hidden");
    toast(`Đã thêm "${saved}"!`, "success");
  });

  // Form submit -> Add / Update Person
  document.getElementById("personForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const person = readPersonFromForm();
    if (!person.ho_ten) {
      toast("Vui lòng nhập Họ và tên!", "error");
      document.getElementById("fHoTen").focus();
      return;
    }
    if (state.editingIndex >= 0) {
      state.people[state.editingIndex] = person;
      toast(`Đã cập nhật thông tin: ${person.ho_ten}`, "success");
      setEditMode(-1);
    } else {
      state.people.push(person);
      toast(`Đã thêm "${person.ho_ten}" vào danh sách (${state.people.length} người)`, "success");
    }
    renderQueueTable();
    clearPersonalFieldsForNext();
  });

  document.getElementById("btnCancelEdit").addEventListener("click", () => { setEditMode(-1); clearPersonalFieldsForNext(); });
  document.getElementById("btnResetForm").addEventListener("click", () => { setEditMode(-1); clearPersonalFieldsForNext(); });

  document.getElementById("btnFillDemo").addEventListener("click", () => {
    const demo = {
      ho_ten: "Trần Minh Quân",
      so_hd: "825",
      ngay_sinh: "26/08/2004",
      cccd: "001204018293",
      ngay_cap: "15/05/2023",
      noi_cap: "Cục CS",
      que_quan: "Lào Cai",
      tt_province: "Thành phố Hà Nội",
      tt_ward: "Phường Yên Nghĩa",
      tt_detail: "Tổ 5",
      thuong_tru: "Tổ 5, Phường Yên Nghĩa, Thành phố Hà Nội",
      chuc_danh: "Kỹ thuật viên GJ",
      phong_ban: "Xưởng Dịch vụ",
      luong: "5.800.000",
      ngay_bat_dau: todayVN(),
      thoi_han_value: Number(document.getElementById("fThoiHanVal").value) || 1,
      thoi_han_unit: document.getElementById("fThoiHanUnit").value || "years",
    };
    demo.ngay_ket_thuc = computeEndDate(
      demo.ngay_bat_dau,
      demo.thoi_han_value,
      demo.thoi_han_unit,
      document.getElementById("optMinusOneDay").checked
    );
    writePersonToForm(demo);
    toast("Đã điền dữ liệu mẫu!", "info");
  });

  // Queue Table Actions
  document.getElementById("queueTableBody").addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const dupBtn = e.target.closest("[data-dup]");
    const delBtn = e.target.closest("[data-del]");
    if (editBtn) {
      const idx = Number(editBtn.dataset.edit);
      writePersonToForm(state.people[idx]);
      setEditMode(idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (dupBtn) {
      const idx = Number(dupBtn.dataset.dup);
      const copy = JSON.parse(JSON.stringify(state.people[idx]));
      copy.ho_ten = copy.ho_ten + " (Bản sao)";
      state.people.push(copy);
      renderQueueTable();
    } else if (delBtn) {
      const idx = Number(delBtn.dataset.del);
      state.people.splice(idx, 1);
      if (state.editingIndex === idx) setEditMode(-1);
      renderQueueTable();
    }
  });

  document.getElementById("btnClearQueue").addEventListener("click", () => {
    if (!state.people.length) return;
    if (!confirm(`Xóa toàn bộ ${state.people.length} người trong danh sách chờ xuất?`)) return;
    state.people = [];
    setEditMode(-1);
    renderQueueTable();
  });

  // Export Actions
  document.getElementById("btnExportCurrent").addEventListener("click", () => {
    const person = readPersonFromForm();
    if (!person.ho_ten) {
      toast("Vui lòng nhập Họ và tên trước khi xuất!", "error");
      document.getElementById("fHoTen").focus();
      return;
    }
    runExport([person]);
  });

  document.getElementById("btnExportAll").addEventListener("click", () => runExport(state.people));

  document.getElementById("btnDownloadAllSeparate").addEventListener("click", () => {
    state.lastExportFiles.forEach((f, idx) => {
      setTimeout(() => triggerDownloadUrl(f.url, f.filename), idx * 260);
    });
  });

  // Add Custom Template Modal
  const dropZone = document.getElementById("tplDropZone");
  const fileInp = document.getElementById("tplFileInput");
  document.getElementById("btnOpenAddTemplate").addEventListener("click", () => {
    state.stagedUpload = null;
    fileInp.value = "";
    document.getElementById("tplConfigSection").classList.add("hidden");
    document.getElementById("btnSaveNewTemplate").disabled = true;
    document.getElementById("modalAddTemplate").classList.remove("hidden");
  });

  dropZone.addEventListener("click", () => fileInp.click());
  fileInp.addEventListener("change", () => handleTemplateFileSelected(fileInp.files[0]));
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    handleTemplateFileSelected(e.dataTransfer.files[0]);
  });

  document.getElementById("btnAddManualMapping").addEventListener("click", () => {
    const list = document.getElementById("redMappingList");
    const row = document.createElement("div");
    row.className = "mapping-row";
    row.innerHTML = `
      <input type="text" class="glass-input map-find" placeholder="Đoạn chữ cần thay (VD: ABC)..." style="color:#ca8a04;font-weight:600;padding:6px 9px;font-size:0.81rem" />
      <div>
        <select class="glass-input glass-select map-field" style="padding:7px 9px;font-size:0.81rem">
          ${FIELD_CHOICES.map((c) => `<option value="${c.value}" ${c.value === "__custom__" ? "selected" : ""}>${c.label}</option>`).join("")}
        </select>
        <input type="text" class="glass-input custom-label-input map-custom-label" placeholder="Tên ô nhập (VD: ABC, Mã số...)" />
      </div>
      <button type="button" class="icon-btn danger map-remove">&times;</button>
    `;
    list.appendChild(row);
  });

  document.getElementById("redMappingList").addEventListener("change", (e) => {
    const sel = e.target.closest(".map-field");
    if (!sel) return;
    const row = sel.closest(".mapping-row");
    const lblInp = row.querySelector(".map-custom-label");
    if (lblInp) {
      const isC = sel.value === "__custom__";
      lblInp.classList.toggle("hidden", !isC);
      if (isC && !lblInp.value.trim()) {
        lblInp.value = row.querySelector(".map-find").value.trim();
      }
    }
  });

  document.getElementById("redMappingList").addEventListener("click", (e) => {
    const rm = e.target.closest(".map-remove");
    if (rm) rm.closest(".mapping-row").remove();
  });

  document.getElementById("btnSaveNewTemplate").addEventListener("click", async () => {
    if (!state.stagedUpload) return;
    const name = document.getElementById("newTplName").value.trim();
    const category = document.getElementById("newTplCategory").value.trim() || "Tùy chỉnh";
    if (!name) {
      toast("Vui lòng nhập tên mẫu hợp đồng!", "error");
      return;
    }

    const mappings = [];
    const custom_fields = [];
    let cIdx = 1;
    document.querySelectorAll("#redMappingList .mapping-row").forEach((row) => {
      const find_text = row.querySelector(".map-find").value.trim();
      const field = row.querySelector(".map-field").value;
      if (!find_text || field === "__ignore__") return;
      if (field === "__custom__") {
        const lbl = (row.querySelector(".map-custom-label")?.value || "").trim() || find_text;
        const ckey = `cf_${cIdx++}`;
        mappings.push({ find_text, field: `custom:${ckey}` });
        custom_fields.push({ key: ckey, label: lbl, sample: find_text });
      } else {
        mappings.push({ find_text, field });
      }
    });

    const nextNum = Math.max(0, ...state.templates.map((t) => t.number || 0)) + 1;
    const newId = `custom_${Date.now().toString(36)}`;
    await idbPutBuffer(newId, state.stagedUpload.arrayBuffer);

    const newTpl = {
      id: newId,
      number: nextNum,
      name,
      short_name: name.slice(0, 22),
      category,
      filename: state.stagedUpload.filename,
      builtin: false,
      default_duration: { value: 1, unit: "years" },
      default_salary: "5.682.000",
      mappings,
      custom_fields,
      description: "Mẫu hợp đồng bổ sung (đã lưu sẵn trên trình duyệt máy này — lần sau mở web không cần tải lại).",
    };

    state.templates.push(newTpl);
    persistCustomTemplates();
    state.selectedTemplateIds = [newId];
    renderTemplates();
    document.getElementById("modalAddTemplate").classList.add("hidden");
    toast(`Đã lưu mẫu "${name}" thành công!`, "success");
  });

  // Modal closes
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => document.getElementById(btn.dataset.closeModal).classList.add("hidden"));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bg) => {
    bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
  });

  // Init Quick Spreadsheet Entry (Excel-style)
  initQuickEntry();
}

// ---------------------------------------------------------------------------
// Quick Spreadsheet Entry (Nhập nhanh nhiều người — Dạng bảng Excel)
// ---------------------------------------------------------------------------

const qeDdState = {
  open: false,
  rowIdx: -1,
  colKey: null,
  pickerType: null,
  anchorEl: null,
  items: [],
  activeIdx: 0,
};

function createBlankQuickRow(tpl) {
  const activeTpl = tpl || state.templates.find((t) => state.selectedTemplateIds.includes(t.id));
  const durVal = activeTpl?.default_duration?.value || Number(document.getElementById("fThoiHanVal")?.value) || 1;
  const durUnit = activeTpl?.default_duration?.unit || document.getElementById("fThoiHanUnit")?.value || "years";
  const start = todayVN();
  const minusOne = document.getElementById("qeOptMinusOne")
    ? document.getElementById("qeOptMinusOne").checked
    : durUnit === "years";
  return {
    ho_ten: "",
    so_hd: "",
    ngay_sinh: "",
    cccd: "",
    ngay_cap: "",
    noi_cap: (state.options.issue_places || [])[0] || "Cục CS",
    que_quan: "",
    tt_province: "",
    tt_ward: "",
    tt_detail: "",
    thuong_tru: "",
    chuc_danh: (state.options.positions || [])[0] || "",
    phong_ban: (state.options.departments || [])[0] || "",
    luong: activeTpl?.default_salary || (state.options.salaries || [])[0] || "5.682.000",
    ngay_bat_dau: start,
    thoi_han_value: durVal,
    thoi_han_unit: durUnit,
    ngay_ket_thuc: computeEndDate(start, durVal, durUnit, minusOne),
    loai_hd_cham_dut: (state.options.termination_types || [])[0] || "Hợp đồng thử việc",
    ngay_don_nghi: "",
    ngay_cham_dut: "",
    so_hd_cu: "",
    ngay_ky_hd_cu: "",
    ngay_chot_luong: "",
    custom_fields: {},
  };
}

function syncQuickEmptyRowDefaults(tpl) {
  if (!tpl || !state.quickRows.length) return;
  const minusOne = tpl.default_duration ? tpl.default_duration.unit === "years" : true;
  const optM = document.getElementById("qeOptMinusOne");
  if (optM && tpl.default_duration) optM.checked = minusOne;

  let changed = false;
  for (const row of state.quickRows) {
    if (!row.ho_ten.trim()) {
      if (tpl.default_duration) {
        row.thoi_han_value = tpl.default_duration.value;
        row.thoi_han_unit = tpl.default_duration.unit;
        row.ngay_ket_thuc = computeEndDate(row.ngay_bat_dau, row.thoi_han_value, row.thoi_han_unit, minusOne);
      }
      if (tpl.default_salary) {
        row.luong = tpl.default_salary;
      }
      changed = true;
    }
  }
  if (changed && state.entryMode === "quick") renderQuickEntry();
}

function getQuickColumns() {
  const selected = state.templates.filter((t) => state.selectedTemplateIds.includes(t.id));
  const needsTerm = selected.some((t) => t.id === "tpl_7_qd_chamdut" || t.id === "tpl_8_bb_thoathuan");

  const cols = [
    { key: "ho_ten", label: "Họ và tên *", sub: "Bắt buộc", width: 185, sticky: 1, placeholder: "Nguyễn Văn A" },
    { key: "so_hd", label: "Số HĐ / Mã NV", sub: "Tự tăng khi kéo", width: 112, placeholder: "821" },
    { key: "ngay_sinh", label: "Ngày sinh", sub: "dd/mm/yyyy", width: 108, isDate: true, placeholder: "26/08/2004" },
    { key: "cccd", label: "Số CCCD", sub: "12 số", width: 128, placeholder: "033199009817" },
    { key: "ngay_cap", label: "Ngày cấp", sub: "dd/mm/yyyy", width: 108, isDate: true, placeholder: "20/06/2023" },
    { key: "noi_cap", label: "Nơi cấp", sub: "Chọn / gõ", width: 165, picker: "issue_places", placeholder: "Cục CS" },
    { key: "que_quan", label: "Quê quán", sub: "34 Tỉnh/TP mới", width: 136, picker: "vn_province_short", placeholder: "Gõ chữ đầu..." },
    { key: "tt_province", label: "Thường trú (Tỉnh)", sub: "34 Tỉnh/TP mới", width: 165, picker: "vn_province_full", placeholder: "Chọn Tỉnh/TP" },
    { key: "tt_ward", label: "Phường / Xã (mới)", sub: "3.321 Xã/Phường", width: 165, picker: "vn_ward", placeholder: "Chọn Xã/Phường" },
    { key: "tt_detail", label: "Thôn / Tổ / Số nhà", sub: "Tự ghép địa chỉ", width: 140, placeholder: "Tổ 2..." },
    { key: "thuong_tru", label: "Địa chỉ xuất Word", sub: "Tự ghép / sửa tay", width: 285, placeholder: "Tự ghép hoặc gõ..." },
    { key: "chuc_danh", label: "Chức danh", sub: "Chọn / gõ + lưu", width: 165, picker: "positions", placeholder: "Chọn chức vụ..." },
    { key: "phong_ban", label: "Phòng / Ban", sub: "Chọn / gõ + lưu", width: 155, picker: "departments", placeholder: "Chọn phòng ban..." },
    { key: "luong", label: "Mức lương", sub: "VNĐ/tháng", width: 125, picker: "salaries", isMoney: true, placeholder: "5.682.000" },
    { key: "ngay_bat_dau", label: "Ngày bắt đầu", sub: "dd/mm/yyyy", width: 110, isDate: true, placeholder: "01/11/2026" },
    { key: "thoi_han", label: "Thời hạn", sub: "Tự tính kết thúc", width: 148, isDuration: true },
    { key: "ngay_ket_thuc", label: "Ngày kết thúc", sub: "Tự tính / sửa tay", width: 112, isDate: true, placeholder: "31/10/2027" },
  ];

  if (needsTerm) {
    cols.push(
      { key: "loai_hd_cham_dut", label: "Loại HĐ chấm dứt", sub: "Mẫu 7 & 8", width: 155, picker: "termination_types" },
      { key: "ngay_don_nghi", label: "Ngày đơn nghỉ", sub: "dd/mm/yyyy", width: 110, isDate: true, placeholder: "01/12/2026" },
      { key: "ngay_cham_dut", label: "Chấm dứt từ ngày", sub: "dd/mm/yyyy", width: 115, isDate: true, placeholder: "01/01/2027" },
      { key: "so_hd_cu", label: "Số HĐ cũ", sub: "Thanh lý", width: 135, placeholder: "THB-013/HĐLĐ" },
      { key: "ngay_ky_hd_cu", label: "Ngày ký HĐ cũ", sub: "dd/mm/yyyy", width: 110, isDate: true, placeholder: "11/11/2026" },
      { key: "ngay_chot_luong", label: "Chốt lương đến", sub: "dd/mm/yyyy", width: 110, isDate: true, placeholder: "31/12/2026" }
    );
  }

  const seenC = new Set();
  for (const t of selected) {
    for (const cf of t.custom_fields || []) {
      if (!seenC.has(cf.key)) {
        seenC.add(cf.key);
        cols.push({
          key: `cf:${cf.key}`,
          cfKey: cf.key,
          label: cf.label,
          sub: "Ô tùy chỉnh",
          width: 150,
          placeholder: cf.sample || "",
        });
      }
    }
  }
  return cols;
}

function escAttr(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getRowFieldValue(row, col) {
  if (col.cfKey) return (row.custom_fields && row.custom_fields[col.cfKey]) || "";
  return row[col.key] ?? "";
}

function setRowFieldValue(row, col, val) {
  if (col.cfKey) {
    if (!row.custom_fields) row.custom_fields = {};
    row.custom_fields[col.cfKey] = val;
  } else {
    row[col.key] = val;
  }
}

function recomputeQuickAddress(row) {
  const shortMode = document.getElementById("qeOptShortAddress")?.checked;
  const parts = [];
  if ((row.tt_detail || "").trim()) parts.push(row.tt_detail.trim());
  if ((row.tt_ward || "").trim()) parts.push(shortMode ? stripAdminPrefix(row.tt_ward.trim()) : row.tt_ward.trim());
  if ((row.tt_province || "").trim()) parts.push(shortMode ? stripAdminPrefix(row.tt_province.trim()) : row.tt_province.trim());
  if (parts.length) row.thuong_tru = parts.join(", ");
}

function recomputeQuickEndDate(row) {
  const minusOne = document.getElementById("qeOptMinusOne")?.checked ?? true;
  const end = computeEndDate(row.ngay_bat_dau, row.thoi_han_value, row.thoi_han_unit, minusOne);
  if (end) row.ngay_ket_thuc = end;
}

function getFilledQuickRows() {
  return state.quickRows
    .filter((r) => (r.ho_ten || "").trim().length > 0)
    .map((r) => JSON.parse(JSON.stringify(r)));
}

function updateQuickEntryCounters() {
  const total = state.quickRows.length;
  const filled = state.quickRows.filter((r) => (r.ho_ten || "").trim().length > 0).length;
  const pill = document.getElementById("quickRowCountPill");
  if (pill) pill.textContent = filled > 0 ? `${filled}/${total} người` : `${total} dòng`;

  const pushLbl = document.getElementById("btnQePushLabel");
  if (pushLbl) pushLbl.textContent = `Đưa vào danh sách chờ (${filled} người)`;

  const expBtn = document.getElementById("btnQeExportDirect");
  const expLbl = document.getElementById("btnQeExportLabel");
  const effIds = getEffectiveExportTemplateIds();
  const nTpl = effIds.length;
  const bundled = isBundleTrainingActive();
  if (expBtn) expBtn.disabled = filled === 0 || nTpl === 0;
  if (expLbl) {
    if (filled > 0 && nTpl > 0) {
      expLbl.textContent = bundled
        ? `Xuất ${filled * nTpl} file Word (${filled} người • kèm HĐĐT 3 năm)`
        : `Xuất ${filled * nTpl} file Word (${filled} người)`;
    } else {
      expLbl.textContent = "Xuất trực tiếp từ bảng (0 người)";
    }
  }
}

function renderQuickEntry() {
  const thead = document.getElementById("qeThead");
  const tbody = document.getElementById("qeTbody");
  if (!thead || !tbody) return;

  const cols = getQuickColumns();

  thead.innerHTML = `
    <tr>
      <th class="qe-sticky-0" style="text-align:center">STT</th>
      ${cols
        .map(
          (c) =>
            `<th class="${c.sticky === 1 ? "qe-sticky-1" : ""}" style="min-width:${c.width}px;width:${c.width}px">${c.label}${c.sub ? `<span class="qe-th-sub">${c.sub}</span>` : ""}</th>`
        )
        .join("")}
      <th style="min-width:74px;text-align:center">Thao tác</th>
    </tr>
  `;

  tbody.innerHTML = state.quickRows
    .map((row, rIdx) => {
      const isFilled = (row.ho_ten || "").trim().length > 0;
      const cellsHtml = cols
        .map((c, cIdx) => {
          const stickyCls = c.sticky === 1 ? "qe-sticky-1" : "";
          if (c.isDuration) {
            return `
              <td class="${stickyCls}" data-r="${rIdx}" data-c="${cIdx}">
                <div class="qe-dur-cell">
                  <input type="number" min="1" max="120" class="qe-input qe-dur-val" data-r="${rIdx}" data-field="thoi_han_value" value="${escAttr(row.thoi_han_value || 1)}" />
                  <select class="qe-dur-unit" data-r="${rIdx}" data-field="thoi_han_unit">
                    <option value="years" ${row.thoi_han_unit === "years" ? "selected" : ""}>Năm</option>
                    <option value="months" ${row.thoi_han_unit === "months" ? "selected" : ""}>Tháng</option>
                  </select>
                  <button type="button" class="qe-dur-pick-btn" data-r="${rIdx}" data-dur-pick="1" title="Chọn nhanh mốc thời hạn">▾</button>
                </div>
              </td>
            `;
          }
          const val = getRowFieldValue(row, c);
          const hasPicker = Boolean(c.picker);
          return `
            <td class="${stickyCls}" data-r="${rIdx}" data-c="${cIdx}">
              <div class="qe-cell-wrap">
                <input
                  type="text"
                  class="qe-input ${hasPicker ? "qe-has-picker" : ""} ${c.isDate ? "qe-date" : ""}"
                  data-r="${rIdx}"
                  data-c="${cIdx}"
                  data-key="${escAttr(c.key)}"
                  ${hasPicker ? `data-picker="${c.picker}"` : ""}
                  ${c.isDate ? `maxlength="10"` : ""}
                  value="${escAttr(val)}"
                  placeholder="${escAttr(c.placeholder || "")}"
                  autocomplete="off"
                />
                ${hasPicker ? `<span class="qe-caret">▾</span>` : ""}
              </div>
            </td>
          `;
        })
        .join("");

      return `
        <tr data-r="${rIdx}" class="${isFilled ? "qe-row-filled" : ""}">
          <td class="qe-sticky-0 qe-col-stt">${rIdx + 1}</td>
          ${cellsHtml}
          <td>
            <div class="qe-row-ops">
              <button type="button" class="qe-op-btn" data-qe-dup="${rIdx}" title="Nhân bản dòng này">⧉</button>
              <button type="button" class="qe-op-btn danger" data-qe-del="${rIdx}" title="Xóa dòng này">&times;</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  updateQuickEntryCounters();
}

function syncQuickRowDomFields(rIdx, keys) {
  const tbody = document.getElementById("qeTbody");
  if (!tbody) return;
  const row = state.quickRows[rIdx];
  if (!row) return;
  for (const key of keys) {
    const inp = tbody.querySelector(`.qe-input[data-r="${rIdx}"][data-key="${CSS.escape(key)}"]`);
    if (inp && inp !== document.activeElement) {
      inp.value = row[key] ?? "";
    }
  }
  const tr = tbody.querySelector(`tr[data-r="${rIdx}"]`);
  if (tr) tr.classList.toggle("qe-row-filled", (row.ho_ten || "").trim().length > 0);
  updateQuickEntryCounters();
}

// --- Floating Smart Dropdown Portal ---

function getQePickerItems(pickerType, rowIdx) {
  const row = state.quickRows[rowIdx] || {};
  if (pickerType === "vn_province_short") {
    return state.vnAdmin.map((p) => ({
      value: p.short,
      label: p.short,
      short: p.short,
      sub: `${p.name} (${(p.wards || []).length} xã/phường)`,
    }));
  }
  if (pickerType === "vn_province_full") {
    return state.vnAdmin.map((p) => ({
      value: p.name,
      label: p.name,
      short: p.short,
      sub: `${(p.wards || []).length} xã/phường mới`,
      raw: p,
    }));
  }
  if (pickerType === "vn_ward") {
    const prov = state.vnAdmin.find(
      (p) => p.name === row.tt_province || p.short === row.tt_province || normVN(p.short) === normVN(row.tt_province)
    );
    if (prov) {
      return (prov.wards || []).map((w) => ({
        value: w,
        label: w,
        short: stripAdminPrefix(w),
        sub: prov.short,
        province: prov,
      }));
    }
    const all = [];
    for (const p of state.vnAdmin) {
      for (const w of p.wards || []) {
        all.push({ value: w, label: w, short: stripAdminPrefix(w), sub: p.short, province: p });
      }
    }
    return all;
  }
  if (pickerType === "durations") {
    return (state.options.durations || []).map((d) => ({
      value: d.label,
      label: d.label,
      short: d.label,
      sub: d.unit === "years" ? `${d.value * 12} tháng` : "",
      dval: d.value,
      dunit: d.unit,
    }));
  }
  const list = state.options[pickerType] || [];
  return list.map((x) => ({
    value: x,
    label: pickerType === "salaries" ? `${x} đ` : x,
    short: x,
    sub: "",
  }));
}

function positionQeDropdown(anchorEl) {
  const dd = document.getElementById("qeFloatingDd");
  if (!dd || !anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ddWidth = Math.max(rect.width, 220);
  let left = rect.left;
  if (left + ddWidth > vw - 12) left = Math.max(12, vw - ddWidth - 12);

  dd.style.width = `${Math.min(ddWidth, 340)}px`;
  dd.style.left = `${left}px`;

  const spaceBelow = vh - rect.bottom - 12;
  if (spaceBelow < 210 && rect.top > 240) {
    dd.style.top = "auto";
    dd.style.bottom = `${vh - rect.top + 4}px`;
  } else {
    dd.style.bottom = "auto";
    dd.style.top = `${rect.bottom + 4}px`;
  }
}

function openQeDropdown(anchorEl, rowIdx, colKey, pickerType, query) {
  const dd = document.getElementById("qeFloatingDd");
  const allItems = getQePickerItems(pickerType, rowIdx);
  const q = normVN(query);

  let filtered;
  if (!q || pickerType === "durations") {
    filtered = allItems.slice(0, 65);
  } else {
    const s1 = [];
    const s2 = [];
    const s3 = [];
    for (const it of allItems) {
      const sn = normVN(it.short || stripAdminPrefix(it.label));
      const fn = normVN(it.label);
      if (sn.startsWith(q)) s1.push(it);
      else if (fn.startsWith(q)) s2.push(it);
      else if (fn.includes(q) || sn.includes(q)) s3.push(it);
    }
    filtered = [...s1, ...s2, ...s3].slice(0, 65);
  }

  qeDdState.open = true;
  qeDdState.rowIdx = rowIdx;
  qeDdState.colKey = colKey;
  qeDdState.pickerType = pickerType;
  qeDdState.anchorEl = anchorEl;
  qeDdState.items = filtered;
  qeDdState.activeIdx = filtered.length ? 0 : -1;

  const canSaveNew = ["positions", "salaries", "departments", "issue_places"].includes(pickerType);
  const rawQuery = (query || "").trim();
  const formattedQuery = pickerType === "salaries" ? formatMoneyDots(rawQuery) || rawQuery : rawQuery;
  const alreadyExists =
    !formattedQuery ||
    (state.options[pickerType] || []).some((x) => normVN(x) === normVN(formattedQuery));

  let html = "";
  if (!filtered.length) {
    html += `<div class="combo-empty">Không thấy gợi ý — bạn vẫn có thể giữ nguyên chữ đã gõ</div>`;
  } else {
    html += filtered
      .map(
        (it, idx) => `
        <div class="combo-item ${idx === qeDdState.activeIdx ? "highlighted" : ""}" data-qdd-idx="${idx}">
          <span><strong>${escAttr(it.label)}</strong></span>
          ${it.sub ? `<span class="combo-sub">${escAttr(it.sub)}</span>` : ""}
        </div>
      `
      )
      .join("");
  }

  if (canSaveNew && formattedQuery && !alreadyExists) {
    html += `<button type="button" class="qe-dd-save-btn" data-qdd-save="${escAttr(formattedQuery)}">+ Lưu "${escAttr(formattedQuery)}" vào danh sách chọn nhanh</button>`;
  } else if (canSaveNew) {
    html += `<button type="button" class="qe-dd-save-btn" data-qdd-add-modal="1">+ Thêm mục mới vào danh sách...</button>`;
  }

  dd.innerHTML = html;
  dd.classList.remove("hidden");
  positionQeDropdown(anchorEl);
}

function closeQeDropdown() {
  const dd = document.getElementById("qeFloatingDd");
  if (dd) dd.classList.add("hidden");
  qeDdState.open = false;
  qeDdState.anchorEl = null;
}

function highlightQeDropdownItem() {
  const dd = document.getElementById("qeFloatingDd");
  if (!dd) return;
  dd.querySelectorAll(".combo-item").forEach((el, i) => {
    el.classList.toggle("highlighted", i === qeDdState.activeIdx);
    if (i === qeDdState.activeIdx) el.scrollIntoView({ block: "nearest" });
  });
}

function pickQeDropdownItem(idx) {
  const it = qeDdState.items[idx];
  if (!it) return;
  const rIdx = qeDdState.rowIdx;
  const row = state.quickRows[rIdx];
  if (!row) return;
  const pType = qeDdState.pickerType;

  if (pType === "durations") {
    row.thoi_han_value = it.dval;
    row.thoi_han_unit = it.dunit;
    recomputeQuickEndDate(row);
    closeQeDropdown();
    renderQuickEntry();
    return;
  }

  if (pType === "vn_province_full") {
    row.tt_province = it.value;
    row.tt_ward = "";
    recomputeQuickAddress(row);
    if (qeDdState.anchorEl) qeDdState.anchorEl.value = it.value;
    syncQuickRowDomFields(rIdx, ["tt_ward", "thuong_tru"]);
    closeQeDropdown();
    // Auto-jump to ward cell for super-fast address entry!
    const wardInp = document.querySelector(`#qeTbody .qe-input[data-r="${rIdx}"][data-key="tt_ward"]`);
    if (wardInp) wardInp.focus();
    return;
  }

  if (pType === "vn_ward") {
    row.tt_ward = it.value;
    if (!row.tt_province && it.province) {
      row.tt_province = it.province.name;
    }
    recomputeQuickAddress(row);
    if (qeDdState.anchorEl) qeDdState.anchorEl.value = it.value;
    syncQuickRowDomFields(rIdx, ["tt_province", "thuong_tru"]);
    closeQeDropdown();
    return;
  }

  row[qeDdState.colKey] = it.value;
  if (qeDdState.anchorEl) qeDdState.anchorEl.value = it.value;
  closeQeDropdown();
  syncQuickRowDomFields(rIdx, [qeDdState.colKey]);
}

function incrementCodeString(code, step) {
  const m = String(code || "").trim().match(/^(.*?)(\d+)$/);
  if (!m) return code;
  const prefix = m[1];
  const numStr = m[2];
  const next = String(Number(numStr) + step).padStart(numStr.length, "0");
  return prefix + next;
}

function handleQuickPaste(e, startRow, startCol) {
  const text = (e.clipboardData || window.clipboardData)?.getData("text");
  if (!text || (!text.includes("\t") && !text.includes("\n"))) return;
  e.preventDefault();

  const cols = getQuickColumns();
  const rawLines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  while (rawLines.length && rawLines[rawLines.length - 1] === "") rawLines.pop();
  if (!rawLines.length) return;

  while (state.quickRows.length < startRow + rawLines.length) {
    state.quickRows.push(createBlankQuickRow());
  }

  rawLines.forEach((line, rOff) => {
    const cells = line.split("\t");
    const row = state.quickRows[startRow + rOff];
    let addrTouched = false;
    let dateTouched = false;

    cells.forEach((rawCell, cOff) => {
      const col = cols[startCol + cOff];
      if (!col) return;
      let val = rawCell.trim();
      if (col.isDuration) {
        const m = val.match(/(\d+)\s*(năm|nam|tháng|thang|y|m)?/i);
        if (m) {
          row.thoi_han_value = Number(m[1]) || 1;
          const u = (m[2] || "").toLowerCase();
          row.thoi_han_unit = u.startsWith("t") || u === "m" ? "months" : "years";
          dateTouched = true;
        }
        return;
      }
      if (col.isMoney && val) {
        val = formatMoneyDots(val) || val;
      }
      setRowFieldValue(row, col, val);
      if (col.key === "tt_province" || col.key === "tt_ward" || col.key === "tt_detail") addrTouched = true;
      if (col.key === "ngay_bat_dau") dateTouched = true;
    });

    if (addrTouched && !cells[cols.findIndex((c) => c.key === "thuong_tru") - startCol]) {
      recomputeQuickAddress(row);
    }
    if (dateTouched) {
      recomputeQuickEndDate(row);
    }
  });

  closeQeDropdown();
  renderQuickEntry();
  toast(`Đã dán ${rawLines.length} dòng từ Excel vào bảng!`, "success");
}

function setEntryMode(mode) {
  state.entryMode = mode;
  const isQuick = mode === "quick";
  document.getElementById("singleFormPane").classList.toggle("hidden", isQuick);
  document.getElementById("quickEntryPane").classList.toggle("hidden", !isQuick);
  document.getElementById("tabModeForm").classList.toggle("active", !isQuick);
  document.getElementById("tabModeQuick").classList.toggle("active", isQuick);
  document.getElementById("tabModeForm").setAttribute("aria-selected", String(!isQuick));
  document.getElementById("tabModeQuick").setAttribute("aria-selected", String(isQuick));
  document.getElementById("btnToggleWideQuick").classList.toggle("hidden", !isQuick);

  if (!isQuick) {
    closeQeDropdown();
    document.body.classList.remove("wide-quick-mode");
    const lbl = document.getElementById("wideQuickLabel");
    if (lbl) lbl.textContent = "Mở rộng bảng";
  } else {
    if (!state.quickRows.length) {
      for (let i = 0; i < 5; i++) state.quickRows.push(createBlankQuickRow());
    }
    renderQuickEntry();
  }
}

function initQuickEntry() {
  for (let i = 0; i < 5; i++) state.quickRows.push(createBlankQuickRow());
  updateQuickEntryCounters();

  // Mode Tabs
  document.querySelectorAll("[data-entry-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setEntryMode(btn.dataset.entryMode));
  });

  // Wide mode toggle
  document.getElementById("btnToggleWideQuick").addEventListener("click", () => {
    const isWide = document.body.classList.toggle("wide-quick-mode");
    document.getElementById("wideQuickLabel").textContent = isWide ? "Thu gọn bảng" : "Mở rộng bảng";
  });

  // Add 1 / 5 rows
  document.getElementById("btnQeAdd1").addEventListener("click", () => {
    state.quickRows.push(createBlankQuickRow());
    renderQuickEntry();
    const lastIdx = state.quickRows.length - 1;
    const inp = document.querySelector(`#qeTbody .qe-input[data-r="${lastIdx}"][data-key="ho_ten"]`);
    if (inp) inp.focus();
  });

  document.getElementById("btnQeAdd5").addEventListener("click", () => {
    for (let i = 0; i < 5; i++) state.quickRows.push(createBlankQuickRow());
    renderQuickEntry();
    toast(`Đã thêm 5 dòng trống (tổng ${state.quickRows.length} dòng)`, "info");
  });

  // Fill Down from Row 1
  document.getElementById("btnQeFillDown").addEventListener("click", () => {
    if (state.quickRows.length < 2) return;
    const src = state.quickRows[0];
    for (let i = 1; i < state.quickRows.length; i++) {
      const r = state.quickRows[i];
      r.noi_cap = src.noi_cap;
      r.chuc_danh = src.chuc_danh;
      r.phong_ban = src.phong_ban;
      r.luong = src.luong;
      r.ngay_bat_dau = src.ngay_bat_dau;
      r.thoi_han_value = src.thoi_han_value;
      r.thoi_han_unit = src.thoi_han_unit;
      r.ngay_ket_thuc = src.ngay_ket_thuc;
      r.loai_hd_cham_dut = src.loai_hd_cham_dut;
      r.ngay_don_nghi = src.ngay_don_nghi;
      r.ngay_cham_dut = src.ngay_cham_dut;
      r.ngay_chot_luong = src.ngay_chot_luong;
      if (src.so_hd && /\d+$/.test(src.so_hd.trim())) {
        r.so_hd = incrementCodeString(src.so_hd, i);
      }
    }
    renderQuickEntry();
    toast("Đã điền các cột chung (Chức vụ, Lương, Ngày, Thời hạn, Số HĐ tăng dần) xuống toàn bộ bảng!", "success");
  });

  // Demo 3 rows
  document.getElementById("btnQeFillDemo").addEventListener("click", () => {
    const start = todayVN();
    const activeTpl = state.templates.find((t) => state.selectedTemplateIds.includes(t.id));
    const dv = activeTpl?.default_duration?.value || 1;
    const du = activeTpl?.default_duration?.unit || "years";
    const m1 = document.getElementById("qeOptMinusOne").checked;
    const end = computeEndDate(start, dv, du, m1);

    const samples = [
      {
        ho_ten: "Nguyễn Minh Anh", so_hd: "821", ngay_sinh: "14/05/2001", cccd: "001301029481",
        ngay_cap: "12/04/2023", noi_cap: "Cục CS", que_quan: "Hà Nội",
        tt_province: "Thành phố Hà Nội", tt_ward: "Phường Yên Nghĩa", tt_detail: "Tổ 4",
        thuong_tru: "Tổ 4, Phường Yên Nghĩa, Thành phố Hà Nội",
        chuc_danh: "Chăm sóc khách hàng", phong_ban: "Phòng CRM", luong: "7.000.000",
      },
      {
        ho_ten: "Trần Quốc Bảo", so_hd: "822", ngay_sinh: "22/09/1999", cccd: "025099014820",
        ngay_cap: "05/08/2022", noi_cap: "Cục CS", que_quan: "Phú Thọ",
        tt_province: "Tỉnh Phú Thọ", tt_ward: "Phường Việt Trì", tt_detail: "Khu 2",
        thuong_tru: "Khu 2, Phường Việt Trì, Tỉnh Phú Thọ",
        chuc_danh: "Kỹ thuật viên GJ", phong_ban: "Xưởng Dịch vụ", luong: "5.800.000",
      },
      {
        ho_ten: "Lê Thị Thu Hà", so_hd: "823", ngay_sinh: "03/11/2002", cccd: "010302008192",
        ngay_cap: "19/01/2024", noi_cap: "Bộ Công an", que_quan: "Lào Cai",
        tt_province: "Tỉnh Lào Cai", tt_ward: "Phường Lào Cai", tt_detail: "Tổ 8",
        thuong_tru: "Tổ 8, Phường Lào Cai, Tỉnh Lào Cai",
        chuc_danh: "Tư vấn bán hàng", phong_ban: "Phòng Kinh doanh", luong: "5.682.000",
      },
    ];
    state.quickRows = samples.map((s) => ({
      ...createBlankQuickRow(),
      ...s,
      ngay_bat_dau: start,
      thoi_han_value: dv,
      thoi_han_unit: du,
      ngay_ket_thuc: end,
    }));
    while (state.quickRows.length < 5) state.quickRows.push(createBlankQuickRow());
    renderQuickEntry();
    toast("Đã điền thử 3 nhân sự mẫu vào bảng!", "info");
  });

  // Load from Queue into Grid
  document.getElementById("btnQeLoadQueue").addEventListener("click", () => {
    if (!state.people.length) {
      toast("Danh sách chờ phía dưới đang trống!", "info");
      return;
    }
    state.quickRows = state.people.map((p) => ({ ...createBlankQuickRow(), ...JSON.parse(JSON.stringify(p)) }));
    while (state.quickRows.length < 5) state.quickRows.push(createBlankQuickRow());
    renderQuickEntry();
    toast(`Đã nạp ${state.people.length} người từ danh sách chờ lên bảng!`, "success");
  });

  // Clear Grid
  document.getElementById("btnQeClear").addEventListener("click", () => {
    const filled = state.quickRows.filter((r) => (r.ho_ten || "").trim()).length;
    if (filled > 0 && !confirm(`Xóa toàn bộ dữ liệu đang nhập trong bảng (${filled} người)?`)) return;
    state.quickRows = [];
    for (let i = 0; i < 5; i++) state.quickRows.push(createBlankQuickRow());
    renderQuickEntry();
    toast("Đã làm mới bảng nhập nhanh!", "info");
  });

  // Address short / minus-one toggles
  document.getElementById("qeOptShortAddress").addEventListener("change", () => {
    state.quickRows.forEach(recomputeQuickAddress);
    renderQuickEntry();
  });

  document.getElementById("qeOptMinusOne").addEventListener("change", () => {
    state.quickRows.forEach(recomputeQuickEndDate);
    renderQuickEntry();
  });

  // Push all filled rows to Queue
  document.getElementById("btnQePushQueue").addEventListener("click", () => {
    const filled = getFilledQuickRows();
    if (!filled.length) {
      toast("Bạn chưa nhập Họ và tên ở dòng nào trong bảng!", "error");
      return;
    }
    state.people.push(...filled);
    renderQueueTable();
    toast(`Đã đưa ${filled.length} nhân sự vào danh sách chờ xuất (tổng ${state.people.length} người)!`, "success");
  });

  // Direct Export from Grid
  document.getElementById("btnQeExportDirect").addEventListener("click", () => {
    const filled = getFilledQuickRows();
    if (!filled.length) {
      toast("Vui lòng nhập ít nhất 1 nhân sự trong bảng!", "error");
      return;
    }
    runExport(filled);
  });

  // Table delegated events
  const tbody = document.getElementById("qeTbody");

  tbody.addEventListener("focusin", (e) => {
    const inp = e.target.closest(".qe-input");
    if (!inp) return;
    const picker = inp.dataset.picker;
    if (picker) {
      // On focus, show all options immediately if current value is empty or already matches an existing preset
      const isPresetList = ["positions", "salaries", "departments", "issue_places", "termination_types", "durations"].includes(picker);
      const curVal = (inp.value || "").trim();
      const exactPreset = isPresetList && (state.options[picker] || []).some((x) => normVN(x) === normVN(curVal));
      const initialQuery = isPresetList && (!curVal || exactPreset) ? "" : curVal;
      openQeDropdown(inp, Number(inp.dataset.r), inp.dataset.key, picker, initialQuery);
    } else {
      closeQeDropdown();
    }
  });

  tbody.addEventListener("input", (e) => {
    const target = e.target;
    const rIdx = Number(target.dataset.r);
    const row = state.quickRows[rIdx];
    if (!row) return;

    if (target.dataset.field === "thoi_han_value") {
      row.thoi_han_value = Number(target.value) || 1;
      recomputeQuickEndDate(row);
      syncQuickRowDomFields(rIdx, ["ngay_ket_thuc"]);
      return;
    }

    const inp = target.closest(".qe-input");
    if (!inp) return;
    const key = inp.dataset.key;
    if (!key) return;

    // Smart date input (never wipes month/year when editing day!)
    if (inp.classList.contains("qe-date")) {
      handleSmartDateInput(inp, e);
    }

    if (key.startsWith("cf:")) {
      if (!row.custom_fields) row.custom_fields = {};
      row.custom_fields[key.slice(3)] = inp.value;
    } else {
      row[key] = inp.value;
    }

    if (key === "ho_ten") {
      const tr = tbody.querySelector(`tr[data-r="${rIdx}"]`);
      if (tr) tr.classList.toggle("qe-row-filled", inp.value.trim().length > 0);
      updateQuickEntryCounters();
    }
    if (key === "tt_province" || key === "tt_ward" || key === "tt_detail") {
      recomputeQuickAddress(row);
      syncQuickRowDomFields(rIdx, ["thuong_tru"]);
    }
    if (key === "ngay_bat_dau") {
      recomputeQuickEndDate(row);
      syncQuickRowDomFields(rIdx, ["ngay_ket_thuc"]);
    }
    if (inp.dataset.picker) {
      openQeDropdown(inp, rIdx, key, inp.dataset.picker, inp.value);
    }
  });

  tbody.addEventListener("change", (e) => {
    const sel = e.target.closest(".qe-dur-unit");
    if (!sel) return;
    const rIdx = Number(sel.dataset.r);
    const row = state.quickRows[rIdx];
    if (!row) return;
    row.thoi_han_unit = sel.value;
    recomputeQuickEndDate(row);
    syncQuickRowDomFields(rIdx, ["ngay_ket_thuc"]);
  });

  tbody.addEventListener("focusout", (e) => {
    const inp = e.target.closest(".qe-input");
    if (!inp) return;
    const rIdx = Number(inp.dataset.r);
    if (inp.classList.contains("qe-date")) {
      const norm = normalizeVnDateString(inp.value);
      if (norm && norm !== inp.value) {
        inp.value = norm;
        const key = inp.dataset.key;
        if (state.quickRows[rIdx] && key) {
          state.quickRows[rIdx][key] = norm;
          if (key === "ngay_bat_dau") {
            recomputeQuickEndDate(state.quickRows[rIdx]);
            syncQuickRowDomFields(rIdx, ["ngay_ket_thuc"]);
          }
        }
      }
    }
    if (inp.dataset.key === "luong") {
      const fmt = formatMoneyDots(inp.value);
      if (fmt) {
        inp.value = fmt;
        if (state.quickRows[rIdx]) state.quickRows[rIdx].luong = fmt;
      }
    }
  });

  tbody.addEventListener("click", (e) => {
    const inpClick = e.target.closest(".qe-input[data-picker]");
    if (inpClick && !qeDdState.open) {
      const picker = inpClick.dataset.picker;
      const isPresetList = ["positions", "salaries", "departments", "issue_places", "termination_types", "durations"].includes(picker);
      openQeDropdown(inpClick, Number(inpClick.dataset.r), inpClick.dataset.key, picker, isPresetList ? "" : inpClick.value);
      return;
    }
    const durBtn = e.target.closest("[data-dur-pick]");
    if (durBtn) {
      e.stopPropagation();
      const rIdx = Number(durBtn.dataset.r);
      openQeDropdown(durBtn, rIdx, "thoi_han", "durations", "");
      return;
    }
    const dupBtn = e.target.closest("[data-qe-dup]");
    if (dupBtn) {
      const rIdx = Number(dupBtn.dataset.qeDup);
      const copy = JSON.parse(JSON.stringify(state.quickRows[rIdx]));
      if (copy.so_hd && /\d+$/.test(copy.so_hd.trim())) {
        copy.so_hd = incrementCodeString(copy.so_hd, 1);
      }
      state.quickRows.splice(rIdx + 1, 0, copy);
      renderQuickEntry();
      return;
    }
    const delBtn = e.target.closest("[data-qe-del]");
    if (delBtn) {
      const rIdx = Number(delBtn.dataset.qeDel);
      if (state.quickRows.length <= 1) {
        state.quickRows[0] = createBlankQuickRow();
      } else {
        state.quickRows.splice(rIdx, 1);
      }
      closeQeDropdown();
      renderQuickEntry();
    }
  });

  tbody.addEventListener("keydown", (e) => {
    const inp = e.target.closest(".qe-input");
    if (!inp) return;

    if (qeDdState.open && qeDdState.anchorEl === inp) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (qeDdState.items.length) {
          qeDdState.activeIdx = (qeDdState.activeIdx + 1) % qeDdState.items.length;
          highlightQeDropdownItem();
        }
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (qeDdState.items.length) {
          qeDdState.activeIdx = (qeDdState.activeIdx - 1 + qeDdState.items.length) % qeDdState.items.length;
          highlightQeDropdownItem();
        }
        return;
      }
      if (e.key === "Enter" && qeDdState.activeIdx >= 0 && qeDdState.items.length) {
        e.preventDefault();
        pickQeDropdownItem(qeDdState.activeIdx);
        return;
      }
      if (e.key === "Escape") {
        closeQeDropdown();
        return;
      }
    }

    // Excel-style vertical navigation with Enter / ArrowUp / ArrowDown
    const rIdx = Number(inp.dataset.r);
    const key = inp.dataset.key;
    if (!key) return;
    if (e.key === "Enter" || (e.key === "ArrowDown" && !qeDdState.open)) {
      e.preventDefault();
      if (rIdx + 1 >= state.quickRows.length && e.key === "Enter") {
        state.quickRows.push(createBlankQuickRow());
        renderQuickEntry();
      }
      const next = tbody.querySelector(`.qe-input[data-r="${rIdx + 1}"][data-key="${CSS.escape(key)}"]`);
      if (next) next.focus();
    } else if (e.key === "ArrowUp" && !qeDdState.open && rIdx > 0) {
      e.preventDefault();
      const prev = tbody.querySelector(`.qe-input[data-r="${rIdx - 1}"][data-key="${CSS.escape(key)}"]`);
      if (prev) prev.focus();
    }
  });

  tbody.addEventListener("paste", (e) => {
    const inp = e.target.closest(".qe-input");
    if (!inp || inp.dataset.c === undefined) return;
    handleQuickPaste(e, Number(inp.dataset.r), Number(inp.dataset.c));
  });

  // Floating Dropdown click
  const dd = document.getElementById("qeFloatingDd");
  dd.addEventListener("mousedown", (e) => {
    const addModalBtn = e.target.closest("[data-qdd-add-modal]");
    if (addModalBtn) {
      e.preventDefault();
      const cat = qeDdState.pickerType;
      state.qePendingAddTarget = { rowIdx: qeDdState.rowIdx, colKey: qeDdState.colKey };
      closeQeDropdown();
      openQuickAdd(cat);
      return;
    }
    const saveBtn = e.target.closest("[data-qdd-save]");
    if (saveBtn) {
      e.preventDefault();
      const val = saveBtn.dataset.qddSave;
      const saved = saveNewOption(qeDdState.pickerType, val);
      const row = state.quickRows[qeDdState.rowIdx];
      if (row && qeDdState.colKey) {
        row[qeDdState.colKey] = saved;
        if (qeDdState.anchorEl) qeDdState.anchorEl.value = saved;
      }
      closeQeDropdown();
      toast(`Đã lưu "${saved}" vào danh sách chọn nhanh!`, "success");
      return;
    }
    const item = e.target.closest("[data-qdd-idx]");
    if (item) {
      e.preventDefault();
      pickQeDropdownItem(Number(item.dataset.qddIdx));
    }
  });

  document.addEventListener("mousedown", (e) => {
    if (!qeDdState.open) return;
    if (e.target.closest("#qeFloatingDd") || e.target === qeDdState.anchorEl) return;
    closeQeDropdown();
  });

  const wrap = document.getElementById("qeTableWrap");
  wrap.addEventListener("scroll", () => {
    if (qeDdState.open && qeDdState.anchorEl) positionQeDropdown(qeDdState.anchorEl);
  });
  window.addEventListener("resize", () => {
    if (qeDdState.open && qeDdState.anchorEl) positionQeDropdown(qeDdState.anchorEl);
  });
  window.addEventListener("scroll", () => {
    if (qeDdState.open && qeDdState.anchorEl) positionQeDropdown(qeDdState.anchorEl);
  });
}

init().catch((err) => {
  console.error(err);
  toast("Không thể tải dữ liệu khởi động: " + err.message, "error");
});
