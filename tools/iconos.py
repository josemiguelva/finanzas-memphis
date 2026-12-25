#!/usr/bin/env python3
"""Genera los íconos de la app (normales y adaptables «maskable») y los manifiestos de cada combinación
nombre × ícono a partir de manifest.webmanifest. Uso: python3 tools/iconos.py  (requiere cairosvg).
Solo crea o reescribe archivos de icons/ y marca.webmanifest; nunca borra manifiestos viejos (instalaciones existentes los usan)."""
import json, re, os, cairosvg
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONOS = ["clasico","agenda","flor","libreta","hoja","estrella","corazon","hogar","lago","montana","molecula","cohete","brujula","cafe","libro","planeta"]
NOMBRES = ["Memphis","Agenda MP","Mi agenda","Agenda"]

def adaptable(svg):
    """Fondo a sangre (sin esquinas redondeadas) y dibujo reducido al 82 % para quedar en la zona segura."""
    m = re.match(r'(<svg[^>]*>)\s*(<rect[^>]*?)\s*rx="[\d.]+"([^>]*/>)(.*)</svg>\s*$', svg, re.S)
    if not m: raise SystemExit("formato de SVG inesperado")
    cab, r1, r2, resto = m.groups()
    return f'{cab}{r1}{r2}<g transform="translate(256 256) scale(.82) translate(-256 -256)">{resto}</g></svg>'

def png(svg, ruta, lado): cairosvg.svg2png(bytestring=svg.encode(), write_to=ruta, output_width=lado, output_height=lado)

base = json.load(open(os.path.join(R, "manifest.webmanifest"), encoding="utf-8"))
for k in ICONOS:
    src = os.path.join(R, "icons/icon.svg" if k == "clasico" else f"icons/v/{k}.svg")
    svg = open(src, encoding="utf-8").read()
    if k == "clasico" and not os.path.exists(os.path.join(R, "icons/v/clasico.svg")): open(os.path.join(R, "icons/v/clasico.svg"), "w").write(svg)
    for lado in (192, 512): png(svg, os.path.join(R, f"icons/v/{k}-{lado}.png"), lado); png(adaptable(svg), os.path.join(R, f"icons/v/{k}-mask-{lado}.png"), lado)
# el clásico también en la raíz de icons/ (el manifiesto principal)
svg = open(os.path.join(R, "icons/icon.svg"), encoding="utf-8").read()
for lado in (192, 512): png(adaptable(svg), os.path.join(R, f"icons/icon-mask-{lado}.png"), lado)

def iconos(pref, k):
    p = "icons/icon" if k == "clasico" and pref == "" else f"{pref}icons/v/{k}" if pref == "" else f"{k}"
    return [{"src": f"{p}-192.png", "sizes": "192x192", "type": "image/png"}, {"src": f"{p}-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": f"{p}-mask-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"}, {"src": f"{p}-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]

# manifiesto principal: conserva todo y añade los adaptables
ic = [i for i in base["icons"] if i.get("purpose") != "maskable"]
ic += [{"src": "icons/icon-mask-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"}, {"src": "icons/icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
base["icons"] = ic
json.dump(base, open(os.path.join(R, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(os.path.join(R, "manifest.webmanifest"), "a").write("\n")
# respaldo de marca.webmanifest (el service worker lo reemplaza por el nombre e ícono elegidos)
json.dump(base, open(os.path.join(R, "marca.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def rebase(v):  # rutas relativas a la raíz → relativas a icons/v/
    if isinstance(v, dict): return {k: (("../../" + x[2:] if x.startswith("./") else "../../" + x) if k in ("src", "url", "action", "start_url", "scope", "id") and isinstance(x, str) and not x.startswith(("http", "../")) else rebase(x)) for k, x in v.items()}
    if isinstance(v, list): return [rebase(x) for x in v]
    return v
for k in ICONOS:
    for i, n in enumerate(NOMBRES):
        m = rebase(json.loads(json.dumps(base)))
        m["name"] = n; m["short_name"] = n[:12]; m["icons"] = iconos("x", k)
        for a in ("start_url", "scope", "id"):
            if m.get(a) == "../../.": m[a] = "../../"
        json.dump(m, open(os.path.join(R, f"icons/v/m-{k}-{i}.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("íconos y manifiestos listos:", len(ICONOS), "íconos ×", len(NOMBRES), "nombres")
