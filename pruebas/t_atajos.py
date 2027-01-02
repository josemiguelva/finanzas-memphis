# Atajos (ene 2027): comandos «/» en la entrada rápida, hora en un toque, choques de horario, «Lo pagué» en
# vencimientos (con revisión de duplicados), enlaces viejos de Finanzas por # y barra de módulos centrada. Datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('()=>{S.fichas=S.fichas||[];S.fichas.push({id:"pa1",tipo:"persona",nombre:"Ana Prueba",alias:["Ana"],nota:"",creado:"x",editado:"",datos:{}});changed();irModulo("ini");render()}')
  await pg.wait_for_timeout(400)
  async def escribir(t):
    await pg.evaluate(f'()=>{{const q=$("#iq");q.value={t!r};q.dispatchEvent(new Event("input",{{bubbles:true}}))}}'); await pg.wait_for_timeout(200)
  # /pago
  n0=await pg.evaluate('()=>S.mov.length')
  await escribir('/pago almuerzo corrientazo 18 mil')
  r=await pg.evaluate('()=>({v:$("#iq").value,on:(document.querySelector("#iqP [data-ity].p")||{}).dataset})')
  check(r['v'].startswith('almuerzo') and r['on'] and r['on'].get('ity')=='gasto',f'[{W}] «/pago» elige Gasto y quita el comando del texto {r}')
  await pg.evaluate('()=>guardarI()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>{const m=S.mov[S.mov.length-1];return{n:S.mov.length,v:m.valor}}')
  check(r['n']==n0+1 and r['v']==18000,f'[{W}] … y anota el gasto de 18.000 {r}')
  # /persona
  await escribir('/persona Ana llamó por lo del viaje')
  r=await pg.evaluate('()=>({v:$("#iq").value,on:(document.querySelector("#iqP [data-ity].p")||{}).dataset})')
  check('@[Ana Prueba]' in r['v'] and 'llamó' in r['v'] and r['on'] and r['on'].get('ity')=='nota',f'[{W}] «/persona» crea una nota que menciona a la persona {r}')
  await pg.evaluate('()=>{$("#iq").value="";$("#iq").dispatchEvent(new Event("input",{bubbles:true}))}')
  # /tarea
  await escribir('/tarea llamar al plomero')
  r=await pg.evaluate('()=>(document.querySelector("#iqP [data-ity].p")||{}).dataset')
  check(r and r.get('ity')=='tarea',f'[{W}] «/tarea» elige Tarea {r}')
  await pg.evaluate('()=>{$("#iq").value="";$("#iq").dispatchEvent(new Event("input",{bubbles:true}))}')
  # hora en un toque
  await pg.evaluate('()=>editarD(null,{tipo:"evento",fecha:hoyISO()})'); await pg.wait_for_timeout(500)
  ok=await pg.evaluate('()=>!!document.querySelector("#dlgB .horaR [data-hr=\'18:00\']")')
  check(ok,f'[{W}] el editor de eventos ofrece horas de un toque')
  await pg.evaluate('()=>{document.querySelector("#dlgB .horaR [data-hr=\'18:00\']").click();const d=document.querySelector("#dlgB .horaR [data-du=\'60\']");d&&d.click()}'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>[...document.querySelectorAll("#dlgB input[type=time],#dlgB input[data-fx24]")].slice(0,2).map(i=>i.value)')
  check(r==['18:00','19:00'],f'[{W}] 18:00 + 60 min pone inicio y fin en formato 24 h {r}')
  await pg.evaluate('()=>cerrar()')
  # choques de horario
  await pg.evaluate('''()=>{const h=hoyISO(),ah="x",E=(id,t,a,b)=>({id,tipo:"evento",titulo:t,texto:"",fecha:h,hora:a,horaFin:b,fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]});
    S.diario.push(E("ch1","Reunión A","10:00","11:00"),E("ch2","Reunión B","10:30","11:30"));changed();irModulo("dia");TD.vista="semana";TD.fecha=h;render()}''')
  await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>{const h=document.querySelector(`#view .sdh[data-ir="${hoyISO()}"]`);return h?h.textContent:""}')
  check('choque' in t,f'[{W}] la semana avisa del choque de horario sin ocultar nada {t!r}')
  t=await pg.evaluate('()=>$("#view").textContent')
  check('Reunión A' in t and 'Reunión B' in t,f'[{W}] … y se ven las dos reuniones')
  # vencimiento: «Lo pagué»
  await pg.evaluate('''()=>{const h=hoyISO();S.venc.push({id:"vp1",tipo:"Impuesto",titulo:"Predial casa",comercio:"",valor:850000,inicio:h,meses:12,vence:masDias(h,5),avisar:30,movId:"",nota:"",estado:""});changed()}''')
  r=await pg.evaluate('()=>accionesV(S.venc.find(v=>v.id==="vp1")).filter(a=>Array.isArray(a)).map(a=>a[1])')
  check(any('Lo pagué' in x for x in r),f'[{W}] el menú del vencimiento ofrece «Lo pagué» {r}')
  n0=await pg.evaluate('()=>S.mov.length')
  await pg.evaluate('()=>{const a=accionesV(S.venc.find(v=>v.id==="vp1")).find(a=>Array.isArray(a)&&a[1].includes("Lo pagué"));a[2]()}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>{const v=S.venc.find(x=>x.id==="vp1"),m=S.mov.find(x=>x.id===v.movId);return{n:S.mov.length,val:m&&m.valor,c:m&&m.concepto}}')
  check(r['n']==n0+1 and r['val']==850000 and r['c']=='Predial casa',f'[{W}] «Lo pagué» anota el pago y lo liga al vencimiento {r}')
  await pg.evaluate('()=>cerrar()')
  # si ya estaba anotado, ofrece usar ese (sin duplicar)
  await pg.evaluate('''()=>{const h=hoyISO();S.mov.push({id:"ya1",fecha:h,cuenta:S.cuentas[0],desc:"PAGO PSE IMPUESTO PREDIAL",estab:"",concepto:"",categoria:"",tipo:"Gasto débito",valor:420000,origen:"notificacion",conciliacion:"pendiente",revisar:"",nota:"",adjuntos:[]});
    S.venc.push({id:"vp2",tipo:"Impuesto",titulo:"Predial finca",comercio:"",valor:420000,inicio:h,meses:12,vence:masDias(h,5),avisar:30,movId:"",nota:"",estado:""});changed();pagueVenc(S.venc.find(v=>v.id==="vp2"))}''')
  await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#dlg").open?$("#dlgB").innerText:""')
  check('parece este pago' in t,f'[{W}] si el pago ya llegó (p. ej. por SMS) pregunta antes de duplicar')
  n0=await pg.evaluate('()=>S.mov.length')
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.includes("Usar ese")).click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({n:S.mov.length,id:S.venc.find(v=>v.id==="vp2").movId})')
  check(r['n']==n0-1 and r['id']=='ya1',f'[{W}] «Usar ese» liga el vencimiento al movimiento que ya estaba {r}')
  await pg.evaluate('()=>cerrar()')
  # enlaces viejos de Finanzas por #
  await pg.evaluate('()=>{location.hash="#deudas"}'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>({mod:MOD,tab:TAB})')
  check(r['mod']=='fin' and r['tab']=='deu',f'[{W}] el enlace viejo #deudas abre Movimientos › Deudas {r}')
  await pg.evaluate('()=>{history.replaceState(null,"",location.pathname+location.search)}')
  # barra de módulos: el activo queda a la vista
  if W<600:
    r=await pg.evaluate('''()=>{const M=$("#mods");const b=[...M.querySelectorAll("button[data-mod]")].filter(x=>getComputedStyle(x).display!=="none").pop();if(!b||M.scrollWidth<=M.clientWidth+4)return {skip:true};irModulo(b.dataset.mod);render();return new Promise(ok=>setTimeout(()=>{const r=b.getBoundingClientRect(),R=M.getBoundingClientRect();ok({vis:r.left>=R.left-2&&r.right<=R.right+2,mod:b.dataset.mod})},700))}''')
    check(r.get('skip') or r['vis'],f'[{W}] el módulo activo queda centrado a la vista en la barra {r}')
correr(9045,c)
