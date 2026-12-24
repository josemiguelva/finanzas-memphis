from base import *
# Editor universal · fase 0: límites sin recortar, vínculos deterministas, notas privadas ocultas,
# vínculos de tipos futuros conservados y nombres claros de Copiar / Mover / Vincular. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{window.__av=[];const a=window.aviso;window.aviso=t=>{window.__av.push(String(t));return a(t)};window.__dl=[];window.confirm=m=>{window.__dl.push(String(m));return true}}')
  # una nota del Diario abierta en Notas
  await pg.evaluate('''()=>{S.diario=S.diario||[];S.diario.push({...entradaDiario({titulo:"Diario Z",texto:"texto corto",fecha:hoyISO(),hora:"10:00"}),id:"dz1"});changed();
    irModulo("bib");TB.vista="notas";render();abrirNU("dz1")}'''); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#nuX")'),f'[{W}] la nota del Diario abre en el editor de Notas')
  # título de 350 caracteres: no se guarda, avisa y no recorta
  await pg.evaluate('()=>{$("#nuT").value="T".repeat(350);window.__av=[]}')
  r=await pg.evaluate('guardarNU()')
  t=await pg.evaluate('S.diario.find(x=>x.id==="dz1").titulo')
  check(r is False and t=="Diario Z",f'[{W}] un título de 350 caracteres no se guarda ni se recorta (queda «{t[:12]}»)')
  check(any('300' in m for m in await pg.evaluate('window.__av')) and 'límite' in (await pg.evaluate('($("#nuSt")||{}).textContent||""')),f'[{W}] avisa el límite del Diario (300) y lo marca en el estado')
  # texto de 250 000 caracteres
  await pg.evaluate('()=>{$("#nuT").value="Diario Z";$("#nuX").value="x".repeat(250000)}')
  r=await pg.evaluate('guardarNU()'); tx=await pg.evaluate('S.diario.find(x=>x.id==="dz1").texto')
  check(r is False and tx=="texto corto",f'[{W}] un texto de 250 000 caracteres no se guarda ni se recorta')
  # al salir de la nota se recuerda que lo último no se guardó
  await pg.evaluate('()=>{window.__av=[];vaciarNU()}')
  check(any('no se guardó' in m for m in await pg.evaluate('window.__av')),f'[{W}] al salir avisa que lo último no se guardó')
  # dentro del límite sí guarda
  await pg.evaluate('()=>{abrirNU("dz1")}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#nuT").value="Diario Z2";$("#nuX").value="y".repeat(1000)}'); await pg.evaluate('guardarNU()')
  d=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.id==="dz1");return[e.titulo,e.texto.length]})()')
  check(d==["Diario Z2",1000],f'[{W}] dentro del límite guarda normal {d}')
  # una nota de la Biblioteca acepta más (400 en el título)
  await pg.evaluate('()=>{vaciarNU();S.biblio=S.biblio||[];S.biblio.push({...S.biblio[0]||{},id:"bz1",tipo:"nota",titulo:"Bib Z",texto:"",url:"",etiquetas:[],adjuntos:[],coleccion:"",creado:new Date().toISOString(),editado:"",versiones:[]});changed();render();abrirNU("bz1")}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{$("#nuT").value="B".repeat(350)}'); r=await pg.evaluate('guardarNU()')
  check(r is not False and await pg.evaluate('S.biblio.find(x=>x.id==="bz1").titulo.length')==350,f'[{W}] en la Biblioteca 350 caracteres de título sí caben')
  await pg.evaluate('vaciarNU()')
  # vínculos: id determinista, sin duplicados visibles
  await pg.evaluate('''()=>{S.diario.push({...entradaDiario({titulo:"Otra Z",texto:"",fecha:hoyISO()}),id:"dz2"});S.vinculos=[];ligar("d:dz1","d:dz2")}''')
  v=await pg.evaluate('[S.vinculos[0].id,idVin("d:dz2","d:dz1")]')
  check(v[0]==v[1],f'[{W}] el vínculo nuevo usa el id determinista (igual en todos los equipos)')
  await pg.evaluate('()=>{S.vinculos.push({id:"viejo_dup",a:"d:dz2",b:"d:dz1",no:false,nota:"",creado:new Date().toISOString()})}')
  check(await pg.evaluate('ligados("d:dz1").length')==1 and await pg.evaluate('S.vinculos.length')==2,f'[{W}] un par repetido se muestra una vez y no se borra el histórico')
  await pg.evaluate('()=>{desligar("d:dz1","d:dz2");ligar("d:dz1","d:dz2")}')
  v2=await pg.evaluate('S.vinculos.map(x=>x.id)')
  check(len(v2)==1 and v2[0]==v[0]+'_2',f'[{W}] volver a vincular tras quitar usa un id nuevo y estable ({v2})')
  # privadas: «🔒 Nota privada» aunque estén abiertas con PIN
  await pg.evaluate('()=>{const e=S.diario.find(x=>x.id==="dz2");e.priv=true;e.titulo="Secreto Z";if(typeof PRIV!=="undefined")PRIV.mat.add(e)}')
  it=await pg.evaluate('(()=>{const L=ligados("d:dz1");return L.map(x=>x.titulo)})()')
  check(it==['🔒 Nota privada'],f'[{W}] en relaciones una privada abierta con PIN sale como «🔒 Nota privada» {it}')
  await pg.evaluate('()=>{const b=S.biblio.find(x=>x.id==="bz1");b.priv=true}')
  check(await pg.evaluate('itemDe("b:bz1").titulo')=='🔒 Nota privada',f'[{W}] lo mismo para una nota privada de la Biblioteca')
  await pg.evaluate('()=>{const b=S.biblio.find(x=>x.id==="bz1");b.priv=false;b.titulo="Bib Z"}')
  # búsqueda del panel de vínculos y búsqueda global no muestran privadas
  await pg.evaluate('()=>{editarD("dz1")}'); await pg.wait_for_timeout(500)
  if await pg.evaluate('!!$("#vMas")'):
    await pg.evaluate('()=>{$("#vMas").click();$("#vQ").value="Secreto";$("#vQ").oninput()}'); await pg.wait_for_timeout(200)
    check('Secreto' not in await pg.inner_text('#vRes'),f'[{W}] el buscador de vínculos no muestra notas privadas')
  await pg.evaluate('()=>cerrar()')
  # vínculos de tipos futuros se conservan y no se muestran
  out=await pg.evaluate('''(()=>{const st={vinculos:[{id:"vf1",a:"ho:abc",b:"d:dz1",no:false,nota:"",creado:"2026-01-01T00:00:00.000Z"},{id:"vf2",a:"<img>:x",b:"d:dz1"},{id:"vf3",a:"zz:ok",b:"q:mal"}]};
     migrarVinculos(st,{ID:/^[A-Za-z0-9_-]{1,64}$/});return st.vinculos.map(v=>v.id)})()''')
  check(out==['vf1'],f'[{W}] migrarVinculos conserva un vínculo de tipo futuro bien formado y descarta los mal formados {out}')
  await pg.evaluate('()=>{S.vinculos.push({id:"vf1",a:"ho:abc",b:"d:dz1",no:false,nota:"",creado:new Date().toISOString()})}')
  check(await pg.evaluate('ligados("d:dz1").every(x=>!x.key.startsWith("ho:"))'),f'[{W}] el vínculo de tipo futuro no se muestra')
  # nombres claros: Copiar / Mover / Vincular
  await pg.evaluate('()=>{const e=S.diario.find(x=>x.id==="dz2");e.priv=false;PRIV&&PRIV.mat.delete(e);irModulo("dia");render();verD("dz1")}'); await pg.wait_for_timeout(600)
  f=await pg.inner_text('#dlgF') if await pg.evaluate('!!$("#dlg").open') else ''
  check('Vincular' in f and 'Copiar a la Biblioteca' in f and 'A la Biblioteca\n' not in f,f'[{W}] el detalle ofrece «🔗 Vincular» y «📚 Copiar a la Biblioteca»')
  if 'Vincular' in f:
    await pg.evaluate('()=>$("#vdVin").click()'); await pg.wait_for_timeout(700)
    check(await pg.evaluate('!!$("#vSel")&&$("#vSel").open'),f'[{W}] «Vincular» abre el selector de relaciones')
    await pg.evaluate('()=>$("#vSel").close()')
  await pg.evaluate('()=>{cerrar();aBiblioteca([{k:"d",o:S.diario.find(x=>x.id==="dz1")}])}'); await pg.wait_for_timeout(300)
  b=lambda: pg.evaluate('[...document.querySelectorAll("#dlgF button")].map(x=>x.textContent.trim()).join("|")')
  check('Copiar' in await b() and 'Copiar a la Biblioteca' in await pg.inner_text('#dlgH'),f'[{W}] el diálogo se llama «Copiar a la Biblioteca» y su botón «Copiar»')
  await pg.evaluate('()=>{const m=$("#abM");m.checked=true;m.dispatchEvent(new Event("change",{bubbles:true}))}')
  check('Mover' in await b(),f'[{W}] al marcar «Mover» el botón dice «Mover»')
  await pg.evaluate('()=>cerrar()')
  src=await pg.evaluate('alDiarioB.toString()')
  check('¿Mover' in src and 'Vincular' in src,f'[{W}] «Mover al Diario» confirma y recuerda la opción Vincular')
correr(8995,c,(412,1280))
