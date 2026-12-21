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

function autoSlashDateInput(el) {
  el.addEventListener("input", () => {
    const raw = el.value.replace(/[^\d]/g, "").slice(0, 8);
    let out = raw;
    if (raw.length > 4) out = `${raw.slice(0, 2)}/${raw.slice(2, 4)}/${raw.slice(4)}`;
    else if (raw.length > 2) out = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    el.value = out;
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

function updateExportButtons() {
  const nPeople = state.people.length;
  const nTpl = state.selectedTemplateIds.length;
  const totalFiles = nPeople * nTpl;
  const btn = document.getElementById("btnExportAll");
  const lbl = document.getElementById("btnExportAllLabel");
  btn.disabled = totalFiles === 0;
  lbl.textContent = totalFiles > 0 ? `Xuất ${totalFiles} file Word (${nPeople} người)` : "Xuất file Word";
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
  if (!state.selectedTemplateIds.length) {
    toast("Vui lòng chọn ít nhất 1 mẫu hợp đồng bên trái!", "error");
    return;
  }
  if (!peopleList.length) {
    toast("Vui lòng nhập ít nhất 1 nhân sự!", "error");
    return;
  }

  const highlightChanges = document.getElementById("optHighlight").checked;
  const clearRedText = document.getElementById("optClearRed").checked;

  // Revoke previous object URLs
  for (const f of state.lastExportFiles) {
    if (f.url) URL.revokeObjectURL(f.url);
  }
  if (state.lastZipUrl) URL.revokeObjectURL(state.lastZipUrl);
  state.lastExportFiles = [];
  state.lastZipUrl = null;

  try {
    const totalExpected = peopleList.length * state.selectedTemplateIds.length;
    toast(`Đang tạo ${totalExpected} file Word...`, "info");

    const bundleZip = new JSZip();
    const usedNames = new Set();
    const generated = [];

    for (const tid of state.selectedTemplateIds) {
      const tpl = state.templates.find((t) => t.id === tid);
      if (!tpl) continue;
      const tplBuf = await getTemplateArrayBuffer(tpl);

      for (let i = 0; i < peopleList.length; i++) {
        const person = peopleList[i];
        const pName = window.GlassDocxEngine.sanitizeFileName(person.ho_ten || `NhanSu_${i + 1}`);
        const tShort = window.GlassDocxEngine.sanitizeFileName(tpl.short_name || tpl.name);
        const base = `${tShort} - ${pName}`;
        let fname = `${base}.docx`;
        let dup = 2;
        while (usedNames.has(fname.toLowerCase())) {
          fname = `${base} (${dup}).docx`;
          dup++;
        }
        usedNames.add(fname.toLowerCase());

        const res = await window.GlassDocxEngine.generateDocxBlob(tplBuf, tpl, person, {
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
          template_name: res.template_name,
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
    document.getElementById(id).addEventListener("input", () => { recalcEndDate(); syncDurationChips(); });
    document.getElementById(id).addEventListener("change", () => { recalcEndDate(); syncDurationChips(); });
  });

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
}

init().catch((err) => {
  console.error(err);
  toast("Không thể tải dữ liệu khởi động: " + err.message, "error");
});
