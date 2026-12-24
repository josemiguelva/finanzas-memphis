from base import *
# 🍷 Bodega: modelo, existencias, apertura, volumen, historial, avisos, Finanzas, pantallas, OCR y Open Food Facts (simulado).
# Solo datos sintéticos; ninguna solicitud externa real (fetch se reemplaza en la página).
async def c(pg,W):
  await pg.evaluate('()=>{window.__dl=[];window.confirm=m=>{window.__dl.push(String(m));return true};window.prompt=()=>null}')
  # ---------- 1) modelo y existencias
  r=await pg.evaluate('''()=>{S.bodega=[];S.bodegaU=[];const p=normBo({id:"pz",nombre:"Malbec Z",cat:"vino",sub:"Tinto",ml:750,abv:"14,5",ean:"0077012345678",pais:"Argentina",esp:{anada:2022,cepas:["Malbec"]},quien:yoHo()});
    const l=normBu({id:"lz",prod:"pz",cant:6,precio:65000,compra:"2026-12-01",tienda:"Tienda Z",ubic:"Vinoteca",quien:yoHo()});S.bodega.push(p);S.bodegaU.push(l);changed();return [p.ean,p.abv,boConteo("pz")]}''')
  check(r[0]=='0077012345678' and r[1]==14.5,f'[{W}] código de barras conserva ceros y graduación con coma')
  check(r[2]['cerr']==6 and r[2]['abie']==0 and r[2]['act']==6,f'[{W}] 6 cerradas al crear el lote')
  r=await pg.evaluate('()=>{const l=S.bodegaU.find(u=>u.id==="lz");const n=boAbrir(l);return [boConteo("pz"),l.cant,n.padre,n.restante,n.estado,S.mov.length]}')
  check(r[0]['cerr']==5 and r[0]['abie']==1 and r[1]==6 and r[2]=='lz' and r[3]==750 and r[4]=='abierto',f'[{W}] abrir una del lote: 5 cerradas + 1 abierta, el lote no cambia')
  # dos aperturas «en equipos distintos»: dos hijas, el lote intacto
  r=await pg.evaluate('()=>{const l=S.bodegaU.find(u=>u.id==="lz");const otra=normBu({prod:"pz",cant:1,padre:"lz",estado:"abierto",restante:750});S.bodegaU.push(otra);return boConteo("pz")}')
  check(r['cerr']==4 and r['abie']==2,f'[{W}] dos aperturas simultáneas se cuentan bien (4 + 2)')
  r=await pg.evaluate('()=>{const u=S.bodegaU.find(x=>x.padre==="lz"&&x.estado==="abierto");boVolumen(u,9999);const a=u.restante;boVolumen(u,450);return [a,u.restante,u.hist.at(-1).a]}')
  check(r[0]==750 and r[1]==450 and r[2]=='vol',f'[{W}] el volumen nunca supera la capacidad; queda en el historial')
  r=await pg.evaluate('()=>{const u=S.bodegaU.filter(x=>x.padre==="lz"&&x.estado==="abierto")[0];const a=boCerrarUnidad(u,"terminado"),b=boCerrarUnidad(u,"terminado");return [a,b,u.estado,u.hist.length>1,boConteo("pz"),S.bodegaU.includes(u)]}')
  check(r[0] and not r[1] and r[2]=='terminado' and r[3] and r[5],f'[{W}] terminar conserva el historial y no se termina dos veces')
  check(r[4]['act']==5 and r[4]['term']==1,f'[{W}] lo terminado sale de las existencias (5) y queda en el historial (1)')
  r=await pg.evaluate('()=>{const l=S.bodegaU.find(u=>u.id==="lz");boCerrarUnidad(l,"regalado");return [boConteo("pz"),l.estado,l.cant]}')
  check(r[0]['cerr']==3 and r[1]=='cerrado' and r[2]==6,f'[{W}] «regalar una» de un lote separa solo una unidad')
  r=await pg.evaluate('()=>{const p=normBo({id:"ps",nombre:"Whisky suelto Z",cat:"destilado",ml:700});S.bodega.push(p);S.bodegaU.push(normBu({prod:"ps",cant:1,estado:"abierto",restante:450}));return boConteo("ps")}')
  check(r['abie']==1 and r['act']==1,f'[{W}] una botella suelta abierta cuenta como abierta {r}')
  # ---------- 2) normalizador: valida y no deja valores imposibles
  r=await pg.evaluate('''()=>{const t=structuredClone(S);t.bodega.push({id:"bx",nombre:"<img src=x onerror=1>".repeat(9),cat:"xx",ml:-5,abv:500,ean:"12ab",val:9,origen:{nombre:"etiqueta",x:"hack"},esp:{anada:1500,ibu:9}});
    t.bodegaU.push({id:"ux",prod:"pz",cant:-3,estado:"abierto",restante:99999},{id:"uy",prod:"pz",cant:4,estado:"abierto"},{id:"uz",prod:"pz",cant:1,padre:"lz",estado:"zzz",items:[1]});const m=migrar(t);
    const b=m.bodega.find(x=>x.id==="bx"),x=m.bodegaU.find(u=>u.id==="ux"),y=m.bodegaU.find(u=>u.id==="uy"),z=m.bodegaU.find(u=>u.id==="uz");
    return [b.nombre.length,b.cat,b.ml,b.abv,b.ean,b.val,JSON.stringify(b.origen),JSON.stringify(b.esp),x.cant,x.restante,y.estado,z.estado]}''')
  check(r[0]==120 and r[1]=='otra' and r[2]==0 and r[3]==100 and r[4]=='' and r[5]==5 and r[6]=='{"nombre":"etiqueta"}' and r[7]=='{}',f'[{W}] el normalizador limita y descarta lo inválido {r[:8]}')
  check(r[8]==1 and r[9]==750 and r[10]=='cerrado' and r[11]=='cerrado',f'[{W}] sin cantidades negativas, volumen ≤ capacidad, un lote no queda «abierto» {r[8:]}')
  # ---------- 3) avisos: claves fijas, sin duplicados; desaparecen al terminar
  r=await pg.evaluate('''()=>{const h=hoyISO(),p=normBo({id:"pa",nombre:"Cerveza Z",cat:"cerveza",ml:330,conserv:{diasAbierto:2,fuente:"usuario"}});S.bodega.push(p);
    const u=normBu({id:"ua",prod:"pa",cant:1,vence:masDias(h,7),venceTipo:"caduca"});S.bodegaU.push(u);changed();
    const k=()=>listaAvisos().filter(a=>String(a.id).startsWith("bo")).map(a=>a.id);const a=k();boFicha("pa");cerrar();boFicha("pa");cerrar();const b=k();boAbrir(u);const rv=u.revisar;const c=k();boCerrarUnidad(u,"terminado");const d=k();
    return [a.length,b.length,new Set(b).size===b.length,rv===masDias(h,2),c.some(x=>x.endsWith("_r")),d.length]}''')
  check(r[0]>=1 and r[0]==r[1] and r[2],f'[{W}] abrir la ficha varias veces no duplica avisos ({r[0]})')
  check(r[3] and r[4],f'[{W}] al abrir con conservación confirmada calcula la revisión y su aviso')
  check(r[5]==0,f'[{W}] al terminar, sus avisos desaparecen')
  r=await pg.evaluate('()=>{const p=normBo({id:"pb",nombre:"Sin dato Z",cat:"vino",ml:750,conserv:{diasAbierto:5}});S.bodega.push(p);const u=normBu({prod:"pb",cant:1});S.bodegaU.push(u);boAbrir(u);return [p.conserv.diasAbierto,u.revisar]}')
  check(r[0]==5 and r[1]=='',f'[{W}] sin fuente confirmada no inventa la fecha de revisión')
  # ---------- 4) Finanzas: nada automático; vincular sin duplicar
  n0=await pg.evaluate('S.mov.length')
  await pg.evaluate('()=>{const u=S.bodegaU.find(x=>x.id==="lz");boAbrir(u);const o=S.bodegaU.find(x=>x.padre==="lz"&&x.estado==="abierto");boVolumen(o,100);boCerrarUnidad(o,"terminado")}')
  check(await pg.evaluate('S.mov.length')==n0,f'[{W}] abrir, medir y terminar no crean gastos')
  await pg.evaluate('()=>{S.mov.push({id:"mz",fecha:"2026-12-01",cuenta:S.cuentas[0]||"Efectivo",desc:"",estab:"Tienda Z",concepto:"vino",categoria:"",tipo:"Gasto débito",valor:390000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});S=migrar(structuredClone(S));changed()}')
  o=await pg.evaluate('boMovOpts("2026-12-01",390000,"")'); check('Tienda Z' in o,f'[{W}] propone el movimiento de la compra para vincular')
  await pg.evaluate('()=>{S.bodegaU.find(x=>x.id==="lz").movId="mz";changed()}')
  o=await pg.evaluate('boMovOpts("2026-12-01",390000,"")'); check('Tienda Z' not in o,f'[{W}] un movimiento ya vinculado no se ofrece otra vez')
  # crear con el formulario de siempre (confirmación) y vincular al guardar
  await pg.evaluate('()=>{const p=normBo({id:"pm",nombre:"Ron Z",cat:"destilado",ml:700});S.bodega.push(p);const l=normBu({id:"lm",prod:"pm",cant:2,precio:80000,compra:hoyISO(),tienda:"Licorera Z"});S.bodegaU.push(l);changed();boCrearMov(l,p)}')
  await pg.wait_for_timeout(700)
  check(await pg.evaluate('$("#dlg").open&&$("#eV").value')=='160000',f'[{W}] «Crear movimiento» abre el formulario de Finanzas con el total del lote')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const l=S.bodegaU.find(x=>x.id==="lm");const m=S.mov.find(x=>x.id===l.movId);return [!!m,m&&m.valor,S.mov.filter(x=>x.valor===160000).length]})()')
  check(r[0] and r[1]==160000 and r[2]==1,f'[{W}] al guardar queda vinculado, una sola vez')
  r=await pg.evaluate('(()=>{window.__dl=[];const l=S.bodegaU.find(x=>x.id==="lm");boCrearMov(l,boProd("pm"));return window.__dl.length})()'); check(r==0,f'[{W}] no deja crear un segundo gasto para la misma compra')
  # ---------- 5) privacidad y compartición
  r=await pg.evaluate('()=>[typeof HO_LIS.bodega,typeof HO_LIS.bodegaU,LISTAS_EXTRA.some(L=>L.k==="bodega"),LISTAS_EXTRA.some(L=>L.k==="bodegaU")]')
  check(r==['function','function',True,True],f'[{W}] bodega se sincroniza y se comparte con la pareja como Casa')
  # ---------- 6) pantallas
  await pg.evaluate('()=>{irModulo("hog");HO.vista="casa";CA.sub="bod";BO.vista="lista";BO.chip="";BO.cat="";BO.f={};render()}'); await pg.wait_for_timeout(500)
  t=await pg.inner_text('#view')
  check('Bodega' in t and 'Cerradas' in t and 'Abiertas' in t and 'Por revisar' in t and 'Añadir bebida' in t and 'Escanear' in t,f'[{W}] vista principal con contadores y botones')
  check(await pg.locator('#boL [data-bop]').count()>=2,f'[{W}] lista de bebidas')
  await pg.fill('#boQ','argentina'); await pg.wait_for_timeout(150)
  vis=await pg.evaluate('[...document.querySelectorAll("#boL [data-bop]")].filter(e=>!e.hidden).map(e=>e.dataset.bop)'); check(vis==['pz'],f'[{W}] el buscador filtra por país {vis}')
  await pg.fill('#boQ',''); await pg.click('[data-bocat="cerveza"]'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('[...document.querySelectorAll("#boL [data-bop]")].every(e=>boProd(e.dataset.bop).cat==="cerveza")'),f'[{W}] chip de categoría')
  await pg.click('[data-bocat=""]'); await pg.wait_for_timeout(200)
  await pg.locator('#boL [data-bop="pz"]').click(); await pg.wait_for_timeout(400)
  t=await pg.inner_text('#dlg'); check('Existencias' in t and 'Abrir una' in t and '750 ml' in t,f'[{W}] ficha con existencias y «Abrir una»')
  await pg.locator('[data-boab]').first.click(); await pg.wait_for_timeout(300)
  check(await pg.locator('#dlg [data-bov]').count()>=1,f'[{W}] la botella abierta muestra el control de volumen')
  await pg.locator('#dlg [data-bor][data-k="0.5"]').first.click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.bodegaU.some(u=>u.prod==="pz"&&u.estado==="abierto"&&u.restante===375)'),f'[{W}] «Mitad» deja 375 de 750 ml')
  await pg.locator('#dlg [data-bomlx]').first.fill('900'); await pg.locator('#dlg [data-bomlx]').first.dispatch_event('change'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.bodegaU.some(u=>u.prod==="pz"&&u.estado==="abierto"&&u.restante===375)'),f'[{W}] ml exactos fuera de rango no se aceptan')
  await pg.evaluate('cerrar()')
  # editor: campos según la categoría, secciones plegadas con resumen
  await pg.evaluate('()=>boEditar(null)'); await pg.wait_for_timeout(400)
  check(await pg.locator('#boEsp #boeAn').count()==1 and await pg.locator('#boeIb').count()==0,f'[{W}] vino muestra añada y no IBU')
  await pg.select_option('#boC','cerveza'); await pg.wait_for_timeout(100)
  check(await pg.locator('#boeIb').count()==1 and await pg.locator('#boeAn').count()==0 and await pg.locator('#boMadB').is_hidden(),f'[{W}] cerveza muestra IBU y oculta añada y maduración')
  check(await pg.locator('#dlgB details.bo-sec').count()==5 and await pg.locator('#dlgB details.bo-sec[open]').count()==0,f'[{W}] 5 secciones plegadas')
  await pg.click('#boExp'); check(await pg.locator('#dlgB details.bo-sec[open]').count()==5,f'[{W}] «Expandir todo»')
  await pg.fill('#boN','IPA Z'); await pg.fill('#boMl','330'); await pg.fill('#boCant','6'); await pg.fill('#boTi','Tienda cerveza Z'); await pg.fill('#boPr','9000'); await pg.fill('#boeIb','45'); await pg.dispatch_event('#boPr','change')
  check('54.000' in await pg.inner_text('#boTot') or '54,000' in await pg.inner_text('#boTot'),f'[{W}] muestra el total del lote')
  check('Tienda cerveza Z' in await pg.inner_text('[data-bores="bo-co"]'),f'[{W}] el resumen de la sección muestra lo importante')
  await pg.fill('#boDias','3'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open') and await pg.evaluate('!S.bodega.some(p=>p.nombre==="IPA Z")'),f'[{W}] pide confirmar quién indica los días de conservación')
  await pg.select_option('#boFu','usuario'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('(()=>{const p=S.bodega.find(x=>x.nombre==="IPA Z");const U=boUnis(p.id);return [p.esp.ibu,U.length,U[0].cant,U[0].precio,U[0].hist[0].a,p.conserv.fuente]})()')
  check(r==[45,1,6,9000,'alta','usuario'],f'[{W}] guarda ficha y lote con su alta en el historial {r}')
  # ---------- 7) lectura de etiquetas (texto sintético) y Open Food Facts simulado
  s=await pg.evaluate('''boSugerir("BODEGA LOS ANDES S.A.\\nMALBEC RESERVA\\nCosecha 2021\\n13,5% vol\\n750 ml\\nProducto de Argentina\\nLote L2104B\\nConsumir antes de 12/05/2031").map(x=>x.k+"="+x.v)''')
  for want in ['cat=vino','abv=13,5','ml=750','anada=2021','pais=Argentina','lote=L2104B','vence=2031-05-12']:
    check(want in s,f'[{W}] OCR propone {want}')
  check(any(x.startswith('fabricante=BODEGA LOS ANDES') for x in s) and any(x.startswith('nombre=MALBEC RESERVA') for x in s),f'[{W}] OCR propone nombre y fabricante')
  await pg.evaluate('()=>{boEditar(null,{sug:boSugerir("CERVECERIA Z\\nIPA DORADA\\n6,2% vol 330 ml"),fuente:"etiqueta"})}'); await pg.wait_for_timeout(300)
  check(await pg.locator('#boSug').count()==1 and await pg.input_value('#boN')=='',f'[{W}] las sugerencias no se aplican sin confirmar')
  await pg.locator('[data-bosg]').first.uncheck(); await pg.click('#boSgOk'); await pg.wait_for_timeout(200)
  check(await pg.input_value('#boAbv')=='6,2' and await pg.input_value('#boMl')=='330' and 'leído de la etiqueta' in await pg.inner_text('#dlgB'),f'[{W}] al confirmar se aplican y se marca la procedencia')
  await pg.evaluate('''()=>{window.__f=[];window.fetch=async(u,o)=>{window.__f.push(String(u));return {json:async()=>({status:1,product:{product_name:"Cerveza OFF Z",brands:"Marca Z",quantity:"330 ml",countries:"Colombia",categories_tags:["en:beers"],nutriments:{alcohol_100g:4.5}}})}}}''')
  await pg.click('#boExp'); await pg.fill('#boEan','7701234567890'); check(await pg.locator('#boOFF').is_visible(),f'[{W}] con un código aparece «Buscar en Open Food Facts»'); await pg.evaluate('boOFF("7701234567890")'); await pg.wait_for_timeout(300)
  u=await pg.evaluate('window.__f'); check(len(u)==1 and u[0].startswith('https://world.openfoodfacts.org/api/v2/product/7701234567890.json') and 'Cerveza' not in u[0],f'[{W}] Open Food Facts recibe solo el código')
  check(await pg.locator('#boSug').count()==1 and 'Cerveza OFF Z' in await pg.inner_text('#boSug') and 'ODbL' in await pg.inner_text('#boSug'),f'[{W}] sugerencias de internet con su fuente')
  await pg.evaluate('()=>{window.fetch=async()=>{throw new Error("offline")}}'); await pg.evaluate('boOFF("7701234567890")'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('$("#dlg").open'),f'[{W}] sin conexión no rompe el formulario'); await pg.evaluate('cerrar()')
  # ---------- 8) estadísticas, CSV, deseos, terminadas, oscuro
  await pg.evaluate('()=>boStats()'); await pg.wait_for_timeout(200); t=await pg.inner_text('#dlg')
  check('Costo histórico' in t and 'Por categoría' in t,f'[{W}] estadísticas con costo de existencias'); await pg.evaluate('cerrar()')
  async with pg.expect_download() as d: await pg.evaluate('boCSV()')
  csv=open(await (await d.value).path(),encoding='utf-8-sig').read(); check('Malbec Z' in csv and 'Vinoteca' in csv and '0077012345678' in csv,f'[{W}] CSV con existencias y códigos con ceros')
  await pg.evaluate('()=>{BO.vista="hist";render()}'); await pg.wait_for_timeout(200); check('Terminadas' in await pg.inner_text('#view') and await pg.locator('#boL [data-bop="pz"]').count()==1,f'[{W}] historial de terminadas')
  await pg.evaluate('()=>{document.documentElement.dataset.tema="oscuro";BO.vista="lista";render()}'); await pg.wait_for_timeout(200); check(await pg.locator('.bo-kpis').count()==1,f'[{W}] tema oscuro'); await pg.evaluate('()=>{document.documentElement.dataset.tema=""}')
  # ---------- 9) guardado y recarga
  r=await pg.evaluate('(()=>{const a=migrar(structuredClone(S));return [a.bodega.length===S.bodega.length,a.bodegaU.length===S.bodegaU.length,a.bodegaU.filter(u=>u.padre==="lz").length>=3&&a.bodegaU.filter(u=>u.padre==="lz").every(u=>u.hist.length>=1),a.compatVer]})()')
  check(r==[True,True,True,3],f'[{W}] todo sobrevive a recargar y queda marcado con la compatibilidad actual (3) {r}')
correr(8960,c,(412,1280))
