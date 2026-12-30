# Supercalendario (dic 2026): fuentes nuevas en la Agenda (Hogar, Viajes, Tratamientos), «📅 Calendario» en cada
# módulo que abre la Agenda filtrada a lo suyo y vuelve, calendario familiar, año marcado con todas las fuentes, y
# seguimientos de Salud como registros independientes ligados al de origen. Solo datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO();S.grupos=S.grupos||[];S.grupos.push({id:"gv1",nombre:"Viaje a la costa",tipo:"otro",desde:masDias(h,1),hasta:masDias(h,3),lugar:"",cerrado:false,plan:[{id:"pl1",t:"Visita al acuario",fecha:masDias(h,2),hora:"10:00",hecho:false,tipo:"plan"}]});
    S.salud.push({id:"smd1",tipo:"medicamento",titulo:"Amoxicilina 500",texto:"",fecha:h,hora:"",fechaFin:masDias(h,4),horaFin:"",personas:[],sintomas:[],lugar:"",medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[]});
    S.salud.push({id:"scx1",tipo:"cirugia",titulo:"Cirugía de rodilla",texto:"",fecha:h,hora:"07:00",fechaFin:"",horaFin:"",personas:["Ana"],sintomas:[],lugar:"Clínica Norte",medico:"Dr. Ruiz",esp:"Ortopedia",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[]});
    (S.diario=S.diario||[]).push({id:"dfa1",tipo:"evento",fecha:masDias(h,2),hora:"18:00",titulo:"Cena #familia",texto:"",temas:[]},{id:"dtr1",tipo:"evento",fecha:masDias(h,2),hora:"09:00",titulo:"Reunión de trabajo",texto:"",temas:[]});
    changed();irModulo("dia");TD.vista="semana";TD.fecha=hoyISO();render()}''')
  await pg.wait_for_timeout(500)
  fl=await pg.evaluate('()=>[...document.querySelectorAll("#view [data-fl]")].map(b=>b.dataset.fl)')
  check(all(k in fl for k in ['hogar','viajes','meds']),f'[{W}] la Agenda tiene fichas de Hogar, Viajes y Tratamientos {fl}')
  # viajes apagado por defecto; al encenderlo aparecen el plan y sus actividades
  await pg.evaluate('()=>{TD.filtros.viajes=true;render()}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#view").innerText')
  check('Viaje a la costa' in t and 'Visita al acuario' in t,f'[{W}] con Viajes encendido se ven el viaje y su plan del día')
  check('Amoxicilina 500' in t,f'[{W}] el tratamiento aparece en los días que dura')
  # vista mes muestra títulos de otras fuentes (no solo notas)
  await pg.evaluate('()=>{TD.vista="mes";render()}'); await pg.wait_for_timeout(300)
  n=await pg.evaluate('()=>document.querySelectorAll("#view .md .mt.cvia, #view .md .mt.csal").length')
  check(n>0,f'[{W}] el mes muestra títulos de viajes y salud con su color ({n})')
  # año: días marcados con cualquier fuente
  await pg.evaluate('()=>{TD.vista="anio";render()}'); await pg.wait_for_timeout(400)
  n=await pg.evaluate('()=>document.querySelectorAll("#view .anio .ad.calHay").length')
  check(n>0,f'[{W}] el año marca días con viajes, salud, etc. ({n})')
  await pg.evaluate('()=>{TD.vista="semana";render()}')
  # botones «📅 Calendario» en los módulos
  for mod,nav in [('sal','#tabsS'),('hog','#tabsH'),('fin','#tabs'),('proy','#tabsP'),('cur','#tabsC')]:
    await pg.evaluate(f'()=>{{irModulo("{mod}");render()}}'); await pg.wait_for_timeout(250)
    ok=await pg.evaluate(f'()=>!!document.querySelector("{nav} .calB")')
    check(ok,f'[{W}] {mod} tiene botón «📅 Calendario»')
  # Salud → calendario filtrado
  antes=await pg.evaluate('()=>JSON.stringify(TD.filtros)')
  await pg.evaluate('()=>{irModulo("sal");render();document.querySelector("#tabsS .calB").click()}'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>({mod:MOD,ban:!!document.querySelector("#view .calBan"),t:$("#view").innerText})')
  check(r['mod']=='dia' and r['ban'],f'[{W}] el calendario de Salud abre la Agenda con su encabezado')
  check('Cirugía de rodilla' in r['t'] and 'Reunión de trabajo' not in r['t'] and 'Viaje a la costa' not in r['t'],f'[{W}] el calendario de Salud muestra solo lo de Salud')
  vis=await pg.evaluate('()=>[...document.querySelectorAll("#view [data-fl]")].filter(b=>!b.hidden).map(b=>b.dataset.fl)')
  check(set(vis)<= {'salud','meds'},f'[{W}] solo se ofrecen las fichas de Salud {vis}')
  # volver restaura los filtros de la Agenda y el módulo
  await pg.evaluate('()=>$("#calVol").click()'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({mod:MOD,f:JSON.stringify(TD.filtros)})')
  check(r['mod']=='sal' and r['f']==antes,f'[{W}] «↩» vuelve a Salud y deja la Agenda como estaba {r["mod"]}')
  # el calendario recuerda la vista elegida (preferencia del navegador, no datos)
  await pg.evaluate('()=>{calAbrir("sal");TD.vista="mes";render();calSalir();calAbrir("sal")}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('()=>({v:TD.vista,ls:localStorage.getItem("memphisCal_sal")})')
  check(r['v']=='mes' and r['ls'],f'[{W}] el calendario de Salud recuerda su vista {r["v"]}')
  await pg.evaluate('()=>{TD.vista="semana";render()}'); await pg.wait_for_timeout(200)
  # «＋» en el calendario de Salud crea una cita de Salud
  await pg.evaluate('()=>{const b=$("#dNota");if(b)b.click()}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('()=>({h:$("#dlgH").textContent,o:$("#dlg").open})')
  check(r['o'] and ('alud' in r['h'] or 'Cita' in r['h'] or 'cita' in r['h'] or 'egistro' in r['h']),f'[{W}] «＋» crea un registro de Salud {r["h"]}')
  await pg.evaluate('()=>cerrar()')
  # calendario familiar
  await pg.evaluate('()=>{calSalir();calAbrir("fam")}'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>$("#view").innerText')
  check('Cena #familia' in t and 'Reunión de trabajo' not in t,f'[{W}] el calendario familiar muestra lo de #familia y no lo de trabajo')
  await pg.evaluate('()=>$("#calTodo").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('()=>!document.querySelector("#view .calBan")'),f'[{W}] «Ver todo» vuelve a la Agenda completa')
  # que nada de esto cambie los datos guardados: el normalizador no conoce campos nuevos
  n0=await pg.evaluate('()=>JSON.stringify(migrar(JSON.parse(JSON.stringify(S))).grupos)')
  check('"plan"' in n0,f'[{W}] los datos siguen intactos tras usar el calendario')
  # ---------------- seguimientos de Salud
  await pg.evaluate('()=>{irModulo("sal");render();verS("scx1")}'); await pg.wait_for_timeout(500)
  ok=await pg.evaluate('()=>!!document.querySelector("#dlgB .segBox [data-segadd]")')
  check(ok,f'[{W}] la cirugía muestra «＋ Agregar seguimiento»')
  await pg.evaluate('()=>document.querySelector("#dlgB [data-segadd]").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector("#dlgB [data-segp=posop]").click()'); await pg.wait_for_timeout(200)
  filas=await pg.evaluate('()=>[...document.querySelectorAll("#segRows .segRow")].map(r=>[r.querySelector("[data-st]").value,r.querySelector("[data-sti]").value,r.querySelector("[data-sf]").value])')
  check(len(filas)==4 and any('puntos' in f[1] for f in filas),f'[{W}] la plantilla posoperatoria propone 4 seguimientos {filas}')
  # el usuario cambia una fecha y quita una fila antes de crear
  await pg.evaluate('()=>{const R=document.querySelectorAll("#segRows .segRow");R[0].querySelector("[data-sf]").value=masDias(hoyISO(),9);R[3].querySelector("[data-sx]").click()}')
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent.includes("Crear")).click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('''()=>{const L=seguimientosDe("scx1");return{n:L.length,t:L.map(x=>x.tipo),per:L.every(x=>x.personas.includes("Ana")&&x.medico==="Dr. Ruiz"&&x.lugar==="Clínica Norte"),f0:L.map(x=>x.fecha).includes(masDias(hoyISO(),9)),ids:new Set(L.map(x=>x.id)).size,ind:L.every(x=>S.salud.includes(x))}}''')
  check(r['n']==3 and r['per'] and r['f0'] and r['ids']==3 and r['ind'],f'[{W}] se crean 3 registros independientes, ligados, con persona, médico y lugar {r}')
  # línea de tiempo en el registro madre y en un hijo
  await pg.evaluate('()=>{cerrar();verS("scx1")}'); await pg.wait_for_timeout(400)
  n=await pg.evaluate('()=>document.querySelectorAll("#dlgB .segLin .segP[data-segs]").length')
  check(n==4,f'[{W}] la cirugía muestra la línea de tiempo con sus 3 seguimientos ({n})')
  hijo=await pg.evaluate('()=>seguimientosDe("scx1")[0].id')
  await pg.evaluate(f'()=>{{cerrar();verS("{hijo}")}}'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>$("#dlgB .segLin")&&$("#dlgB .segLin").innerText')
  check(t and 'Cirugía de rodilla' in t,f'[{W}] el seguimiento también muestra de dónde viene')
  # sobreviven al normalizador (son registros de Salud comunes y vínculos comunes)
  r=await pg.evaluate('''()=>{const out=migrar(JSON.parse(JSON.stringify(S)));const ids=seguimientosDe("scx1").map(x=>x.id);return{s:ids.every(i=>out.salud.some(y=>y.id===i)),v:ids.every(i=>(out.vinculos||[]).some(v=>(v.a==="s:"+i||v.b==="s:"+i)))}}''')
  check(r['s'] and r['v'],f'[{W}] los seguimientos y sus vínculos se conservan al cargar {r}')
  # aparecen en el calendario de Salud
  await pg.evaluate('()=>{cerrar();calAbrir("sal");TD.vista="mes";TD.fecha=hoyISO();render()}'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('()=>$("#view").textContent')
  check('Control posoperatorio' in t or 'Retiro de puntos' in t,f'[{W}] los seguimientos salen en el calendario de Salud')
  await pg.evaluate('()=>{calSalir();TD.vista="semana"}')
correr(9031,c)
