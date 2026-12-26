from base import *
import base, subprocess, tempfile, tarfile, io
# Recurrentes: un pago para varios cobros (atrasados con intereses o por adelantado), «No se cobra», «Asociar» tarde,
# sin duplicar movimientos. Datos sintéticos (fecha fija 2026-12-22).
PREP='''()=>{const ah=new Date().toISOString();S.rec=(S.rec||[]).filter(x=>!/^zr/.test(x.id));S.mov=S.mov.filter(m=>!/^zr/.test(m.id)&&m.recId!=="zrCuo");
 const mv=(id,f,d,v,o={})=>Object.assign({id,fecha:f,cuenta:"Ahorros",desc:d,estab:"",concepto:"",categoria:"",tipo:"Gasto débito",valor:v,origen:"",conciliacion:"",revisar:"",nota:"",adjuntos:[],editado:ah},o);
 S.rec.push({id:"zrAdm",nombre:"Administración edificio",monto:300000,cada:1,unidad:"meses",inicio:"2026-08-05",cuenta:"Ahorros",auto:false,activo:true,avisar:3,fin:"",tipo:"Arriendo",categoria:"Vivienda",comercio:"",patron:"ADMINISTRACION",nota:"",autoRegistro:false,historial:[],editado:ah});
 S.mov.push(mv("zrM1","2026-08-05","PAGO ADMINISTRACION",300000),mv("zrM2","2026-09-05","PAGO ADMINISTRACION",300000),mv("zrM3","2026-12-06","PAGO ADMINISTRACION",945000));
 S.rec.push({id:"zrCuo",nombre:"Curso de inglés",monto:100000,cada:1,unidad:"meses",inicio:"2026-07-10",cuenta:"Efectivo",auto:false,activo:true,avisar:3,fin:"2027-06-10",tipo:"Educación",categoria:"",comercio:"",patron:"",nota:"12 cuotas",autoRegistro:true,ultimoAuto:"2026-07-09",historial:[],editado:ah});
 S.mov.push(mv("zrM4","2026-07-10","Curso de inglés pago total",1200000,{cuenta:"Efectivo",concepto:"Curso de inglés",recId:"zrCuo"}));
 S.rec.push({id:"zrNet",nombre:"Plataforma video",monto:40000,cada:1,unidad:"meses",inicio:"2026-09-15",cuenta:"Ahorros",auto:true,activo:true,avisar:3,fin:"",tipo:"Suscripción",categoria:"",comercio:"",patron:"VIDEOPLAT",nota:"",autoRegistro:true,ultimoAuto:"2026-09-14",historial:[],editado:ah});
 S.mov.push(mv("zrM5","2026-10-12","PAGO VIDEOPLAT",40000,{recId:"zrNet"}),mv("zrM6","2026-11-14","PAGO VIDEOPLAT",40000,{recId:"zrNet"}),mv("zrM7","2026-12-15","PAGO VIDEOPLAT",40000,{recId:"zrNet"}),mv("zrM8","2026-10-10","PAGO SERVICIO ATRASADO",40000));
 changed();render()}'''
EST='(id,d,h)=>estadoRecDesde(S.rec.find(x=>x.id===id),d,h).map(x=>x.fecha+":"+x.est)'
async def c(pg,W):
  await pg.evaluate(PREP)
  # --- modelo
  r=await pg.evaluate('JSON.stringify(normCubre([{f:"2026-10-05",mov:"zrM3"},{f:"2026-10-05",omit:true,nota:"x"},{f:"mal",mov:"a"},{f:"2026-11-05",mov:"<b>"},{f:"2026-11-05"},{f:"2026-12-05",omit:true,nota:"Cancelado"}]))')
  check(r=='[{"f":"2026-10-05","omit":true,"nota":"x"},{"f":"2026-12-05","omit":true,"nota":"Cancelado"}]',f'[{W}] normCubre valida fechas, ids y omitidos; el último por fecha gana {r}')
  check(await pg.evaluate('normCubre([])===undefined&&migrar({formato:FORMATO,rec:[{id:"zrA",nombre:"x",inicio:"2026-01-01"}]}).rec[0].cubre===undefined'),f'[{W}] un recurrente sin pagos conjuntos queda igual')
  check(await pg.evaluate('(()=>{const a=S.rec.find(x=>x.id==="zrAdm"),h0=huellaR(a),b=Object.assign({},a,{cubre:[{f:"2026-10-05",omit:true}]});return h0!==huellaR(b)&&!/null\\]$/.test(h0)})()'),f'[{W}] marcar un cobro cambia la huella (se sincroniza); sin marcas la huella no cambia')
  # --- caso 1: administración, 3 meses juntos con intereses
  check((await pg.evaluate(f'({EST})("zrAdm","2026-08-01","2026-12-31").join(" ")'))=="2026-08-05:pagado 2026-09-05:pagado 2026-10-05:atrasado 2026-11-05:atrasado 2026-12-05:atrasado",f'[{W}] antes: el pago de 945.000 no se reconoce')
  await pg.evaluate('()=>{irModulo("fin");editarR("zrAdm")}'); await pg.wait_for_timeout(500)
  await pg.click('#rJun'); await pg.wait_for_timeout(400)
  marc=await pg.evaluate('[...document.querySelectorAll("#rpjL input:checked")].length'); v=await pg.evaluate('$("#rpjV").value')
  check(marc==3 and v=="900000",f'[{W}] «Pagué varios juntos» marca los 3 pendientes y propone 900.000 ({marc}, {v})')
  await pg.fill('#rpjV','945.000'); await pg.fill('#rpjF','2026-12-06'); await pg.wait_for_timeout(200)
  t=await pg.evaluate('$("#rpjR").textContent'); check('45.000' in t and 'intereses' in t,f'[{W}] muestra la diferencia como intereses: {t}')
  n0=await pg.evaluate('S.mov.length')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlg button")].find(b=>b.textContent.trim()==="Aplicar").click()'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('$("#dlgB").textContent'); check('mismo pago' in t and '945' in t,f'[{W}] encuentra el pago que ya estaba anotado')
  await pg.evaluate('()=>{document.querySelector("#dlgB input[name=rpjU]").checked=true;[...document.querySelectorAll("#dlg button")].find(b=>/Usar/.test(b.textContent)).click()}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('S.mov.length')==n0,f'[{W}] no se anota ningún movimiento nuevo')
  check((await pg.evaluate(f'({EST})("zrAdm","2026-08-01","2026-12-31").join(" ")'))=="2026-08-05:pagado 2026-09-05:pagado 2026-10-05:pagado 2026-11-05:pagado 2026-12-05:pagado",f'[{W}] los 3 meses quedan pagados con ese único pago')
  check(await pg.evaluate('!alertasRec().some(a=>a.r.id==="zrAdm")&&!dupsRec().some(g=>g.r.id==="zrAdm")'),f'[{W}] sin avisos ni «posibles duplicados»')
  check('un pago para 3 cobros' in await pg.evaluate('$("#dlgB").textContent'),f'[{W}] el recurrente muestra «un pago para 3 cobros»')
  check(not await pg.evaluate('!!$("#rTodos")'),f'[{W}] ya no ofrece «Marcar como pagados los pendientes» (que habría duplicado)')
  # separar un cobro del pago conjunto
  await pg.evaluate('()=>document.querySelector("[data-psep=\\"2026-10-05\\"]").click()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('S.rec.find(x=>x.id==="zrAdm").cubre.length===2&&S.mov.some(m=>m.id==="zrM3")'),f'[{W}] «separar» quita ese cobro del pago conjunto sin borrar el movimiento')
  await pg.evaluate('()=>cerrar()')
  # --- caso 2: pagado de una vez pero registrado como cuotas que se anotan solas
  n=await pg.evaluate('autoRegistrar()'); aut=await pg.evaluate('S.mov.filter(m=>m.recId==="zrCuo"&&m.origen==="recurrente").length')
  check(n>=5 and aut==5,f'[{W}] antes: «Anotarlo solo» anota 5 cuotas de más ({aut})')
  await pg.evaluate('()=>{editarR("zrCuo")}'); await pg.wait_for_timeout(400); await pg.click('#rJun'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>$("#rpjFut").click()'); await pg.wait_for_timeout(100)
  marc=await pg.evaluate('[...document.querySelectorAll("#rpjL input:checked")].length')
  await pg.evaluate('()=>{document.querySelectorAll("#rpjL input").forEach(i=>i.checked=true);$("#rpjL").dispatchEvent(new Event("change"))}')
  await pg.fill('#rpjV','1200000'); await pg.fill('#rpjF','2026-07-10')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlg button")].find(b=>b.textContent.trim()==="Aplicar").click()'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{document.querySelector("#dlgB input[name=rpjU][value=zrM4]").checked=true;[...document.querySelectorAll("#dlg button")].find(b=>/Usar/.test(b.textContent)).click()}'); await pg.wait_for_timeout(700)
  r=await pg.evaluate('JSON.stringify({c:S.rec.find(x=>x.id==="zrCuo").cubre.length,m:S.mov.filter(m=>m.recId==="zrCuo").map(m=>m.id),pap:(S.papelera||[]).length})')
  check('"c":12' in r and '"m":["zrM4"]' in r,f'[{W}] las 12 cuotas quedan cubiertas por el pago único y las 5 anotadas de más van a la Papelera (tras confirmar) {r}')
  check(await pg.evaluate('autoRegistrar()')==0 or await pg.evaluate('S.mov.filter(m=>m.recId==="zrCuo").length')==1,f'[{W}] «Anotarlo solo» ya no vuelve a anotar cuotas')
  check(await pg.evaluate('S.mov.filter(m=>m.recId==="zrCuo").length')==1,f'[{W}] sigue habiendo un solo movimiento del curso')
  await pg.evaluate('()=>cerrar()')
  # --- caso 3: «No se cobra» y «Asociar» un pago tardío
  await pg.evaluate('()=>{S.mov=S.mov.filter(m=>!(m.recId==="zrNet"&&m.origen==="recurrente"));S.rec.find(x=>x.id==="zrNet").autoRegistro=false;S.mov=S.mov.filter(m=>m.id!=="zrM7");changed();editarR("zrNet")}'); await pg.wait_for_timeout(400)
  i=await pg.evaluate('(()=>{const b=[...document.querySelectorAll("[data-pom]")];const r=b.find(x=>x.closest(".recp").textContent.includes("2026-12-15"));return r?r.dataset.pom:null})()')
  await pg.evaluate(f'()=>document.querySelector("[data-pom=\\"{i}\\"]").click()'); await pg.wait_for_timeout(300)
  await pg.fill('#dlgB [data-c=nota]','Cancelé ese mes'); await pg.evaluate('()=>[...document.querySelectorAll("#dlg button")].find(b=>b.textContent.trim()==="Aplicar").click()'); await pg.wait_for_timeout(500)
  check('2026-12-15:omitido' in await pg.evaluate(f'({EST})("zrNet","2026-09-01","2026-12-31").join(" ")'),f'[{W}] «No se cobra» deja ese cobro como omitido')
  check(await pg.evaluate('!alertasRec().some(a=>a.r.id==="zrNet"&&a.fecha==="2026-12-15")'),f'[{W}] el cobro omitido no avisa')
  check('Cancelé ese mes' in await pg.evaluate('$("#dlgB").textContent') and await pg.evaluate('!!document.querySelector("[data-rpun]")'),f'[{W}] se ve con su motivo y se puede deshacer')
  await pg.evaluate('()=>{const r=S.rec.find(x=>x.id==="zrNet");r.autoRegistro=true;r.ultimoAuto="2026-12-14";}'); await pg.evaluate('autoRegistrar()')
  check(await pg.evaluate('!S.mov.some(m=>m.recId==="zrNet"&&m.fecha==="2026-12-15")'),f'[{W}] «Anotarlo solo» no anota el cobro omitido')
  await pg.evaluate('()=>{S.rec.find(x=>x.id==="zrNet").autoRegistro=false;editarR("zrNet")}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector("[data-rpun]").click()')
  await pg.wait_for_timeout(300)
  check('2026-12-15:omitido' not in await pg.evaluate(f'({EST})("zrNet","2026-09-01","2026-12-31").join(" ")'),f'[{W}] «Deshacer» vuelve a esperar el cobro')
  # pago del cobro del 15 sep hecho el 10 oct (25 días tarde): Asociar lo ata a ese cobro
  i=await pg.evaluate('(()=>{const b=[...document.querySelectorAll("[data-pa]")];const r=b.find(x=>x.closest(".recp").textContent.includes("2026-09-15"));return r?r.dataset.pa:null})()')
  await pg.evaluate(f'()=>document.querySelector("[data-pa=\\"{i}\\"]").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const s=$("#dlgB [data-c=id]");s.value="zrM8";[...document.querySelectorAll("#dlg button")].find(b=>b.textContent.trim()==="Aplicar").click()}'); await pg.wait_for_timeout(500)
  e=await pg.evaluate(f'({EST})("zrNet","2026-09-01","2026-11-30").join(" ")')
  check(e=="2026-09-15:pagado 2026-10-15:pagado 2026-11-15:pagado",f'[{W}] «Asociar» un pago 25 días tarde lo cuenta para ese cobro y no se roba el del mes siguiente {e}')
  await pg.evaluate('()=>{cerrar();S.rec=S.rec.filter(x=>!/^zr/.test(x.id));S.mov=S.mov.filter(m=>!/^zr/.test(m.id)&&!/^ar-zr/.test(m.id));changed();irModulo("ini")}')
correr(8933,c,(412,1280))
# --- versión anterior publicada: conserva «cubre»
ref="respaldo/memphis-claude-tareas5"
tmp=tempfile.mkdtemp();data=subprocess.run(["git","-C",base.ROOT,"archive","origin/"+ref],capture_output=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
async def vieja(pg,W):
  r=await pg.evaluate('JSON.stringify(migrar({formato:FORMATO,rec:[{id:"zrAdm",nombre:"Adm",monto:300000,inicio:"2026-08-05",cubre:[{f:"2026-10-05",mov:"zrM3"},{f:"2026-12-05",omit:true,nota:"x"}]}]}).rec[0].cubre)')
  check('"mov":"zrM3"' in r and '"omit":true' in r,f'[vieja {W}] la versión anterior conserva los pagos conjuntos y omitidos {r}')
try: correr(8934,vieja,(412,))
finally: base.ROOT=raiz
