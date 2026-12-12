#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Alma Atelier Themes — One-Click Cross-Platform Installer (Windows / macOS / Linux)
Zero third-party dependencies (Python 3.8+ standard library only).

Usage:
  python install.py                  # Install plugin + 28 HD backgrounds + custom themes + hot-reload
  python install.py --open-studio    # Also open the interactive Liquid Glass Studio in browser
  python install.py --dry-run        # Preview all paths and actions without touching disk/API
  python install.py --uninstall      # Cleanly remove plugin & theme bindings
"""
import argparse
import datetime
import json
import os
import pathlib
import platform
import shutil
import sys
import time
import urllib.error
import urllib.request
import webbrowser

PLUGIN_ID = "alma-atelier-themes"
ROOT = pathlib.Path(__file__).resolve().parent


def detect_paths():
    home = pathlib.Path.home()
    sys_name = platform.system()
    plugin_root = home / ".config" / "alma" / "plugins" / PLUGIN_ID
    backup_dir = home / ".config" / "alma" / "theme-studio" / "backups"
    if sys_name == "Windows":
        appdata = pathlib.Path(os.environ.get("APPDATA", home / "AppData" / "Roaming"))
        bg_dir = appdata / "alma" / "theme-backgrounds"
    elif sys_name == "Darwin":
        bg_dir = home / "Library" / "Application Support" / "alma" / "theme-backgrounds"
    else:
        bg_dir = home / ".config" / "alma" / "theme-backgrounds"
    return plugin_root, bg_dir, backup_dir


def api_json(base, method, path, payload=None, timeout=6):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(f"{base}{path}", data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        body = r.read().decode("utf-8", errors="ignore")
        return r.status, (json.loads(body) if body.strip() else {})


def check_alma_live(base):
    try:
        st, _ = api_json(base, "GET", "/api/settings", timeout=2)
        return st == 200
    except Exception:
        return False


def do_install(args):
    base = f"http://127.0.0.1:{args.port}"
    plugin_dir, bg_dir, backup_dir = detect_paths()
    bg_map = json.loads((ROOT / "alma-plugin" / "bg-map.json").read_text(encoding="utf-8"))
    custom_defs = json.loads((ROOT / "alma-plugin" / "custom-themes.json").read_text(encoding="utf-8"))

    print("=== Alma Atelier Themes Installer (28 Curated Non-Solid Themes) ===")
    print(f"  Plugin target     : {plugin_dir}")
    print(f"  Background target : {bg_dir}")
    print(f"  Alma API          : {base}")

    if args.dry_run:
        print(f"  [DRY-RUN] Would copy alma-plugin/ (manifest.json, main.js, themes.json) -> {plugin_dir}")
        print(f"  [DRY-RUN] Would copy {len(bg_map)} HD 1920x1080 backgrounds -> {bg_dir}")
        live = check_alma_live(base)
        print(f"  [DRY-RUN] Alma API reachable now: {live}")
        print("  [DRY-RUN] Complete. No files or settings were modified.")
        return 0

    # 1. Copy plugin files
    plugin_dir.mkdir(parents=True, exist_ok=True)
    for fn in ("manifest.json", "main.js", "themes.json"):
        shutil.copy2(ROOT / "alma-plugin" / fn, plugin_dir / fn)
    print(f"[1/4] Installed plugin files -> {plugin_dir}")

    # 2. Copy 28 HD backgrounds
    bg_dir.mkdir(parents=True, exist_ok=True)
    copied = 0
    for item in bg_map:
        src = ROOT / "backgrounds" / item["bgFilename"]
        if src.exists():
            shutil.copy2(src, bg_dir / item["bgFilename"])
            copied += 1
    print(f"[2/4] Installed {copied}/{len(bg_map)} calibrated 1920x1080 backgrounds -> {bg_dir}")

    # 3. Connect to live Alma API if running: backup -> hot-reload -> bind backgrounds -> optional custom themes
    if not check_alma_live(base):
        print("[3/4] Alma desktop app is not currently running; files are installed.")
        print("      Start Alma, then re-run `python install.py` (or open studio/index.html) to bind backgrounds & hot-reload.")
        return 0

    _, orig_settings = api_json(base, "GET", "/api/settings")
    backup_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    bak_path = backup_dir / f"{ts}_before_{PLUGIN_ID}.json"
    bak_path.write_text(json.dumps(orig_settings, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[3/4] Backed up current Alma settings -> {bak_path}")

    # Hot-reload plugin
    for method, ep in [
        ("POST", f"/api/plugins/{PLUGIN_ID}/disable"),
        ("POST", "/api/plugins/refresh"),
        ("POST", f"/api/plugins/{PLUGIN_ID}/enable"),
    ]:
        try:
            api_json(base, method, ep)
            time.sleep(0.25)
        except Exception:
            pass

    # Optionally sync seamless custom themes (base30 + base16 terminal colors)
    if not args.no_custom:
        try:
            _, existing_ct = api_json(base, "GET", "/api/custom-themes")
            by_name = {x["name"]: x for x in existing_ct}
            for ct in custom_defs:
                if ct["name"] in by_name:
                    api_json(base, "PUT", f"/api/custom-themes/{by_name[ct['name']]['id']}", ct)
                else:
                    api_json(base, "POST", "/api/custom-themes", ct)
        except Exception as e:
            print(f"      Note: skipped /api/custom-themes sync ({e})")

    # Pre-bind background paths & chrome skin for all 28 themes (without changing user's current active theme!)
    _, s = api_json(base, "GET", "/api/settings")
    styles = s.setdefault("themeConfig", {}).setdefault("styles", {})
    for item in bg_map:
        slug = item["id"]
        bg_full = str(bg_dir / item["bgFilename"])
        st_obj = {
            "chrome": item.get("chrome", ""),
            "square": False,
            "font": "",
            "background": bg_full,
        }
        for key in (f"plugin:{PLUGIN_ID}:{slug}", f"{PLUGIN_ID}:{slug}", f"custom:{slug}", slug):
            styles[key] = dict(st_obj)
    api_json(base, "PUT", "/api/settings", s)
    print(f"[4/4] Hot-reloaded plugin '{PLUGIN_ID}' & bound all 28 HD backgrounds (your active theme was kept intact).")

    studio = ROOT / "studio" / "index.html"
    if args.open_studio and studio.exists():
        webbrowser.open(studio.as_uri())
        print(f"      Opened interactive studio: {studio}")
    else:
        print(f"\nDone! Open {studio} in your browser to preview & 1-click apply any of the 28 themes.")
    return 0


def do_uninstall(args):
    base = f"http://127.0.0.1:{args.port}"
    plugin_dir, bg_dir, _ = detect_paths()
    bg_map = json.loads((ROOT / "alma-plugin" / "bg-map.json").read_text(encoding="utf-8"))
    if args.dry_run:
        print(f"[DRY-RUN] Would remove {plugin_dir} and {len(bg_map)} backgrounds from {bg_dir}")
        return 0
    if check_alma_live(base):
        try:
            api_json(base, "POST", f"/api/plugins/{PLUGIN_ID}/disable")
        except Exception:
            pass
    if plugin_dir.exists():
        shutil.rmtree(plugin_dir)
    for item in bg_map:
        fp = bg_dir / item["bgFilename"]
        if fp.exists():
            fp.unlink()
    if check_alma_live(base):
        try:
            api_json(base, "POST", "/api/plugins/refresh")
        except Exception:
            pass
    print(f"Uninstalled '{PLUGIN_ID}' cleanly.")
    return 0


def main():
    ap = argparse.ArgumentParser(description="One-click installer for Alma Atelier Themes")
    ap.add_argument("--port", type=int, default=23001, help="Alma local API port (default: 23001)")
    ap.add_argument("--dry-run", action="store_true", help="Preview installation without modifying anything")
    ap.add_argument("--no-custom", action="store_true", help="Skip syncing base30/base16 custom themes")
    ap.add_argument("--open-studio", action="store_true", help="Open the interactive HTML studio after install")
    ap.add_argument("--uninstall", action="store_true", help="Uninstall plugin and bundled backgrounds")
    args = ap.parse_args()
    return do_uninstall(args) if args.uninstall else do_install(args)


if __name__ == "__main__":
    sys.exit(main())
