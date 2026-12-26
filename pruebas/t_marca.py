from base import *
import json, os
# Nombre e ícono de la app: íconos adaptables en todos los manifiestos y nombre libre armado por el service worker. Datos sintéticos.
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def manifiestos():
  m=json.load(open(os.path.join(R,'manifest.webmanifest')))
  check(any(i.get('purpose')=='maskable' for i in m['icons']),'el manifiesto principal tiene ícono adaptable')
  malos=[]
  for k in ["clasico","agenda","flor","libreta","hoja","estrella","corazon","hogar","lago","montana","molecula","cohete","brujula","cafe","libro","planeta"]:
    for i in range(4):
      f=os.path.join(R,f'icons/v/m-{k}-{i}.webmanifest');v=json.load(open(f))
      ok=any(x.get('purpose')=='maskable' for x in v['icons']) and v['id']=='../../' and v.get('shortcuts') and all(os.path.exists(os.path.join(R,'icons/v',x['src'])) for x in v['icons'])
      if not ok: malos.append(f)
  check(not malos,f'los 64 manifiestos (16 íconos × 4 nombres) tienen ícono adaptable, el mismo id y accesos rápidos {malos[:3]}')
manifiestos()
async def c(pg,W):
  await pg.evaluate('()=>{localStorage.setItem("memphisMarca",JSON.stringify({nombre:"Mi Lago Azul",icono:"lago"}));if(S)S.marca={nombre:"Mi Lago Azul",icono:"lago"};aplicarMarca()}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('document.querySelector("link[rel=manifest]").getAttribute("href")')=="marca.webmanifest",f'[{W}] con un nombre libre la app usa marca.webmanifest')
  check(await pg.evaluate('caches.open("memphis-marca").then(c=>c.match("marca")).then(r=>r.json()).then(j=>j.nombre)')=="Mi Lago Azul",f'[{W}] el nombre libre queda guardado en este dispositivo')
  ctl=await pg.evaluate('!!(navigator.serviceWorker&&navigator.serviceWorker.controller)')
  if ctl:
    # la página no puede usar fetch con su CSP (connect-src); se abre el manifiesto en otra pestaña, que sí pasa por el service worker
    p2=await pg.context.new_page(); await p2.goto(pg.url.split("?")[0].rsplit("/",1)[0]+"/marca.webmanifest")
    j=json.loads(await p2.evaluate('document.body.innerText')); await p2.close()
    check(j['name']=="Mi Lago Azul" and j['short_name']=="Mi Lago Azul" and any(i.get('purpose')=='maskable' and 'lago-mask' in i['src'] for i in j['icons']),f'[{W}] el service worker arma el manifiesto con ese nombre y el ícono Lago adaptable')
  else:
    print("   (sin service worker activo en esta prueba: se revisa solo el guardado)")
  await pg.evaluate('()=>{localStorage.setItem("memphisMarca",JSON.stringify({nombre:"Agenda MP",icono:"cohete"}));if(S)S.marca={nombre:"Agenda MP",icono:"cohete"};aplicarMarca()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelector("link[rel=manifest]").getAttribute("href")')=="icons/v/m-cohete-1.webmanifest",f'[{W}] un nombre de la lista usa su manifiesto fijo')
  # en Apariencia: elegir ícono guarda la copia en el dispositivo y, al recargar (antes del PIN), Chrome ya ve ese ícono
  await pg.evaluate('()=>{localStorage.removeItem("memphisMarca");if(S)S.marca={nombre:"Memphis",icono:"clasico"};aplicarMarca();apariencia()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!$("#apMarca")&&document.querySelectorAll("#apMarca [data-ico]").length')==16,f'[{W}] Apariencia tiene «Nombre e ícono de la app» con los 16 íconos')
  check(await pg.evaluate('!document.querySelector("#ajPerfil [data-ico]")'),f'[{W}] ya no está repetido en Ajustes')
  await pg.evaluate('()=>document.querySelector("#apMarca [data-ico=planeta]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('JSON.parse(localStorage.getItem("memphisMarca")).icono')=="planeta",f'[{W}] el ícono elegido queda también en este dispositivo')
  await pg.evaluate('()=>cerrar()'); await pg.reload(); await pg.wait_for_timeout(1500)
  check(await pg.evaluate('document.querySelector("link[rel=manifest]").getAttribute("href")')=="icons/v/m-planeta-0.webmanifest",f'[{W}] antes de poner el PIN, Chrome ya ve el manifiesto del ícono elegido')
  await pg.evaluate('()=>{localStorage.removeItem("memphisMarca");if(S)delete S.marca;aplicarMarca()}')
correr(8952,c,(412,))
