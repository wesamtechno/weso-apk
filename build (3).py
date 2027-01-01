#!/usr/bin/env python3
"""Generate one static page per app: app/<id>/index.html (GitHub Pages / surge friendly)."""
import json, os, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))

TPL = """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} — ويسو</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="../../assets/weso-mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/styles.css">
</head>
<body>
<main id="main"></main>
<footer class="foot">ويسو — برامج وألعاب نعملها ونطوّرها واحدة واحدة.</footer>
<script>window.WESO_APP = {id!r}; window.WESO_BASE = "../../";</script>
<script src="../../assets/detail.js"></script>
</body>
</html>
"""

apps = os.path.join(ROOT, "app")
if os.path.isdir(apps):
    shutil.rmtree(apps)

for item in data["items"]:
    if not item.get("available"):
        continue
    d = os.path.join(apps, item["id"])
    os.makedirs(d, exist_ok=True)
    html = TPL.format(
        name=item["name"],
        desc=(item.get("description") or "").replace('"', "&quot;"),
        id=item["id"],
    )
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print("built app/%s/index.html" % item["id"])
