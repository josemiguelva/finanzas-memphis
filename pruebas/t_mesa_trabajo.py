from base import *
# Biblioteca unificada + Mesa de trabajo (mesa.js): navegación común, dos modos sobre el mismo estado, «Nuevo» con los
# nueve tipos, lector para referencias en Notas, filtros, vista clásica e integridad (navegar no cambia los datos).
# Datos sintéticos (prefijo zm).
B='''(id,tipo,titulo,o)=>Object.assign({id,tipo,titulo,texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[],coleccion:"",estado:"",vence:"",fijado:false,adjuntos:[],creado:"2026-12-20T10:00:00.000Z",editado:"2026-12-20T10:00:00.000Z"},o||{})'''
FOTO='()=>JSON.stringify({b:S.biblio,d:S.diario,c:S.colecciones||[],v:S.vinculos||[]})'
async def c(pg,W):
  movil=W<900
  await pg.evaluate('()=>{const B='+B+''';S.biblio=(S.biblio||[]).filter(x=>!/^zm/.test(x.id));
    S.biblio.push(B("zm1","referencia","Zm artículo de integrones",{doi:"10.1000/zm1",autores:["Ana Pérez"],anio:"2025",revista:"Revista Zm",coleccion:"Zminvestigación",etiquetas:["zmgenómica"],estado:"por leer",texto:"Resumen zm"}),
      B("zm2","nota","Zm idea de clase",{coleccion:"Zminvestigación/Proyecto",texto:"borrador zm"}),B("zm3","enlace","Zm video",{url:"https://www.youtube.com/watch?v=zm",etiquetas:["zmgenómica"]}),
      B("zm4","nota","Zm secreto",{priv:{iv:"AAAAAAAAAAAAAAAA",ct:"AAAA"},etiquetas:["zmoculta"]}));changed();irModulo("bib");bmModo("bib");bmIr("todo")}''')
  await pg.wait_for_timeout(700)
  foto0=await pg.evaluate(FOTO)
  check(await pg.evaluate('document.body.classList.contains("bm")&&!!$("#bmNav")&&!!$("#bmHead")&&getComputedStyle($("#tabsB")).display==="none"'),f'[{W}] Biblioteca unificada: una sola navegación (las pestañas originales quedan detrás)')
  t=await pg.evaluate('$("#bmNav").textContent')
  check(all(x in t for x in ["Todo","Notas","Referencias","Por leer","Libretas","Bóveda","Tareas","Etiquetas","Fijadas","Papelera","Importar chat de WhatsApp","Zminvestigación","Proyecto","zmgenómica"]),f'[{W}] el lateral reúne secciones, libretas con sublibretas, etiquetas y «Más»')
  check('zmoculta' not in t,f'[{W}] las etiquetas de notas privadas no aparecen en el lateral')
  # ids únicos y número de elementos de Todo = el de la vista original
  check(await pg.evaluate('(()=>{const a=[...document.querySelectorAll("[id]")].map(e=>e.id);return a.length===new Set(a).size})()'),f'[{W}] sin ids duplicados')
  n=await pg.evaluate('+(($("#bmNav [data-bm=todo] i")||{}).textContent||0)'); check(n==await pg.evaluate('S.biblio.length'),f'[{W}] el contador de Todo coincide ({n})')
  # Referencias y Por leer usan los filtros de siempre
  await pg.evaluate('()=>bmIr("ref")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('TB.vista==="todo"&&TB.tipo==="referencia"&&/Zm artículo/.test($("#view").textContent)&&!/Zm video/.test($("#view").textContent)&&$("#bmH").textContent==="Referencias"'),f'[{W}] «Referencias» = Todo filtrado por tipo referencia')
  await pg.evaluate('()=>bmIr("leer")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('TB.vista==="leer"&&TB.estado==="por leer"&&TB.tipo===""&&/Zm artículo/.test($("#view").textContent)'),f'[{W}] «Por leer» aplica el estado y no arrastra el filtro anterior')
  # filtros activos y «Limpiar filtros»
  await pg.evaluate('()=>{bmIr("todo");TB.etq="zmgenómica";render()}'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!!$("#bmLimpia")'),f'[{W}] se muestran los filtros activos con «Limpiar filtros»')
  await pg.evaluate('()=>$("#bmLimpia").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('TB.etq===""&&!$("#bmLimpia")'),f'[{W}] «Limpiar filtros» los quita')
  # cambiar de modo NO redibuja: búsqueda escrita, selección y nodos se conservan
  await pg.evaluate('()=>{BV.selOn=true;BV.sel.add("zm1");render();$("#bB").value="texto a medias";window.__nodo=$("#bB")}')
  await pg.evaluate('()=>bmModo("mesa")'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('$("#bB")===window.__nodo&&$("#bB").value==="texto a medias"&&BV.sel.has("zm1")&&document.body.classList.contains("bmMesa")'),f'[{W}] Biblioteca → Mesa sin perder búsqueda, selección ni la página')
  if not movil:
    await pg.evaluate('()=>{BV.selOn=false;BV.sel.clear();BV.pc="lista";render()}'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('!!$("#bvL")&&/Selecciona un elemento/.test($("#bvL").textContent)'),f'[{W}] Mesa: el lector queda a la vista aunque no haya nada elegido')
    await pg.evaluate('()=>document.querySelector("[data-bvo=zm1]").click()'); await pg.wait_for_timeout(400)
    check(await pg.evaluate('/Zm artículo/.test($("#bvL").textContent)&&BV.lect==="zm1"'),f'[{W}] Mesa: elegir abre el lector nativo al lado')
    await pg.evaluate('()=>bmModo("bib")'); await pg.wait_for_timeout(200)
    check(await pg.evaluate('BV.lect==="zm1"&&/Zm artículo/.test($("#bvL").textContent)'),f'[{W}] Mesa → Biblioteca conserva el elemento abierto')
    await pg.evaluate('()=>{BV.lect="";render()}'); await pg.wait_for_timeout(200)
    check(await pg.evaluate('!$("#bvL")'),f'[{W}] Biblioteca: sin elemento elegido, la lista ocupa todo el ancho')
  else:
    await pg.evaluate('()=>{BV.selOn=false;BV.sel.clear();render()}')
  # Notas: nota con su editor; referencia/enlace con su lector bibliográfico (no se convierte en nota)
  await pg.evaluate('()=>bmIr("lib","Zminvestigación")'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('$("#nuLs").textContent')
  check('Zm artículo' in t and 'Zm idea de clase' in t,f'[{W}] la libreta muestra todo lo suyo y lo de sus sublibretas')
  await pg.evaluate('()=>document.querySelector("#nuLs [data-nu=zm1]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!!document.querySelector("#nuE .bmLect")&&/doi:10.1000\\/zm1/.test($("#nuE").textContent)&&NU.id===null'),f'[{W}] una referencia se abre en su ficha bibliográfica, no como nota')
  await pg.evaluate('()=>document.querySelector("#nuLs [data-nu=zm2]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('NU.id==="zm2"&&$("#nuT").value==="Zm idea de clase"'),f'[{W}] una nota se abre en el editor de notas')
  await pg.evaluate('()=>{const x=$("#nuX");x.focus();x.value="borrador zm editado";x.setSelectionRange(5,5);x.dispatchEvent(new Event("input",{bubbles:true}));window.__ed=x}')
  await pg.evaluate('()=>bmModo(BM.modo==="mesa"?"bib":"mesa")'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('$("#nuX")===window.__ed&&$("#nuX").value==="borrador zm editado"'),f'[{W}] cambiar de modo con una nota abierta no redibuja el editor')
  await pg.evaluate('()=>bmIr("todo")'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('S.biblio.find(x=>x.id==="zm2").texto==="borrador zm editado"&&S.biblio.filter(x=>x.id==="zm2").length===1'),f'[{W}] al cambiar de sección se guarda lo escrito, sin duplicar la nota')
  foto0=await pg.evaluate(FOTO)  # nueva referencia tras la edición esperada
  # Nuevo: nueve tipos; cada uno abre el editor original con ese tipo; cancelar no guarda nada
  await pg.evaluate('()=>$("#bmNuevo").click()'); await pg.wait_for_timeout(300)
  ks=await pg.evaluate('[...document.querySelectorAll("[data-bmn]")].map(b=>b.dataset.bmn)')
  check(all(k in ks for k in ["nota","idea","cita","enlace","referencia","pdf","libro","clase","documento","_cap"]),f'[{W}] «Nuevo» ofrece los nueve tipos y Captura {ks}')
  await pg.evaluate('()=>cerrar()')
  okT=[]
  for k in ["idea","cita","enlace","referencia","pdf","libro","clase","documento"]:
    await pg.evaluate('()=>$("#bmNuevo").click()'); await pg.wait_for_timeout(200)
    await pg.evaluate('(k)=>document.querySelector(`[data-bmn="${k}"]`).click()',k); await pg.wait_for_timeout(300)
    okT.append(await pg.evaluate('$("#dlg").open')); await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(150)
  check(all(okT),f'[{W}] cada tipo abre el editor original {okT}')
  check(await pg.evaluate(FOTO)==foto0,f'[{W}] abrir y cancelar «Nuevo» no cambia los datos')
  # Captura: despliega la captura nativa (#bq0)
  await pg.evaluate('()=>bmCaptura()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.body.classList.contains("bmCapAb")&&getComputedStyle(document.querySelector("#view>.cap")).display!=="none"&&document.activeElement===$("#bq0")'),f'[{W}] «Captura» abre la captura rápida original')
  # recorrer todas las secciones y modos no cambia ningún dato
  for s in ["todo","notas","ref","leer","colecciones","boveda","tareas","etiquetas","fijadas","recientes","sinlib","plantillas"]:
    for m in ["bib","mesa"]:
      await pg.evaluate('([s,m])=>{bmModo(m);bmIr(s)}',[s,m]); await pg.wait_for_timeout(120)
  check(await pg.evaluate(FOTO)==foto0,f'[{W}] navegar por todas las secciones en ambos modos no altera biblio/diario/libretas/vínculos')
  if movil:
    await pg.evaluate('()=>$("#bmMenu").click()'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('document.body.classList.contains("bmNavAb")&&getComputedStyle($("#bmNav")).visibility==="visible"'),f'[{W}] celular: la navegación es un cajón')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
    check(await pg.evaluate('!document.body.classList.contains("bmNavAb")'),f'[{W}] Escape cierra el cajón')
  # vista clásica (reversible): vuelven las pestañas originales
  await pg.evaluate('()=>bmIr("_clasica")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!document.body.classList.contains("bm")&&!$("#bmNav")&&getComputedStyle($("#tabsB")).display!=="none"&&!!$("#bmVolver")'),f'[{W}] «Vista clásica» devuelve la presentación anterior')
  await pg.evaluate('()=>$("#bmVolver").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('document.body.classList.contains("bm")&&!!$("#bmNav")'),f'[{W}] y se puede volver a la unificada')
  # otros módulos no se ven afectados
  await pg.evaluate('()=>irModulo("fin")'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.body.classList.contains("bm")&&!$("#bmNav")'),f'[{W}] fuera de la Biblioteca no queda rastro del lateral')
  await pg.evaluate('()=>{S.biblio=S.biblio.filter(x=>!/^zm/.test(x.id));try{localStorage.removeItem("memphisBibModo")}catch(e){}changed();irModulo("ini")}')
correr(8963,c,(1280,412))
