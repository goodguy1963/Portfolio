#!/usr/bin/env python3
"""Inject Cloudflare's manual Web Analytics beacon into public HTML at build time."""
from pathlib import Path
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

BASE = "https://goodguy1963.github.io/Portfolio/"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
MARKER = 'data-portfolio-analytics="cloudflare"'

def public_pages(root):
    paths = []
    for node in ET.parse(root / "sitemap.xml").getroot().findall("s:url/s:loc", NS):
        url = (node.text or "").strip()
        if not url.startswith(BASE):
            raise ValueError(f"Unexpected canonical origin in sitemap: {url}")
        route = url[len(BASE):]
        if route and not re.fullmatch(r"cases/[a-z0-9-]+/", route):
            raise ValueError(f"Unexpected public route: {route}")
        html_path = root / route / "index.html"
        if not html_path.is_file():
            raise ValueError(f"Missing HTML for {url}")
        paths.append(html_path)
    if len(set(paths)) != len(paths) or not paths:
        raise ValueError("Sitemap is empty or contains duplicate routes")
    return paths

def configure(root, token=None):
    if not token:
        return 0
    if not re.fullmatch(r"[a-zA-Z0-9_-]{16,128}", token):
        raise ValueError("Invalid Cloudflare Web Analytics token format")
    options = json.dumps({"token": token, "spa": False}, separators=(",", ":"))
    snippet = f"""<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" {MARKER} data-cf-beacon='{options}'></script>"""
    updates = {}
    paths = public_pages(root)
    for path in paths:
        source = path.read_text(encoding="utf-8")
        if MARKER in source:
            if source.count(MARKER) != 1 or snippet not in source:
                raise ValueError(f"Conflicting beacon in {path.name}")
            continue
        if "static.cloudflareinsights.com/beacon.min.js" in source:
            raise ValueError(f"Unmanaged beacon in {path.name}")
        source, n = re.subn(r"</body\s*>", lambda _: "  " + snippet + "\n</body>", source, flags=re.I)
        if n != 1:
            raise ValueError(f"Expected one closing body in {path.name}")
        updates[path] = source
    for path, content in updates.items():
        path.write_text(content, encoding="utf-8", newline="\n")
    return len(updates)

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: configure-analytics.py <static build directory>")
    token = os.environ.get("CLOUDFLARE_WEB_ANALYTICS_TOKEN", "").strip()
    if not token:
        print("Cloudflare Web Analytics is off: deployment variable is not configured.")
    else:
        count = configure(Path(sys.argv[1]), token)
        print(f"Configured Cloudflare Web Analytics on {count} page(s).")
