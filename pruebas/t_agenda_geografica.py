# 📍 Ubicaciones (explorador geográfico): menú sin nombres repetidos, privacidad en todas las salidas, conteos sin duplicar,
# filtros comunes, solo lectura, un solo mapa vivo, nada de red sin aceptar, y miles de registros. Solo datos sintéticos.
from base import *
SEM='''()=>{const ah="2026-12-20T10:00:00Z",G=(la,lo)=>({lat:la,lon:lo}),N=(id,o)=>S.diario.push({id,tipo:"nota",titulo:id,texto:"",fecha:"2026-12-20",hora:"09:30",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[],...o}),
   A=(c,g,n)=>({tipo:"archivo",original:n||c+".jpg",mime:"image/jpeg",tam:1,sha:c.repeat(64),geo:g});
   for(const [i,n,la,lo] of [["l1","Campus sintético",4.638,-74.084],["l2","Parque sintético",4.658,-74.094],["l3","Tienda sintética",4.7,-74.05]])S.fichas.push({id:i,tipo:"lugar",nombre:n,alias:i==="l1"?["El campus"]:[],nota:"",creado:ah,editado:"",datos:{geo:{lat:la,lon:lo,r:60}}});
   S.fichas.push({id:"l4",tipo:"lugar",nombre:"Lugar sin punto",alias:[],nota:"",creado:ah,editado:"",datos:{}});
   N("Clase visible",{lugar:"el campus",texto:"con @[Persona Sintética] #[curso]",adjuntos:["1","2","3","4","5"].map(c=>A(c,G(4.63801,-74.08401)))});
   N("Dos sitios",{lugar:"Parque sintético",fecha:"2026-11-02",adjuntos:[A("6",G(4.7,-74.05))]});
   N("Enlace en texto",{texto:"📍 https://www.openstreetmap.org/?mlat=4.61&mlon=-74.07",fecha:"2025-03-01",hora:""});
   N("SECRETO_privada",{lugar:"Campus sintético",priv:{iv:"a".repeat(16),ct:"b"},adjuntos:[A("7",G(1.11111,-71.11111))]});
   N("SECRETO_oculta",{oculto:true,lugar:"Campus sintético",adjuntos:[A("8",G(2.22222,-72.22222))]});
   N("SECRETO_discreta",{disc:true,lugar:"Campus sintético",adjuntos:[A("9",G(3.33333,-73.33333))]});
   S.hogar=S.hogar||[];const H=(id,o)=>S.hogar.push(normHo({id,titulo:id,tipo:"t_otro",fecha:"2026-12-10",creado:ah,...o}));H("Arreglo visible",{lugar:"Parque sintético"});H("SECRETO_hogar",{priv:true,lugar:"Parque sintético",adjuntos:[A("a",G(5.5,-75.5))]});
   S.salud=S.salud||[];S.salud.push({id:"sx1",tipo:"cita",titulo:"Cita sintética",texto:"",fecha:"2026-12-15",hora:"08:00",personas:[],sintomas:[],lugar:"Campus sintético",meds:[],vacunas:[],medidas:{},adjuntos:[],enlaces:[],fuentes:[],movs:[],evo:[],versiones:[],creado:ah,editado:""});
   S.intimo=[{id:"i1",fecha:"2026-12-01",titulo:"SECRETO_intimo",adjuntos:[A("b",G(6.6,-76.6))]}];
   S.mov[0].id&&(S.vinculos=S.vinculos||[]).push({id:"vx",a:"m:"+S.mov[0].id,b:"f:l3",no:false,nota:"",creado:ah})}'''
async def c(pg,W):
  red=[]; 
  async def tesela(r): red.append(r.request.url); await r.fulfill(status=200,content_type='image/png',body=__import__('base64').b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='))
  await pg.route('https://tile.openstreetmap.org/**',tesela)
  await pg.evaluate(SEM); await pg.evaluate('()=>{ponModo("ambos");TD.vista="dia";irModulo("dia")}'); await pg.wait_for_timeout(500)
  # ---------- menú: cada opción se lee una sola vez
  r=await pg.evaluate('''()=>[...document.querySelectorAll("#tabsD .agFamB,#tabsD .ubiB,#tabsH .agFamB")].map(b=>[b.textContent.trim(),getComputedStyle(b,"::after").content])''')
  check(len(r)>=2 and all(x[1] in('none','normal') for x in r),f'[{W}] «Agenda familiar» y «Ubicaciones» sin texto repetido {r}')
  r=await pg.evaluate('''()=>[...document.querySelectorAll("header nav button[data-mshl]")].filter(b=>b.textContent.replace(/[^\\p{L}]/gu,"").length>2).map(b=>b.id||b.textContent)''')
  check(not r,f'[{W}] ningún otro botón del menú repite su nombre {r}')
  # ---------- equivalencia con geoDe y estado intacto
  d=await pg.evaluate('''()=>{const P=puntosUbi().filter(p=>p.t!=="foto"&&p.t!=="lug"),mal=[];for(const [col,k,t] of [["diario","d","d"],["salud","s","s"],["mov","m","m"]])for(const o of S[col]){if(o.priv||o.oculto||o.disc)continue;const g=geoDe({...o,adjuntos:[]},t),p=P.find(x=>x.key===k+":"+o.id);if(!!g!==!!p||g&&(g.lat!==p.g.lat||g.lon!==p.g.lon))mal.push(o.id)}return mal}''')
  check(not d,f'[{W}] la ubicación de cada registro es la misma de antes {d}')
  await pg.evaluate('()=>{window.__n=0;const c=window.changed;window.changed=function(){window.__n++;return c.apply(this,arguments)};window.__s=JSON.stringify(S)}')
  await pg.evaluate('()=>$("#tabsD .ubiB").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('TD.vista==="ubi"&&!!$("#ux")&&$("#tabsD .ubiB").classList.contains("on")'),f'[{W}] «Ubicaciones» abre la vista y queda marcada')
  check(await pg.evaluate('!window.L')and not red,f'[{W}] la lista no carga el mapa ni usa la red')
  # ---------- conteos
  r=await pg.evaluate('''()=>{const L=uxFiltrados(),G=uxAgrupar(L),n=id=>{const g=G.find(x=>x.id==="f:"+id);return g?g.R.size:0};return{u:uxUnicos(L),l1:n("l1"),l2:n("l2"),l3:n("l3"),fotos:[...G.find(x=>x.id==="f:l1").R.values()].find(r=>r.p.rt==="Clase visible").n}}''')
  check(r=={'u':6,'l1':2,'l2':2,'l3':2,'fotos':5},f'[{W}] cinco fotos en un sitio = un registro; en dos sitios cuenta una vez en el total {r}')
  # ---------- privacidad en todas las salidas
  for v in ["lista","crono","album","est"]:
    t=await pg.evaluate('v=>{UX.kind="act";UX.view=v;uxPinta();return $("#ux").innerHTML}',v)
    check('SECRETO' not in t,f'[{W}] «{v}» no muestra nada privado, oculto ni discreto')
  k=await pg.evaluate('''()=>{let b;const d=window.descargar,cf=window.confirm;window.confirm=()=>true;window.descargar=x=>{b=x};exportarKML(puntosUbi());window.descargar=d;window.confirm=cf;return b.text()}''')
  check('SECRETO' not in k and not any(x in k for x in ['1.111','2.222','3.333','5.5','6.6']),f'[{W}] el KML tampoco (ni sus coordenadas)')
  r=await pg.evaluate('()=>{UX.view="lista";UX.q="secreto";uxPinta();const n=UX.G.length;UX.q="";return n}'); check(r==0,f'[{W}] el buscador no los encuentra')
  # abierta con el PIN (contenido en memoria) sigue fuera
  r=await pg.evaluate('()=>{const e=S.diario.find(x=>x.id==="SECRETO_privada");PRIV.mat.add(e);const n=puntosUbi().filter(p=>p.key.includes("SECRETO")).length;PRIV.mat.delete(e);return n}'); check(r==0,f'[{W}] una nota privada abierta con el PIN tampoco entra')
  r=await pg.evaluate('()=>{ponModo("trabajo");const m=[...new Set(puntosUbi().map(p=>p.mod))];ponModo("ambos");return m}'); check('fin' not in r and 'sal' not in r,f'[{W}] el modo Trabajo deja fuera Finanzas y Salud {r}')
  # ---------- filtros
  F=lambda o:pg.evaluate('o=>{uxLimpiar();UX.idx=null;Object.assign(UX,{q:"",view:"lista",kind:"act"},o);uxPinta();return uxUnicos(UX.L)}',o)
  a=[await F({'per':'30'}),await F({'per':'rango','desde':'2026-11-02','hasta':'2026-11-02'}),await F({'per':'rango','desde':'2026-11-30','hasta':'2026-11-01'}),await F({'mod':'sal'}),await F({'pers':'Persona Sintética'}),await F({'tema':'curso'}),await F({'q':'sintetica cita'}),await F({'q':'zzz'})]
  check(a[1:]==[1,1,1,1,1,1,0] and a[0]>=3,f'[{W}] período, rango invertido, módulo, persona, etiqueta y búsqueda sin tildes {a}')
  check('Quitar filtros' in await pg.evaluate('$("#uxC").innerText'),f'[{W}] sin resultados ofrece quitar filtros')
  await F({}); 
  r=await pg.evaluate('()=>{UX.kind="lug";uxBarra();uxPinta();const t=$("#uxC").innerText;UX.kind="act";uxBarra();uxPinta();return t}'); check('Lugar sin punto' in r and 'Sin ubicación' in r,f'[{W}] el directorio incluye lugares sin ubicación')
  # ---------- mapa: pide permiso, carga una vez, se suelta
  await pg.evaluate('()=>{UX.view="mapa";uxBarra();uxPinta()}'); await pg.wait_for_timeout(200)
  check(not red and await pg.locator('[data-uxp=osm]').count()==1,f'[{W}] antes de usar OpenStreetMap avisa y espera')
  await pg.click('[data-uxp=no]'); await pg.wait_for_timeout(900)
  check(not red and await pg.locator('#uxMapa .ux-mk').count()>=2,f'[{W}] «Solo los puntos» funciona sin red')
  await pg.evaluate('()=>{UX.plano="osm";uxSoltar();$("#uxC").innerHTML="";uxPinta()}'); await pg.wait_for_timeout(1200)
  check(len(red)>0 and all(u.split('?')[0].endswith('.png') and '?' not in u for u in red),f'[{W}] al aceptar pide solo teselas ({len(red)})')
  t=await pg.evaluate('$("#uxMapa").innerHTML'); check('SECRETO' not in t and 'OpenStreetMap' in t,f'[{W}] mapa con atribución y sin nada privado')
  await pg.evaluate('()=>{window.__m=UX.map;window.__c=JSON.stringify(UX.map.getCenter());UX.q="campus";uxPinta()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('UX.map===window.__m&&JSON.stringify(UX.map.getCenter())===window.__c&&document.querySelectorAll("#uxMapa .ux-mk").length===1'),f'[{W}] filtrar usa el mismo mapa y no lo mueve')
  await pg.evaluate('()=>{UX.q="";UX.view="calor";uxBarra();uxPinta()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('#uxMapa .ux-mk.cal').count()>=2,f'[{W}] calor sobre el mismo mapa')
  await pg.evaluate('()=>{for(let i=0;i<12;i++){UX.view=i%2?"mapa":"lista";uxPinta()}}'); await pg.wait_for_timeout(900)
  check(await pg.evaluate('document.querySelectorAll(".leaflet-container").length===1'),f'[{W}] cambiar rápido de vista deja un solo mapa')
  await pg.evaluate('()=>{TD.vista="dia";render()}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('UX.map===null&&UX.idx===null&&!UX.ro'),f'[{W}] al salir se suelta el mapa y el índice')
  # ---------- solo lectura
  await pg.evaluate('()=>verUbicaciones()'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('window.__n===0&&JSON.stringify(S)===window.__s'),f'[{W}] ver, filtrar y mover el mapa no cambia ni guarda nada')
  # ---------- abrir el original y volver
  await pg.evaluate('()=>{uxSoltar();UX.view="lista";UX.q="clase";uxBarra();uxPinta();$("#uxC [data-uxl]").click()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector(($("#dlg").open?"#dlgB":"#uxDet")+" [data-uxr]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('$("#dlg").open&&$("#dlg").textContent.includes("Clase visible")'),f'[{W}] «ver original» abre la nota de siempre')
  await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(200); check(await pg.evaluate('TD.vista==="ubi"&&$("#uxQ").value==="clase"&&!!UX.sel'),f'[{W}] al cerrar se conserva la búsqueda y la selección')
  # ---------- ancho
  for w in (360,412,768,1024,1280,1440):
    await pg.set_viewport_size({'width':w,'height':860})
    for v in ["lista","mapa","est"]:
      await pg.evaluate('v=>{UX.q="";UX.fil=true;UX.view=v;uxBarra();uxFiltrosUI();uxPinta()}',v); await pg.wait_for_timeout(250)
      s=await pg.evaluate('document.documentElement.scrollWidth-innerWidth'); 
      if s>1: check(False,f'[{W}] {w}px {v}: se desborda {s}px')
  check(True,f'[{W}] seis anchos revisados'); await pg.set_viewport_size({'width':W,'height':860})
  # ---------- cantidad
  for n in (2000,10000):
    r=await pg.evaluate('''n=>{const b=S.diario.find(x=>x.id==="Clase visible"),ex=[];for(let i=0;i<n;i++)ex.push({...b,id:"mas"+i,titulo:"Registro "+i,texto:"",adjuntos:[],lugar:(4.5+Math.sin(i)*.15).toFixed(5)+", "+(-74.1+Math.cos(i*1.7)*.15).toFixed(5)});const o=S.diario;S.diario=o.concat(ex);UX.idx=null;UX.view="lista";uxLimpiar();UX.q="";let t=performance.now();uxPinta();const a=performance.now()-t;t=performance.now();UX.q="registro 77";uxPinta();const f=performance.now()-t;UX.q="";window.__o=o;return[Math.round(a),Math.round(f)]}''',n)
    check(r[0]<4000 and r[1]<400,f'[{W}] {n} registros: lista {r[0]} ms, filtrar {r[1]} ms')
    await pg.evaluate('()=>{UX.view="mapa";uxPinta()}'); await pg.wait_for_timeout(1200)
    r=await pg.evaluate('()=>{const t=performance.now();uxCapas();const m=performance.now()-t;const k=document.querySelectorAll("#uxMapa .ux-mk").length;S.diario=window.__o;UX.idx=null;uxPinta();return[Math.round(m),k]}'); check(r[1]<500 and r[0]<600,f'[{W}] {n} registros en el mapa: {r[1]} marcadores, {r[0]} ms por movimiento')
  # ---------- bloquear
  await pg.evaluate('()=>{UX.q="x";limpiarUI()}'); check(await pg.evaluate('UX.idx===null&&UX.map===null&&UX.q===""&&UX.G.length===0&&UX.plano===""'),f'[{W}] al bloquear no queda nada en memoria')
correr(9017,c)
