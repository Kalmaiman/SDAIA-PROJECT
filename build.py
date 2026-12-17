"""Build one self-contained HTML file: no network requests at run time."""
import base64, io, json, pathlib, sys
from PIL import Image

root = pathlib.Path(__file__).parent
assets = root / "assets"
fonts = root / "fonts"

def data_uri(name, width):
    im = Image.open(assets / f"{name}.png")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=90)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()

widths = {"hero": 1400, "doc": 180, "person": 200, "lens": 180, "bulb": 180, "seal": 200,
          "manager": 260, "analyst": 260, "dev": 260, "dept": 260, "admin": 260, "logo": 480}
del widths["logo"]  # this edition ships without the official logo
images = {k: data_uri(k, w) for k, w in widths.items()}

faces = ""
for family, pkg, weights in (("Plex", "ibm-plex-sans-arabic", (400, 700)), ("Alex", "alexandria", (700, 800))):
    for weight in weights:
        for subset, rng in (("arabic", "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF"),
                            ("latin", "U+0000-00FF,U+2000-206F")):
            raw = (fonts / f"{pkg}-{subset}-{weight}-normal.woff2").read_bytes()
            faces += (f"@font-face{{font-family:'{family}';font-weight:{weight};font-display:swap;unicode-range:{rng};"
                      f"src:url(data:font/woff2;base64,{base64.b64encode(raw).decode()}) format('woff2')}}\n")

css = (root / "src/style.css").read_text()
js = (root / "src/app.js").read_text() + (root / "src/analyst.js").read_text() + (root / "src/dash.js").read_text() + (root / "src/admin.js").read_text()
html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>إدارة هندسة الإجراءات وتطوير الأعمال</title>
<style>{faces}{css}</style>
</head>
<body>
<header class="gov"><div><img alt="الشعار" hidden><div class="dep">إدارة هندسة الإجراءات وتطوير الأعمال</div><div class="who"><b>نسخة تجريبية</b><div id="date"></div></div></div></header>
<div class="bar"><nav id="nav" aria-label="التنقل"></nav></div>
<div class="subbar"><nav id="sub" aria-label="أقسام الصفحة"></nav></div>
<main class="wrap"><div id="abar"></div><div id="view" class="wrap" style="padding:0"></div>
<footer><span>للاستخدام الداخلي · بيانات تجريبية فقط، وتُحفظ في هذا المتصفح</span><button class="btn ghost small" data-reset>إعادة البيانات التجريبية</button></footer></main>
<div class="toast" id="toast" role="status" hidden></div>
<script>const ASSETS = {json.dumps(images)};
{js}</script>
</body>
</html>
"""
out = root / "dist" / "منصة هندسة الإجراءات - نسخة 12.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(out, len(html) // 1024, "KB")
