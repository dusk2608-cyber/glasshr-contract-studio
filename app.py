import os
import re
import json
import uuid
import time
import zipfile
import shutil
import subprocess
import webbrowser
import threading
import urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from typing import Dict, Any, List

from word_engine import (
    convert_doc_to_docx,
    scan_red_fields,
    generate_contract_docx,
    sanitize_filename,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
STATIC_DIR = os.path.join(BASE_DIR, "static")

OPTIONS_PATH = os.path.join(DATA_DIR, "options.json")
TEMPLATES_CFG_PATH = os.path.join(DATA_DIR, "templates_config.json")
VN_ADMIN_PATH = os.path.join(DATA_DIR, "vn_admin_2025.json")

os.makedirs(OUTPUT_DIR, exist_ok=True)

DATA_LOCK = threading.Lock()


def load_json(path: str, default=None):
    if not os.path.exists(path):
        return default
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path: str, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# Preload 2025 Vietnam admin data once in memory
VN_ADMIN_DATA = load_json(VN_ADMIN_PATH, [])


def get_content_type(path: str) -> str:
    ext = os.path.splitext(path)[1].lower()
    return {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".ico": "image/x-icon",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ".zip": "application/zip",
    }.get(ext, "application/octet-stream")


class AppHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        pass

    def _send_json(self, obj: Any, status: int = 200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, filepath: str, download_name: str = None):
        if not os.path.isfile(filepath):
            self._send_json({"error": "File not found"}, 404)
            return
        with open(filepath, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", get_content_type(filepath))
        self.send_header("Content-Length", str(len(data)))
        if download_name:
            encoded = urllib.parse.quote(download_name)
            self.send_header(
                "Content-Disposition",
                f"attachment; filename=\"export.docx\"; filename*=UTF-8''{encoded}",
            )
        self.end_headers()
        self.wfile.write(data)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/" or path == "/index.html":
            return self._send_file(os.path.join(STATIC_DIR, "index.html"))

        if path.startswith("/static/"):
            rel = path[len("/static/"):]
            safe = os.path.normpath(os.path.join(STATIC_DIR, rel))
            if safe.startswith(STATIC_DIR) and os.path.isfile(safe):
                return self._send_file(safe)
            return self._send_json({"error": "Not found"}, 404)

        if path == "/api/bootstrap":
            with DATA_LOCK:
                templates = load_json(TEMPLATES_CFG_PATH, [])
                options = load_json(OPTIONS_PATH, {})
            return self._send_json({
                "templates": templates,
                "options": options,
                "vn_admin": VN_ADMIN_DATA,
                "output_dir": OUTPUT_DIR,
            })

        if path.startswith("/api/download/"):
            rel = urllib.parse.unquote(path[len("/api/download/"):])
            safe = os.path.normpath(os.path.join(OUTPUT_DIR, rel))
            if safe.startswith(OUTPUT_DIR) and os.path.isfile(safe):
                return self._send_file(safe, download_name=os.path.basename(safe))
            return self._send_json({"error": "File not found"}, 404)

        if path.startswith("/api/download-zip/"):
            batch_id = urllib.parse.unquote(path[len("/api/download-zip/"):])
            batch_id = re.sub(r"[^a-zA-Z0-9_\-]", "", batch_id)
            batch_dir = os.path.join(OUTPUT_DIR, batch_id)
            if not os.path.isdir(batch_dir):
                return self._send_json({"error": "Batch not found"}, 404)
            zip_path = os.path.join(OUTPUT_DIR, f"{batch_id}.zip")
            with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
                for fn in sorted(os.listdir(batch_dir)):
                    full = os.path.join(batch_dir, fn)
                    if os.path.isfile(full):
                        zf.write(full, arcname=fn)
            return self._send_file(zip_path, download_name=f"HoSo_HopDong_{batch_id}.zip")

        self._send_json({"error": "Unknown route"}, 404)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            if path == "/api/options/add":
                return self._handle_options_add()
            if path == "/api/options/delete":
                return self._handle_options_delete()
            if path == "/api/templates/scan":
                return self._handle_template_scan()
            if path == "/api/templates/save":
                return self._handle_template_save()
            if path == "/api/templates/delete":
                return self._handle_template_delete()
            if path == "/api/generate":
                return self._handle_generate()
            if path == "/api/open-folder":
                return self._handle_open_folder()
            self._send_json({"error": "Unknown API endpoint"}, 404)
        except Exception as e:
            import traceback
            traceback.print_exc()
            self._send_json({"error": str(e)}, 500)

    def _handle_options_add(self):
        body = self._read_json_body()
        category = body.get("category")
        value = body.get("value")
        if not category or not value:
            return self._send_json({"error": "Thiếu dữ liệu"}, 400)

        with DATA_LOCK:
            opts = load_json(OPTIONS_PATH, {})
            if category not in opts:
                return self._send_json({"error": "Danh mục không hợp lệ"}, 400)

            if category == "durations":
                # value is {"label": "...", "value": int, "unit": "months"|"years"}
                exists = any(
                    d["value"] == value["value"] and d["unit"] == value["unit"]
                    for d in opts["durations"]
                )
                if not exists:
                    opts["durations"].append(value)
            else:
                val_str = str(value).strip()
                if val_str and val_str not in opts[category]:
                    opts[category].append(val_str)

            save_json(OPTIONS_PATH, opts)
        self._send_json({"ok": True, "options": opts})

    def _handle_options_delete(self):
        body = self._read_json_body()
        category = body.get("category")
        value = body.get("value")
        with DATA_LOCK:
            opts = load_json(OPTIONS_PATH, {})
            if category in opts:
                if category == "durations":
                    opts["durations"] = [
                        d for d in opts["durations"]
                        if not (d["value"] == value.get("value") and d["unit"] == value.get("unit"))
                    ]
                else:
                    opts[category] = [x for x in opts[category] if x != value]
                save_json(OPTIONS_PATH, opts)
        self._send_json({"ok": True, "options": opts})

    def _handle_template_scan(self):
        """
        Accept JSON with base64-encoded .docx or .doc file:
        { "filename": "mau_moi.docx", "content_b64": "..." }
        Saves a temp copy, converts .doc -> .docx if needed, and scans all RED spans.
        """
        import base64
        body = self._read_json_body()
        orig_name = body.get("filename") or "mau_moi.docx"
        b64 = body.get("content_b64") or ""
        if "," in b64:
            b64 = b64.split(",", 1)[1]
        raw = base64.b64decode(b64)

        ext = os.path.splitext(orig_name)[1].lower()
        if ext not in (".docx", ".doc"):
            return self._send_json({"error": "Chỉ hỗ trợ file Word (.docx hoặc .doc)"}, 400)

        temp_id = uuid.uuid4().hex[:10]
        safe_stem = sanitize_filename(os.path.splitext(orig_name)[0])
        staging_dir = os.path.join(TEMPLATES_DIR, "_staging")
        os.makedirs(staging_dir, exist_ok=True)

        if ext == ".doc":
            raw_doc_path = os.path.join(staging_dir, f"{temp_id}_{safe_stem}.doc")
            docx_path = os.path.join(staging_dir, f"{temp_id}_{safe_stem}.docx")
            with open(raw_doc_path, "wb") as f:
                f.write(raw)
            convert_doc_to_docx(raw_doc_path, docx_path)
            try:
                os.remove(raw_doc_path)
            except OSError:
                pass
        else:
            docx_path = os.path.join(staging_dir, f"{temp_id}_{safe_stem}.docx")
            with open(docx_path, "wb") as f:
                f.write(raw)

        red_fields = scan_red_fields(docx_path)
        self._send_json({
            "ok": True,
            "staged_file": os.path.basename(docx_path),
            "suggested_name": safe_stem,
            "red_fields": red_fields,
        })

    def _handle_template_save(self):
        body = self._read_json_body()
        staged_file = os.path.basename(body.get("staged_file") or "")
        name = (body.get("name") or "").strip()
        short_name = (body.get("short_name") or name[:18]).strip()
        category = (body.get("category") or "Tùy chỉnh").strip()
        description = (body.get("description") or "Mẫu hợp đồng bổ sung bởi người dùng.").strip()
        mappings = body.get("mappings") or []

        staging_path = os.path.join(TEMPLATES_DIR, "_staging", staged_file)
        if not staged_file or not os.path.isfile(staging_path):
            return self._send_json({"error": "Không tìm thấy file tạm đã tải lên"}, 400)
        if not name:
            return self._send_json({"error": "Vui lòng nhập tên mẫu hợp đồng"}, 400)

        with DATA_LOCK:
            templates = load_json(TEMPLATES_CFG_PATH, [])
            next_num = max([t.get("number", 0) for t in templates], default=0) + 1
            tpl_id = f"custom_{uuid.uuid4().hex[:8]}"
            final_filename = f"{next_num}. {sanitize_filename(name)}.docx"
            final_path = os.path.join(TEMPLATES_DIR, final_filename)
            shutil.move(staging_path, final_path)

            # Determine active fields from mappings
            used_fields = []
            custom_fields_def = []
            for m in mappings:
                fk = m.get("field") or ""
                if not fk or fk == "__ignore__":
                    continue
                if fk.startswith("custom:"):
                    cname = fk[7:]
                    custom_fields_def.append({"key": cname, "label": m.get("custom_label") or cname, "sample": m.get("find_text")})
                else:
                    base_fk = "so_hd" if fk in ("so_hd_nam", "so_hd_short", "so_hd_5") else fk
                    base_fk = "ngay_bat_dau" if fk == "ngay_thang_nam_full" else base_fk
                    if base_fk not in used_fields:
                        used_fields.append(base_fk)

            # Always include standard core fields so user can fill cleanly
            for core in ["ho_ten", "so_hd", "cccd", "ngay_cap", "ngay_sinh", "chuc_danh", "luong", "ngay_bat_dau", "thoi_han", "ngay_ket_thuc"]:
                if core not in used_fields:
                    used_fields.append(core)

            new_tpl = {
                "id": tpl_id,
                "number": next_num,
                "name": name,
                "short_name": short_name,
                "category": category,
                "filename": final_filename,
                "builtin": False,
                "default_duration": {"value": 1, "unit": "years"},
                "default_salary": "5.682.000",
                "fields": used_fields,
                "custom_fields": custom_fields_def,
                "mappings": mappings,
                "description": description,
            }
            templates.append(new_tpl)
            save_json(TEMPLATES_CFG_PATH, templates)

        self._send_json({"ok": True, "template": new_tpl, "templates": templates})

    def _handle_template_delete(self):
        body = self._read_json_body()
        tpl_id = body.get("id")
        with DATA_LOCK:
            templates = load_json(TEMPLATES_CFG_PATH, [])
            target = next((t for t in templates if t["id"] == tpl_id), None)
            if not target:
                return self._send_json({"error": "Không tìm thấy mẫu"}, 404)
            if target.get("builtin"):
                return self._send_json({"error": "Không thể xóa 8 mẫu mặc định"}, 400)
            templates = [t for t in templates if t["id"] != tpl_id]
            save_json(TEMPLATES_CFG_PATH, templates)
            fpath = os.path.join(TEMPLATES_DIR, target["filename"])
            if os.path.isfile(fpath):
                try:
                    os.remove(fpath)
                except OSError:
                    pass
        self._send_json({"ok": True, "templates": templates})

    def _handle_generate(self):
        body = self._read_json_body()
        template_ids: List[str] = body.get("template_ids") or []
        people: List[Dict[str, Any]] = body.get("people") or []
        highlight_changes = bool(body.get("highlight_changes", True))
        clear_red_text = bool(body.get("clear_red_text", True))
        custom_output_dir = (body.get("custom_output_dir") or "").strip()

        if not template_ids:
            return self._send_json({"error": "Vui lòng chọn ít nhất 1 mẫu hợp đồng"}, 400)
        if not people:
            return self._send_json({"error": "Vui lòng nhập thông tin ít nhất 1 nhân sự"}, 400)

        with DATA_LOCK:
            templates = load_json(TEMPLATES_CFG_PATH, [])
        tpl_map = {t["id"]: t for t in templates}

        batch_id = time.strftime("%Y%m%d_%H%M%S")
        batch_dir = os.path.join(OUTPUT_DIR, batch_id)
        os.makedirs(batch_dir, exist_ok=True)

        # Optional mirror to custom folder if user specified one
        mirror_dir = None
        if custom_output_dir and os.path.isdir(custom_output_dir):
            mirror_dir = custom_output_dir

        results = []
        used_names = set()

        for tid in template_ids:
            tpl = tpl_map.get(tid)
            if not tpl:
                continue
            tpl_path = os.path.join(TEMPLATES_DIR, tpl["filename"])
            if not os.path.isfile(tpl_path):
                continue

            for idx, person in enumerate(people, start=1):
                person_name = sanitize_filename(person.get("ho_ten") or f"NhanSu_{idx}")
                tpl_short = sanitize_filename(tpl.get("short_name") or tpl["name"])
                base_name = f"{tpl_short} - {person_name}"
                final_name = f"{base_name}.docx"
                dup = 2
                while final_name.lower() in used_names:
                    final_name = f"{base_name} ({dup}).docx"
                    dup += 1
                used_names.add(final_name.lower())

                out_path = os.path.join(batch_dir, final_name)
                info = generate_contract_docx(
                    template_path=tpl_path,
                    template_meta=tpl,
                    person=person,
                    output_path=out_path,
                    highlight_changes=highlight_changes,
                    clear_red_text=clear_red_text,
                )
                if mirror_dir:
                    shutil.copy2(out_path, os.path.join(mirror_dir, final_name))

                info["download_url"] = "/api/download/" + urllib.parse.quote(f"{batch_id}/{final_name}")
                results.append(info)

        self._send_json({
            "ok": True,
            "batch_id": batch_id,
            "batch_dir": mirror_dir or batch_dir,
            "internal_batch_dir": batch_dir,
            "zip_url": f"/api/download-zip/{batch_id}",
            "files": results,
        })

    def _handle_open_folder(self):
        body = self._read_json_body()
        folder = (body.get("folder") or OUTPUT_DIR).strip()
        if os.path.isdir(folder):
            subprocess.Popen(["explorer", os.path.abspath(folder)])
            return self._send_json({"ok": True})
        return self._send_json({"error": "Thư mục không tồn tại"}, 404)


def run_server(port: int = 8765, open_browser: bool = True):
    server = ThreadingHTTPServer(("127.0.0.1", port), AppHandler)
    url = f"http://127.0.0.1:{port}"
    print(f"GlassHR Contract Studio đang chạy tại: {url}")
    if open_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    import sys
    port = 8765
    no_browser = "--no-browser" in sys.argv
    for arg in sys.argv[1:]:
        if arg.isdigit():
            port = int(arg)
    run_server(port=port, open_browser=not no_browser)
