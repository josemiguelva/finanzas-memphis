# Dic 2026: crear desde el calendario con clic derecho, Lugares separado de Personas y fusionar lugares, «Mover a…»
# entre módulos sin perder datos (con deshacer) y la fila de Etiquetas en Contexto. Solo datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString();S.fichas=S.fichas||[];
    S.fichas.push({id:"lg1",tipo:"lugar",nombre:"Villeta",alias:[],nota:"Pueblo",creado:ah,editado:"",datos:{geo:{lat:5.0123,lon:-74.4701}}},
      {id:"lg2",tipo:"lugar",nombre:"Villeta, Cundinamarca",alias:[],nota:"",creado:ah,editado:"",datos:{}},
      {id:"pe1",tipo:"persona",nombre:"Ana Prueba",alias:[],nota:"",creado:ah,editado:"",datos:{}});
    S.diario.push({id:"dv1",tipo:"nota",titulo:"Paseo",texto:"Fuimos al río",fecha:h,hora:"10:00",horaFin:"",fechaFin:"",todoDia:false,lugar:"Villeta, Cundinamarca",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]},
      {id:"dm1",tipo:"nota",titulo:"Cita médica pediatra",texto:"Llevar carné",fecha:masDias(h,5),hora:"08:30",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[{url:"https://ejemplo.org",t:"guía"}],creado:ah,editado:"",fijado:false,versiones:[]});
    S.salud.push({id:"sx1",tipo:"cita",titulo:"Control ortopedia",texto:"Todo bien",fecha:h,hora:"07:00",fechaFin:"",horaFin:"",personas:["Ana"],sintomas:["Dolor"],lugar:"Clínica Norte",medico:"Dr. Ruiz",esp:"Ortopedia",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[]});
    S.grupos=S.grupos||[];S.grupos.push({id:"gv9",nombre:"Paseo a la costa",tipo:"otro",desde:h,hasta:masDias(h,4),lugar:"",cerrado:false,plan:[]});
    ligar("d:dm1","s:sx1");changed();render()}''')
  # ---------- clic derecho en un día: Agenda general pregunta, calendario de Salud crea directo
  await pg.evaluate('()=>{irModulo("dia");TD.vista="semana";TD.fecha=hoyISO();render()}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{const sd=document.querySelector("#view .sd");const r=sd.getBoundingClientRect();sd.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:r.left+20,clientY:r.bottom-20}))}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#ctxMenu")?$("#ctxMenu").innerText:""')
  check('Registro de salud' in t and 'Actividad de Hogar' in t and 'Nota' in t and 'viaje' in t,f'[{W}] clic derecho en un día de la semana ofrece qué crear {t[:80]!r}')
  await pg.evaluate('()=>{const i=[...document.querySelectorAll("#ctxMenu .cit")].find(x=>x.textContent.includes("viaje"));i&&i.click()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#cpvT").value="Tour en lancha";$("#cpvH").value="15:00";[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.includes("Añadir")).click()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>S.grupos.find(g=>g.id==="gv9").plan.map(p=>[p.t,p.hora,p.tipo])')
  check(r==[['Tour en lancha','15:00','plan']],f'[{W}] «Actividad de un viaje» queda en el plan del viaje {r}')
  n0=await pg.evaluate('()=>S.salud.length')
  await pg.evaluate('()=>{calAbrir("sal");TD.vista="mes";render()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const md=document.querySelector("#view .md:not(.fuera)");const r=md.getBoundingClientRect();md.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:r.left+10,clientY:r.top+30}))}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({m:!!$("#ctxMenu"),d:$("#dlg").open,h:$("#dlgH").textContent})')
  check(r['d'] and 'salud' in r['h'].lower() and not r['m'],f'[{W}] en el calendario de Salud el clic derecho abre directo un registro de Salud {r}')
  await pg.evaluate('()=>{cerrar();calSalir()}')
  # ---------- Lugares: «← Lugares», fusionar con deshacer, posibles repetidos
  await pg.evaluate('()=>{irModulo("dia");TD.vista="fichas";TP.v="lug";TD.ficha="";render()}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#lgRep")?$("#lgRep").innerText:""')
  check('Villeta' in t,f'[{W}] la lista de Lugares avisa de lugares que parecen el mismo')
  await pg.evaluate('()=>{TD.ficha="lg2";render()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({v:$("#fVol").textContent,f:!!$("#lgFus"),n:$("#fNota").textContent})')
  check('Lugares' in r['v'] and 'Personas' not in r['v'] and r['f'],f'[{W}] la ficha de un lugar vuelve a «← Lugares» y tiene «Fusionar» {r}')
  await pg.evaluate('()=>$("#fVol").click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({f:TD.ficha,v:TP.v})')
  check(r['f']=='' and r['v']=='lug',f'[{W}] «← Lugares» vuelve a la lista de lugares {r}')
  await pg.evaluate('()=>{TD.ficha="lg2";render();$("#lgFus").click()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#lgOtro").value="lg1";$("#lgOtro").dispatchEvent(new Event("change"));document.querySelector("#lgQueda [data-lq=b]").click()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.includes("Fusionar")).click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('''()=>{const g=S.fichas.find(f=>f.id==="lg1");return{hay2:S.fichas.some(f=>f.id==="lg2"),alias:g.alias,lugar:S.diario.find(e=>e.id==="dv1").lugar,geo:!!g.datos.geo,ficha:TD.ficha,eli:S.eliminados.some(e=>e.id==="lg2")}}''')
  check(not r['hay2'] and 'Villeta, Cundinamarca' in r['alias'] and r['lugar']=='Villeta' and r['geo'] and r['ficha']=='lg1' and r['eli'],f'[{W}] fusionar deja un solo lugar con el otro nombre como alias y mueve las notas {r}')
  await pg.evaluate('()=>$("#deshacer button")&&$("#deshacer button").click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({hay2:S.fichas.some(f=>f.id==="lg2"),lugar:S.diario.find(e=>e.id==="dv1").lugar,alias:S.fichas.find(f=>f.id==="lg1").alias,eli:S.eliminados.some(e=>e.id==="lg2")})')
  check(r['hay2'] and r['lugar']=='Villeta, Cundinamarca' and not r['alias'] and not r['eli'],f'[{W}] «Deshacer» devuelve los dos lugares como estaban {r}')
  await pg.evaluate('()=>{TD.ficha="";TP.v="per";render()}')
  # ---------- Mover a…: nota → Salud (con vínculo y deshacer), Salud → nota con bloque de datos
  await pg.evaluate('()=>moverA("d:dm1","s")'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('''()=>{const s=S.salud.find(x=>x.titulo==="Cita médica pediatra");return s?{tipo:s.tipo,f:s.fecha,h:s.hora,t:s.texto,enl:s.enlaces.length,dlg:$("#dlgH").textContent,dq:S.diario.some(e=>e.id==="dm1"),pap:S.papelera.some(p=>p.obj.id==="dm1"),vin:ligados("s:"+s.id).some(o=>o.vin.a==="s:sx1"||o.vin.b==="s:sx1")}:null}''')
  check(r and r['tipo']=='cita' and r['h']=='08:30' and 'Llevar carné' in r['t'] and r['enl']==1 and not r['dq'] and r['pap'] and r['vin'],f'[{W}] «Mover a Salud» crea la cita con todo lo escrito y conserva el vínculo {r}')
  check(r and 'salud' in r['dlg'].lower(),f'[{W}] tras mover se abre el editor de Salud con sus campos')
  ok=await pg.evaluate('()=>!!document.querySelector("#dlgH .mvB")')
  check(ok,f'[{W}] el editor de Salud ofrece «↪ Mover a…»')
  await pg.evaluate('()=>cerrar()'); await pg.evaluate('()=>$("#deshacer button")&&$("#deshacer button").click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({d:S.diario.some(e=>e.id==="dm1"),s:S.salud.some(x=>x.titulo==="Cita médica pediatra"),vin:ligados("d:dm1").some(o=>o.vin.a==="s:sx1"||o.vin.b==="s:sx1"),pap:S.papelera.some(p=>p.obj.id==="dm1"),eli:S.eliminados.some(e=>e.id==="dm1")})')
  check(r['d'] and not r['s'] and r['vin'] and not r['pap'] and not r['eli'],f'[{W}] «Deshacer» devuelve la nota original con su vínculo {r}')
  await pg.evaluate('()=>moverA("s:sx1","d")'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>{const e=S.diario.find(x=>x.titulo==="Control ortopedia");return e?{t:e.texto,l:e.lugar,tipo:e.tipo}:null}')
  check(r and 'Dr. Ruiz' in r['t'] and 'Ortopedia' in r['t'] and 'Dolor' in r['t'] and 'Todo bien' in r['t'] and r['l']=='Clínica Norte',f'[{W}] «Mover a Nota» guarda los datos de salud como bloque en el texto (nada se pierde) {r}')
  await pg.evaluate('()=>cerrar()')
  # el menú de clic derecho de un elemento ofrece «Mover a…»
  r=await pg.evaluate('()=>accionesD(S.diario.find(e=>e.id==="dv1")).filter(a=>Array.isArray(a)).map(a=>a[1]).filter(t=>t.startsWith("Mover a")&&!t.includes("otro día"))')
  check(len(r)==3,f'[{W}] el menú de una nota ofrece Mover a Salud, Hogar y Viaje {r}')
  # sobreviven al normalizador
  r=await pg.evaluate('()=>{const o=migrar(JSON.parse(JSON.stringify(S)));return [o.diario.some(e=>e.titulo==="Control ortopedia"),o.grupos.find(g=>g.id==="gv9").plan.length]}')
  check(r==[True,1],f'[{W}] lo movido y el plan sobreviven al cargar {r}')
  # ---------- Etiquetas (desde ene 2027 en el campo «etiquetas»; ver t_etiquetas_campo.py): nunca en el título
  await pg.evaluate('()=>editarD("dv1")'); await pg.wait_for_timeout(500)
  ok=await pg.evaluate('()=>!!document.querySelector("#dlgB .etqRow [data-etqf=familia]")')
  check(ok,f'[{W}] el editor tiene la fila de Etiquetas con #familia')
  await pg.evaluate('()=>document.querySelector("#dlgB .etqRow [data-etqf=familia]").click()'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>({x:$("#deX").value,t:$("#deT").value,on:/familia/.test(document.querySelector("#dlgB .etqRow .ce-list").textContent)})')
  check('#familia' not in r['t'] and 'Fuimos al río' in r['x'] and r['on'],f'[{W}] la etiqueta se pone sin tocar el título ni lo escrito {r}')
  await pg.evaluate('()=>{const b=[...document.querySelectorAll("#dlgB .etqRow .ce-x")].find(x=>/familia/.test(x.getAttribute("aria-label")||""));b&&b.click()}'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>({x:$("#deX").value,on:/familia/.test(document.querySelector("#dlgB .etqRow .ce-list").textContent)})')
  check(not r['on'] and 'Fuimos al río' in r['x'],f'[{W}] tocar ✕ la quita sin tocar lo escrito {r}')
  r=await pg.evaluate('()=>fxOpcionesVista().filter(a=>Array.isArray(a)).map(a=>a[1]).filter(t=>t.startsWith("Mover a"))')
  check(len(r)==3,f'[{W}] el editor de una nota guardada ofrece «Mover a…» en «⋯ Más opciones» {r}')
  await pg.evaluate('()=>cerrar()')
  r=await pg.evaluate('()=>[esFamCal({titulo:"Cena",texto:"con #[Familia]"}),esFamCal({titulo:"x",texto:"#familiar"})]')
  check(r==[True,False],f'[{W}] el calendario familiar reconoce #familia y #[Familia], no #familiar {r}')
correr(9039,c)
