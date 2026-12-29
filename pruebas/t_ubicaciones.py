# La ubicación GPS de fotos y audios se conserva al recargar (normalizador de adjuntos) y la lista «📍 Ubicaciones»
# reúne lugares, notas, salud, gastos y fotos con enlaces a la app de mapas; exporta KML. Solo datos sintéticos.
from base import *

async def c(pg,W):
  # ---------- el normalizador conserva adjunto.geo (y descarta valores malos)
  r=await pg.evaluate('''()=>{const st=JSON.parse(JSON.stringify(S));const m=st.mov[0];m.adjuntos=[{tipo:"archivo",original:"foto.jpg",mime:"image/jpeg",tam:1,sha:"a".repeat(64),geo:{lat:4.6123456789,lon:-74.0712345}},
       {tipo:"archivo",original:"mala.jpg",mime:"image/jpeg",tam:1,sha:"b".repeat(64),geo:{lat:200,lon:5}},{tipo:"archivo",original:"x.jpg",mime:"image/jpeg",tam:1,sha:"c".repeat(64),geo:"<script>"}];
     const out=migrar(st)||st;const A=out.mov.find(x=>x.id===m.id).adjuntos;return A.map(a=>a.geo||null)}''')
  check(r[0]=={'lat':4.612346,'lon':-74.071235} and r[1] is None and r[2] is None,f'[{W}] el GPS de la foto se conserva validado al recargar {r}')
  # ---------- datos con ubicación
  await pg.evaluate('''()=>{const ah="2026-12-20T10:00:00Z";S.fichas.push({id:"uz1",tipo:"lugar",nombre:"Laboratorio sintético",alias:[],nota:"",creado:ah,editado:"",datos:{geo:{lat:4.638,lon:-74.084,r:30}}});
     S.diario.push({id:"uz2",tipo:"nota",titulo:"Audio de prueba",texto:"📍 [Ubicación](https://www.openstreetmap.org/?mlat=4.7&mlon=-74.05)",fecha:"2026-12-20",hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[{tipo:"archivo",original:"paseo.jpg",mime:"image/jpeg",tam:1,sha:"d".repeat(64),geo:{lat:4.71,lon:-74.06}}],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]})}''')
  P=await pg.evaluate('()=>puntosUbi().map(p=>p.t+":"+p.tit)')
  check(any(x=='lug:Laboratorio sintético' for x in P) and any(x=='nota:Audio de prueba' for x in P) and any(x=='foto:paseo.jpg' for x in P),f'[{W}] reúne lugares, notas y fotos {P[:6]}')
  # ---------- la lista
  await pg.evaluate('()=>irModulo("dia")'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('()=>!!$("#tabsD .ubiB")'),f'[{W}] la Agenda tiene «📍 Ubicaciones»')
  # (geo2) la lista pasó del diálogo a la vista «Ubicaciones» de la Agenda: se comprueba lo mismo en el sitio nuevo
  await pg.evaluate('()=>$("#tabsD .ubiB").click()'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>$("#ux").innerText')
  check('Laboratorio sintético' in await pg.evaluate('()=>{UX.kind="lug";uxBarra();uxPinta();return $("#uxC").innerText}'),f'[{W}] los lugares guardados están en su directorio')
  await pg.evaluate('()=>$("#uxC [data-uxl=\'f:uz1\']").click()'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>($("#dlg").open?$("#dlgB"):$("#uxDet")).textContent')
  check('Google Maps' in t and 'Waze' in t and 'OpenStreetMap' in t and '4.638000, -74.084000' in t,f'[{W}] la ficha trae los enlaces y las coordenadas')
  await pg.evaluate('()=>{if($("#dlg").open)cerrar();UX.kind="act";UX.view="album";uxBarra();uxPinta()}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#uxC").innerHTML')
  check('paseo.jpg' in t and 'Laboratorio sintético' not in t,f'[{W}] el álbum deja solo las fotos')
  await pg.evaluate('()=>{UX.kind="lug";UX.view="lista";UX.q="laborat";uxBarra();uxPinta()}'); await pg.wait_for_timeout(200)
  t=await pg.evaluate('()=>$("#uxC").innerText'); check('Laboratorio sintético' in t and 'paseo' not in t,f'[{W}] el buscador filtra')
  # abrir un punto
  await pg.evaluate('()=>$("#uxC [data-uxl]").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector(($("#dlg").open?"#dlgB":"#uxDet")+" [data-uxa=ficha]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('()=>$("#dlg").open&&!!$("#fiN")&&$("#fiN").value==="Laboratorio sintético"'),f'[{W}] «Ficha del lugar» abre el lugar')
  await pg.evaluate('()=>cerrar()')
  # ---------- KML
  k=await pg.evaluate('''()=>{UX.q="";UX.kind="act";let txt="";const d=window.descargar,cf=window.confirm;window.confirm=()=>true;window.descargar=(b,n)=>{window.__n=n;b.text().then(t=>window.__k=t)};
     exportarKML(puntosUbi());window.descargar=d;window.confirm=cf;return new Promise(ok=>setTimeout(()=>ok([window.__n,window.__k]),200))}''')
  check(k[0].endswith('.kml') and '<kml' in k[1] and '-74.084000,4.638000,0' in k[1] and 'Laboratorio sintético' in k[1],f'[{W}] exporta KML con lon,lat')
  check('<script' not in k[1],f'[{W}] el KML va escapado')
correr(9002,c)
