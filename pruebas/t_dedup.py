# Duplicados y triplicados al importar (ene 2027) y Finanzas en 5 pestañas. Casos pedidos:
#  (a) reimportar el mismo CSV exacto → todo «ya existe», nada se duplica
#  (b) «Plan complementario» anotado a mano + llegado por SMS + en el extracto → un solo movimiento
#  (c) cobros recurrentes legítimos en fechas de facturación distintas → no se unen
# Solo datos sintéticos.
from base import *

BASE='''const MV=(o)=>Object.assign({id:uid(),fecha:"2026-12-10",cuenta:S.cuentas[0],desc:"",estab:"",concepto:"",categoria:"",tipo:"Gasto débito",valor:245000,origen:"manual",conciliacion:"pendiente",revisar:"",nota:"",adjuntos:[]},o);
  const FILA=(o)=>{const m=nuevo(Object.assign({fecha:"2026-12-11",cuenta:S.cuentas[0],desc:"DEBITO AUTOMATICO PLAN COMPLEMENTARIO",valor:245000,entra:false},o));m.hash=huellaMovImp(m);return m};'''

async def importar(pg):
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.includes("Importar")).click()'); await pg.wait_for_timeout(300)

async def c(pg,W):
  # ---------- (a) reimportar el mismo CSV
  await pg.evaluate('()=>{'+BASE+'''S.mov=S.mov.filter(m=>!/ZQ/.test(m.desc));window._L=()=>[FILA({fecha:"2026-12-03",desc:"ZQ TIENDA UNO",valor:12000}),FILA({fecha:"2026-12-04",desc:"ZQ TIENDA DOS",valor:33000}),FILA({fecha:"2026-12-05",desc:"ZQ TIENDA TRES",valor:47000})];
    previsualizar(_L(),"extracto CSV")}''')
  await pg.wait_for_timeout(300); await importar(pg)
  n1=await pg.evaluate('()=>S.mov.filter(m=>/ZQ/.test(m.desc)).length')
  r=await pg.evaluate('()=>{previsualizar(_L(),"extracto CSV");return PREV.map(p=>p.acc)}'); await pg.wait_for_timeout(200)
  t=await pg.evaluate('()=>$("#dlgB").textContent')
  check(n1==3 and r==['dup','dup','dup'] and 'Exacta' in t,f'[{W}] (a) reimportar el mismo CSV: todo marcado «Exacta · ya existe» {n1} {r}')
  await importar(pg)
  n2=await pg.evaluate('()=>S.mov.filter(m=>/ZQ/.test(m.desc)).length')
  check(n2==3,f'[{W}] (a) … y no se duplica nada ({n2})')
  # ---------- (b) triplicado manual + SMS + extracto
  await pg.evaluate('()=>{'+BASE+'''S.mov.push(MV({id:"man1",concepto:"Plan complementario",categoria:"Salud",desc:"Plan complementario",nota:"mes de diciembre"}),
      MV({id:"sms1",origen:"notificacion",desc:"PAGO PSE PLAN COMPLEMENTARIO EPS",revisar:"📲 Notificación del banco",hora:"07:12"}));ligar("m:man1","d:zzz");changed();
    previsualizar([FILA({})],"extracto PDF")}''')
  await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({acc:PREV[0].acc,n:(PREV[0].cons||[]).length,niv:PREV[0].nivel,sel:document.querySelector("[data-pc=\'0\']").value,t:document.querySelector("#dlgB tr[data-acc=conc]").innerText})')
  check(r['acc']=='conc' and r['n']==2 and r['sel']=='unir' and 'triplicado' in r['t'] and 'Manual' in r['t'] and 'SMS' in r['t'] and 'PDF/CSV' in r['t'],f'[{W}] (b) la fila del extracto encuentra lo manual y el SMS, con chips de origen {r}')
  await importar(pg)
  r=await pg.evaluate('''()=>{const L=S.mov.filter(m=>m.valor===245000&&m.fecha>="2026-12-09"&&m.fecha<="2026-12-12");const m=L[0]||{};return{n:L.length,origen:m.origen,concepto:m.concepto,cat:m.categoria,nota:m.nota,hora:m.hora,conc:m.conciliacion,pap:["man1","sms1"].every(id=>S.papelera.some(p=>p.obj&&p.obj.id===id))}}''')
  check(r['n']==1 and r['origen']=='importado' and r['concepto']=='Plan complementario' and r['cat']=='Salud' and 'diciembre' in (r['nota'] or '') and r['hora']=='07:12' and r['pap'],f'[{W}] (b) queda UN solo movimiento (el del banco) con el concepto, la nota y la hora del SMS {r}')
  # deshacer la importación devuelve los tres estados previos
  await pg.evaluate('()=>$("#deshacer button")&&$("#deshacer button").click()'); await pg.wait_for_timeout(300)
  n=await pg.evaluate('()=>S.mov.filter(m=>m.valor===245000&&m.fecha>="2026-12-09"&&m.fecha<="2026-12-12").length')
  check(n==2,f'[{W}] (b) «Deshacer» devuelve lo manual y el SMS ({n})')
  # un SMS que llega cuando ya está el extracto no crea otro movimiento: se queda el del banco
  await pg.evaluate('()=>{'+BASE+'''S.mov=S.mov.filter(m=>!(m.valor===245000&&m.fecha>="2026-12-09"&&m.fecha<="2026-12-12"));const e=FILA({});e.id="ext1";S.mov.push(e);changed();
    const s=nuevo({fecha:"2026-12-11",cuenta:S.cuentas[0],desc:"PAGO PSE PLAN COMPLEMENTARIO",valor:245000,entra:false,hora:"07:12"});FILAS_SMS.add(s);previsualizar([s],"texto pegado")}''')
  await pg.wait_for_timeout(300); await importar(pg)
  r=await pg.evaluate('()=>{const L=S.mov.filter(m=>m.valor===245000&&m.fecha==="2026-12-11");return{n:L.length,id:L[0]&&L[0].id,hora:L[0]&&L[0].hora}}')
  check(r['n']==1 and r['id']=='ext1' and r['hora']=='07:12',f'[{W}] (b) SMS después del extracto: se conserva el del banco y toma la hora del SMS {r}')
  # ---------- (c) recurrentes legítimos en fechas distintas
  await pg.evaluate('()=>{'+BASE+'''S.mov.push(MV({id:"nf1",fecha:"2026-11-05",origen:"importado",conciliacion:"solo_banco",desc:"NETFLIX.COM",valor:38900,hash:"x-nf1"}));changed();
    previsualizar([FILA({fecha:"2026-12-05",desc:"NETFLIX.COM",valor:38900})],"extracto CSV")}''')
  await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({acc:PREV[0].acc,rec:PREV[0].rec&&PREV[0].rec.id,t:document.querySelector("#dlgB tr[data-acc]").innerText})')
  check(r['acc']=='nuevo' and r['rec']=='nf1' and 'Recurrente' in r['t'],f'[{W}] (c) el cobro del mes siguiente se anota como nuevo con insignia «Recurrente» {r}')
  await importar(pg)
  n=await pg.evaluate('()=>S.mov.filter(m=>/NETFLIX/.test(m.desc)).length')
  check(n==2,f'[{W}] (c) quedan los dos cobros ({n})')
  # dos compras reales iguales el mismo día en el extracto no se encadenan con un SMS
  await pg.evaluate('()=>{'+BASE+'''S.mov.push(MV({id:"cf1",fecha:"2026-12-15",origen:"importado",conciliacion:"solo_banco",desc:"CAFE AROMA",valor:9000,hash:"x-cf1"}));changed();
    previsualizar([FILA({fecha:"2026-12-15",desc:"CAFE AROMA SUC 2",valor:9000})],"extracto CSV")}''')
  await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>PREV.map(p=>p.acc)')
  check(r==['nuevo'],f'[{W}] dos filas distintas del extracto con el mismo valor no se unen entre sí {r}')
  await pg.evaluate('()=>cerrar()')
  # SMS pegado dos veces en el mismo lote
  r=await pg.evaluate('''()=>{const a=nuevo({fecha:"2026-12-20",cuenta:S.cuentas[0],desc:"COMPRA EXITO",valor:55000,entra:false}),b=nuevo({fecha:"2026-12-20",cuenta:S.cuentas[0],desc:"COMPRA EXITO",valor:55000,entra:false});FILAS_SMS.add(a);FILAS_SMS.add(b);previsualizar([a,b],"texto pegado");
    const ch=[...document.querySelectorAll("#dlgB [data-p]")].map(x=>x.checked);return{lote:PREV.filter(p=>p.lote).length,ch}}''')
  check(r['lote']==1 and r['ch'].count(False)==1,f'[{W}] el mismo SMS pegado dos veces: el repetido queda desmarcado {r}')
  await pg.evaluate('()=>cerrar()')
  # ---------- «Por revisar»: duplicados ya anotados
  await pg.evaluate('()=>{'+BASE+'''const h=hoyISO();S.mov.push(MV({id:"dm1",fecha:h,concepto:"Medicina prepagada",desc:"Medicina prepagada",valor:310000}),MV({id:"ds1",fecha:h,origen:"notificacion",desc:"PAGO PSE SURA",valor:310000}));changed();
    irModulo("fin");document.querySelector('#tabs button[data-t="rev"]').click()}''')
  await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>$("#dupCard")?$("#dupCard").innerText:""')
  check('Posibles duplicados' in t and 'Medicina prepagada' in t and 'Probable' in t,f'[{W}] «Por revisar» muestra duplicados ya anotados (manual + SMS)')
  await pg.evaluate('()=>{const g=[...document.querySelectorAll("#dupCard .dupG")].find(x=>x.textContent.includes("Medicina prepagada"));g.querySelector("[data-dgf]").click()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>{const L=S.mov.filter(m=>m.valor===310000);return{n:L.length,concepto:L[0]&&L[0].concepto,origen:L[0]&&L[0].origen}}')
  check(r['n']==1 and r['concepto']=='Medicina prepagada' and r['origen']=='notificacion',f'[{W}] «Fusionar» deja uno (el del SMS) con el concepto manual {r}')
  await pg.evaluate('()=>$("#deshacer button")&&$("#deshacer button").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const g=[...document.querySelectorAll("#dupCard .dupG")].find(x=>x.textContent.includes("Medicina prepagada"));g.querySelector("[data-dgm]").click()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({n:S.mov.filter(m=>m.valor===310000).length,t:$("#dupCard")?$("#dupCard").innerText:""})')
  check(r['n']==2 and 'Medicina prepagada' not in r['t'],f'[{W}] «Mantener ambos» conserva los dos y no vuelve a preguntar {r["n"]}')
  # ---------- Finanzas en 5 pestañas
  r=await pg.evaluate('()=>[...document.querySelectorAll("#tabs button[data-t]")].filter(b=>!b.hidden).map(b=>b.dataset.t)')
  check(r==['inicio','mov','rev','rec','resumen','cfg'],f'[{W}] Finanzas muestra Inicio, Movimientos, Por revisar, 🔁 Recurrentes, Análisis y Datos {r}')
  for t,grupo,sub in [('rec','mov',['mov','rec','venc','deu']),('graf','resumen',['resumen','graf']),('reg','cfg',['cfg','reg'])]:
    await pg.evaluate(f'()=>document.querySelector(\'#tabs button[data-t="{grupo}"]\').click()'); await pg.wait_for_timeout(250)
    s=await pg.evaluate('()=>[...document.querySelectorAll("#view .finSub [data-fs]")].map(b=>b.dataset.fs)')
    await pg.evaluate(f'()=>document.querySelector(\'#view .finSub [data-fs="{t}"]\').click()'); await pg.wait_for_timeout(300)
    r=await pg.evaluate(f'()=>({{tab:TAB,on:document.querySelector(\'#tabs button[data-t="{t if t=="rec" else grupo}"]\').classList.contains("on"),sub:document.querySelector("#view .finSub .on")&&document.querySelector("#view .finSub .on").dataset.fs}})')
    check(s==sub and r['tab']==t and r['on'] and r['sub']==t,f'[{W}] {t} se abre en un toque desde {grupo} {s} {r}')
  r=await pg.evaluate('()=>({n:$("#btnNuevo").classList.contains("p"),i:$("#btnImp").classList.contains("p"),it:$("#btnImp").textContent})')
  check(r['n'] and not r['i'],f'[{W}] una sola acción principal en Finanzas: «+ Movimiento» {r}')
correr(9043,c)
