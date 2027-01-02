# Campo «etiquetas» (ene 2027, propuesta aprobada) en notas/eventos, Salud, Hogar/tareas y Movimientos.
# Normalizador, editor en cada formulario, #etiquetas del texto, notas privadas, búsqueda, calendario familiar y «Mover a…».
# Solo datos sintéticos.
from base import *

async def guardar(pg):
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button,#dlg footer button")].find(b=>/^Guardar/.test(b.textContent.trim())).click()'); await pg.wait_for_timeout(600)
async def poner(pg,t):
  await pg.evaluate(f'()=>{{const h=document.querySelector("#dlgB .etqRow");const i=h.querySelector(".ce-in");i.value={t!r};h.querySelector(".ce-add").click()}}'); await pg.wait_for_timeout(150)

async def c(pg,W):
  # ---------- normalizador
  r=await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString();const st=JSON.parse(JSON.stringify(S));
    const E=["#Familia","familia"," Viaje   a Cali ","<b>x</b>",5,null,"a".repeat(100),...Array.from({length:40},(_,i)=>"t"+i)];
    st.salud.push({id:"zs1",tipo:"nota",titulo:"S",texto:"",fecha:h,etiquetas:E});st.hogar=st.hogar||[];st.hogar.push({id:"zh1",titulo:"H",fecha:h,etiquetas:E});
    st.mov.push({id:"zm1",fecha:h,cuenta:"X",desc:"d",valor:1000,tipo:"Gasto débito",etiquetas:E});st.mov.push({id:"zm2",fecha:h,cuenta:"X",desc:"d",valor:1000,tipo:"Gasto débito"});
    const o=migrar(st),g=(L,id)=>L.find(x=>x.id===id);return{s:g(o.salud,"zs1").etiquetas,h:g(o.hogar,"zh1").etiquetas,m:g(o.mov,"zm1").etiquetas,m2:"etiquetas" in g(o.mov,"zm2")&&g(o.mov,"zm2").etiquetas!==undefined}}''')
  for k in ['s','h','m']:
    L=r[k]
    check(L[0]=='Familia' and 'familia' not in L and 'Viaje a Cali' in L and all('<' not in x and len(x)<=60 for x in L) and len(L)==30,f'[{W}] normalizador ({k}): sin #, sin repetidas, sin < >, máx. 30 de 60 {L[:4]} {len(L)}')
  check(not r['m2'],f'[{W}] un movimiento sin etiquetas no recibe el campo (los registros de siempre quedan iguales)')
  # ---------- datos de prueba
  await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString();
    S.diario.push({id:"zd1",tipo:"nota",titulo:"Paseo",texto:"Fuimos al río #viaje",fecha:h,hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]});
    S.salud.push({id:"zs2",tipo:"cita",titulo:"Control",texto:"",fecha:h,hora:"",fechaFin:"",horaFin:"",personas:[],sintomas:[],lugar:"",medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[]});
    S.mov.push({id:"zm3",fecha:h,cuenta:S.cuentas[0],desc:"CINE",estab:"",concepto:"Cine",categoria:"",tipo:"Gasto débito",valor:30000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});
    S.hogar=S.hogar||[];S.hogar.push(normHo({id:"zh2",titulo:"Arreglar la puerta",fecha:h,hecho:false,creado:ah}));changed()}''')
  # nota: la etiqueta va al campo; la #etiqueta del texto se ve y se puede quitar
  await pg.evaluate('()=>editarD("zd1")'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('()=>document.querySelector("#dlgB .etqRow").textContent')
  check('#viaje' in t,f'[{W}] nota: la #etiqueta del texto aparece en la fila de Etiquetas')
  await poner(pg,'familia')
  await guardar(pg)
  r=await pg.evaluate('()=>{const e=S.diario.find(x=>x.id==="zd1");return{et:e.etiquetas,tx:e.texto,ed:!!e.editado}}')
  check(r['et']==['familia'] and r['tx']=='Fuimos al río #viaje' and r['ed'],f'[{W}] nota: la etiqueta queda en el campo, el texto no cambia y se marca editada {r}')
  await pg.evaluate('()=>editarD("zd1")'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const b=[...document.querySelectorAll("#dlgB .etqRow .ce.tx .ce-x")].find(x=>/viaje/.test(x.getAttribute("aria-label")||""));b.click()}'); await pg.wait_for_timeout(200)
  await guardar(pg)
  r=await pg.evaluate('()=>{const e=S.diario.find(x=>x.id==="zd1");return{et:e.etiquetas,tx:e.texto}}')
  check('#viaje' not in r['tx'] and 'Fuimos al río' in r['tx'] and r['et']==['familia'],f'[{W}] quitar una #etiqueta del texto la borra del texto sin tocar lo demás {r}')
  # Salud, Movimientos y Hogar
  await pg.evaluate('()=>editarS("zs2")'); await pg.wait_for_timeout(500)
  await poner(pg,'ortopedia'); await guardar(pg)
  r=await pg.evaluate('()=>S.salud.find(x=>x.id==="zs2").etiquetas')
  check(r==['ortopedia'],f'[{W}] Salud guarda sus etiquetas {r}')
  await pg.evaluate('()=>editar("zm3")'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const b=document.querySelector("#dlgB .etqRow [data-etqf=familia]");b.click()}'); await pg.wait_for_timeout(150)
  await guardar(pg)
  r=await pg.evaluate('()=>S.mov.find(x=>x.id==="zm3").etiquetas')
  check(r==['familia'],f'[{W}] Movimientos guarda sus etiquetas (botón rápido #familia) {r}')
  await pg.evaluate('()=>editarHo("zh2")'); await pg.wait_for_timeout(500)
  await poner(pg,'casa'); await guardar(pg)
  r=await pg.evaluate('()=>S.hogar.find(x=>x.id==="zh2").etiquetas')
  check(r==['casa'],f'[{W}] Hogar guarda sus etiquetas {r}')
  # nuevo registro de Salud con etiqueta
  n0=await pg.evaluate('()=>S.salud.length')
  await pg.evaluate('()=>editarS(null,{tipo:"nota"})'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const t=$("#seT");t.value="Registro nuevo con etiqueta";t.dispatchEvent(new Event("input",{bubbles:true}))}')
  await poner(pg,'control anual'); await guardar(pg)
  r=await pg.evaluate('()=>{const x=S.salud.find(r=>r.titulo==="Registro nuevo con etiqueta");return{n:S.salud.length,et:x&&x.etiquetas}}')
  check(r['et']==['control anual'],f'[{W}] un registro nuevo también recibe sus etiquetas {r}')
  # cancelar no guarda etiquetas
  await pg.evaluate('()=>editarS("zs2")'); await pg.wait_for_timeout(500)
  await poner(pg,'no-guardar'); await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>S.salud.find(x=>x.id==="zs2").etiquetas')
  check(r==['ortopedia'],f'[{W}] cancelar no cambia las etiquetas {r}')
  # nota privada: sin campo (va en el texto sellado)
  await pg.evaluate('()=>editarD(null,{tipo:"nota"})'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>{const p=$("#dePriv");if(!p)return null;p.checked=true;p.dispatchEvent(new Event("change",{bubbles:true}));return new Promise(ok=>setTimeout(()=>ok({t:document.querySelector("#dlgB .etqRow").textContent,ed:!!document.querySelector("#dlgB .etqRow .ce-in")}),100))}')
  check(r is None or ('privada' in r['t'] and not r['ed']),f'[{W}] en una nota privada las etiquetas se escriben en el texto sellado {r}')
  await pg.evaluate('()=>cerrar()')
  # búsqueda, filtro de movimientos y calendario familiar
  r=await pg.evaluate('()=>{F.q="#familia";const L=filtrar(S.mov).map(m=>m.id);F.q="";return L}')
  check('zm3' in r,f'[{W}] «#familia» en la búsqueda de Movimientos encuentra el gasto etiquetado')
  r=await pg.evaluate('()=>[esFamCal(S.diario.find(x=>x.id==="zd1")),tieneEtq(S.mov.find(x=>x.id==="zm3"),"Familia")]')
  check(r==[True,True],f'[{W}] el calendario familiar reconoce la etiqueta del campo {r}')
  # «Mover a…» conserva las etiquetas
  await pg.evaluate('()=>{moverA("s:zs2","d")}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>{const e=S.diario.find(x=>x.titulo==="Control");return e&&e.etiquetas}')
  check(r==['ortopedia'],f'[{W}] «Mover a…» conserva las etiquetas {r}')
  await pg.evaluate('()=>cerrar()')
  # sincronización: gana la versión más reciente (editado) con sus etiquetas
  r=await pg.evaluate('''()=>{const R=migrar(JSON.parse(JSON.stringify(S)));const x=R.mov.find(m=>m.id==="zm3");x.etiquetas=["familia","cine"];x.editado=new Date(Date.now()+60000).toISOString();fusionar(R);return S.mov.find(m=>m.id==="zm3").etiquetas}''')
  check(r==['familia','cine'],f'[{W}] al sincronizar llegan las etiquetas del dispositivo más reciente {r}')
correr(9051,c)
