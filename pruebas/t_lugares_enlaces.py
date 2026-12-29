# Ubicaciones en cualquier formato guardadas como lat/lon (lugar), la ubicación del audio rápido visible en la nota,
# lugares sin coordenadas reparables, aviso antes de borrar una compra con garantías y revisión de enlaces rotos.
# Solo datos sintéticos.
from base import *

async def c(pg,W):
  # ---------- formatos
  for t,lat,lon in [("https://www.openstreetmap.org/?mlat=4.63751&mlon=-74.08321#map=18/4.63751/-74.08321",4.63751,-74.08321),
                    ("https://www.openstreetmap.org/#map=17/4.6375/-74.0832",4.6375,-74.0832),("4,63751; -74,08321",4.63751,-74.08321),
                    ("4.63751;-74.08321",4.63751,-74.08321),("https://www.google.com/maps/place/X/@4.63751,-74.08321,17z",4.63751,-74.08321),
                    ("https://waze.com/ul?ll=4.63751,-74.08321",4.63751,-74.08321),("geo:4.63751,-74.08321",4.63751,-74.08321)]:
    r=await pg.evaluate('(t)=>leerUbicacion(t)',t)
    check(r and abs(r.get('lat',0)-lat)<1e-6 and abs(r.get('lon',0)-lon)<1e-6,f'[{W}] lee «{t[:45]}» → {r}')
  check(await pg.evaluate('()=>{const p=leerUbicacion("JWQ9+X5 Bogotá");return !!p&&Math.abs(p.lat-4.64)<0.01}'),f'[{W}] lee un Plus Code corto')
  # ---------- nota del audio rápido: la ubicación del texto se ve y se guarda como lugar
  await pg.evaluate('''()=>{S.diario.push({id:"gz1",tipo:"nota",titulo:"",texto:"> 🎙️ _Sin transcribir_\\n\\n📍 [Ubicación](https://www.openstreetmap.org/?mlat=4.63751&mlon=-74.08321#map=18/4.63751/-74.08321)",fecha:"2026-12-22",hora:"09:10",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2026-12-22T09:10:00Z",editado:"",fijado:false,versiones:[]});
     S.fichas.push({id:"gzL",tipo:"lugar",nombre:"72 HUV",alias:[],nota:"",creado:"2026-12-22T09:00:00Z",editado:"",datos:{}})}''')
  g=await pg.evaluate('()=>geoDe(S.diario.find(e=>e.id==="gz1"))')
  check(g and abs(g['lat']-4.63751)<1e-6,f'[{W}] geoDe lee la ubicación escrita en la nota {g}')
  check(await pg.evaluate('()=>accionesGeo({lat:4.6,lon:-74}).some(x=>Array.isArray(x)&&/Copiar coordenadas/.test(x[1]))'),f'[{W}] el menú de mapas permite copiar las coordenadas')
  await pg.evaluate('()=>{irModulo("dia");editarD("gz1")}'); await pg.wait_for_timeout(700)
  t=await pg.evaluate('()=>($("#deGeo")||{}).innerText||""')
  check('Ubicación grabada' in t and '4.637510' in t and 'Google Maps' in t and 'Waze' in t and 'Guardar como lugar' in t,f'[{W}] la nota muestra la ubicación grabada con enlaces {t!r}')
  # escribir un lugar guardado sin coordenadas → ofrece guardarle las de la grabación
  await pg.evaluate('()=>{const i=$("#deL");i.value="72 HUV";i.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(200)
  t=await pg.evaluate('()=>$("#deGeo").innerText')
  check('aún no tiene ubicación' in t,f'[{W}] avisa que «72 HUV» no tiene ubicación {t!r}')
  await pg.evaluate('()=>$("#deGeo [data-dg=fijar]").click()'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>S.fichas.find(f=>f.id==="gzL").datos.geo')
  check(r and abs(r['lat']-4.63751)<1e-6 and abs(r['lon']+74.08321)<1e-6,f'[{W}] «Guardar estas coordenadas» las deja en el lugar {r}')
  t=await pg.evaluate('()=>$("#deGeo").innerText'); check('72 HUV' in t and 'Google Maps' in t,f'[{W}] ahora se ve dónde queda el lugar {t!r}')
  await pg.evaluate('()=>cerrar()')
  # ---------- editor del lugar: pegar en cualquier formato
  await pg.evaluate('()=>{S.fichas.push({id:"gzM",tipo:"lugar",nombre:"Sitio sin mapa",alias:[],nota:"",creado:"2026-12-22T09:00:00Z",editado:"",datos:{}});editarLugar(S.fichas.find(f=>f.id==="gzM"))}'); await pg.wait_for_timeout(400)
  check('Sin ubicación' in await pg.evaluate('()=>$("#pGeoL").innerText'),f'[{W}] el lugar sin coordenadas lo dice y explica qué hacer')
  await pg.evaluate('()=>{$("#pGeoQ").value="4,61234; -74,07654";$("#pGeoQB").click()}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({t:$("#pGeoT").textContent,l:$("#pGeoL").innerText})')
  check('4.61234' in r['t'] and 'Google Maps' in r['l'] and 'Waze' in r['l'],f'[{W}] pegar coordenadas con coma las toma y ofrece abrirlas {r}')
  await pg.evaluate('()=>{$("#pGeoQ").value="https://www.openstreetmap.org/?mlat=4.70001&mlon=-74.05002";$("#pGeoQB").click()}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>/^Guardar$/.test(b.textContent.trim())).click()'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>S.fichas.find(f=>f.id==="gzM").datos.geo')
  check(r and abs(r['lat']-4.70001)<1e-6 and abs(r['lon']+74.05002)<1e-6,f'[{W}] el enlace de OpenStreetMap queda guardado como lat/lon {r}')
  # ---------- aviso antes de borrar una compra con garantía
  await pg.evaluate('''()=>{const M=(id,f)=>({id,fecha:f,valor:120000,cuenta:S.cuentas[0],tipo:"Gasto débito",estab:"Tienda Z",categoria:"Hogar",concepto:"Ventilador",desc:"",nota:"",revisar:"",adjuntos:[]});
     S.mov.push(M("bm1","2026-12-20"),M("bm2","2026-12-21"));S.venc=S.venc||[];S.venc.push({id:"bv1",tipo:"Garantía",titulo:"Ventilador",comercio:"Tienda Z",valor:120000,inicio:"2026-12-20",meses:12,vence:"2027-12-20",avisar:30,movId:"bm1",nota:"",estado:"activo",adjuntos:[],editado:"2026-12-20T10:00:00Z"})}''')
  await pg.evaluate('()=>{window.__c=window.confirm;window.confirm=()=>true;borrarConPapelera("mov","bm1");window.confirm=window.__c}')
  r=await pg.evaluate('()=>({borrado:!S.mov.some(m=>m.id==="bm1"),pasa:S.venc.find(v=>v.id==="bv1").movId})')
  check(r['borrado'] and r['pasa']=='bm2',f'[{W}] al borrar, ofrece pasar la garantía al movimiento gemelo {r}')
  await pg.evaluate('()=>{window.__c=window.confirm;window.confirm=()=>false;borrarConPapelera("mov","bm2");window.confirm=window.__c}')
  check(await pg.evaluate('()=>S.mov.some(m=>m.id==="bm2")'),f'[{W}] si no confirmas, no se borra la compra con garantía')
  # ---------- enlaces rotos
  await pg.evaluate('''()=>{S.venc.push({id:"bv2",tipo:"Garantía",titulo:"Huérfana",comercio:"X",valor:1,inicio:"2026-12-01",meses:1,vence:"2027-01-01",avisar:30,movId:"noExiste1",nota:"",estado:"activo",adjuntos:[],editado:""});
     S.vinculos=S.vinculos||[];S.vinculos.push({id:"vr1",a:"d:gz1",b:"m:noExiste2",creado:"2026-12-22T10:00:00Z"});
     S.diario.find(e=>e.id==="gz1").adjuntos.push({tipo:"archivo",nombre:"perdido.pdf",original:"perdido.pdf",mime:"application/pdf",tam:1})}''')
  E=await pg.evaluate('()=>{const E=enlacesRotos();return {g:E.G.map(v=>v.id),v:E.V.map(v=>v.id),a:E.A.length}}')
  check('bv2' in E['g'] and 'vr1' in E['v'] and E['a']>=1,f'[{W}] detecta garantía sin compra, vínculo roto y adjunto sin archivo {E}')
  await pg.evaluate('()=>dlgEnlacesRotos()'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#dlgB").innerText'); check('Garantías sin su compra' in t and 'Vínculos a cosas borradas' in t and 'Adjuntos sin archivo' in t,f'[{W}] la revisión lista los tres tipos')
  i=await pg.evaluate('()=>enlacesRotos().V.findIndex(v=>v.id==="vr1")')
  await pg.evaluate('(i)=>document.querySelector(`#dlgB [data-erv="${i}"]`).click()',i); await pg.wait_for_timeout(300)
  check(not await pg.evaluate('()=>S.vinculos.some(v=>v.id==="vr1")'),f'[{W}] «Quitar» elimina el vínculo roto')
  await pg.evaluate('()=>document.querySelector("#dlgB [data-erg=bv2]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('()=>$("#dlg").open&&!!$("#vMo")'),f'[{W}] «Abrir» lleva a la garantía para asociarla')
  await pg.evaluate('()=>cerrar()')
  # en Ajustes › Estado aparece la línea
  await pg.evaluate('()=>irModulo("aj")'); await pg.wait_for_timeout(300)
  h=await pg.evaluate('async()=>{try{return await lineasExtra()}catch(e){return [String(e)]}}')
  check(any('enlace(s) roto(s)' in x for x in h),f'[{W}] Estado muestra los enlaces rotos')
  # ---------- el Informe de actividades ya no está
  check(await pg.evaluate('()=>!document.getElementById("infBtn")&&typeof abrirInforme==="undefined"'),f'[{W}] el Informe de actividades fue retirado')
correr(8999,c)
