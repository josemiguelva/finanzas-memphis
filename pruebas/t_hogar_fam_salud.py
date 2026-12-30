# Hogar: las repeticiones futuras (2027, 2028…) y lo lejano no aparecen como pendientes de hoy (quedan en «Más adelante»);
# acceso propio a la «👨‍👩‍👧 Agenda familiar»; editor de Salud sin saltar al abrir, con «Relacionado con» y «✍️ Cómo sigue».
# Solo datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString(),H=(o)=>S.hogar.push(normHo(Object.assign({hecho:false,creado:ah},o)));
    H({id:"hz1",titulo:"Armar el arbolito",fecha:"2027-11-30",rep:{n:1,u:"a"}});H({id:"hz2",titulo:"Armar el arbolito",fecha:"2028-11-30",rep:{n:1,u:"a"}});
    H({id:"hz3",titulo:"Velitas",fecha:"2027-12-07",rep:{n:1,u:"a"}});H({id:"hz4",titulo:"Pagar administración",fecha:"2026-12-28"});H({id:"hz5",titulo:"Cambiar filtro",fecha:"2027-03-01"});
    S.diario.push({id:"fz1",tipo:"evento",titulo:"Novena en casa #familia",texto:"",fecha:"2026-12-23",hora:"19:00",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]})}''')
  # ---------- tablero
  await pg.evaluate('()=>{irModulo("hog");mdPoner&&0}'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('''()=>{const hoy=hoyISO(),P=S.hogar.filter(x=>!x.hecho&&x.fecha>=hoy),s=separarLejosHo(P,hoy);return {cerca:s.cerca.map(x=>x.id),lejos:s.lejos.map(x=>x.id)}}''')
  check('hz4' in r['cerca'] and all(x in r['lejos'] for x in ['hz1','hz2','hz3','hz5']),f'[{W}] lo lejano y las repeticiones van a «Más adelante» {r}')
  html=await pg.evaluate('()=>tableroHo()')
  check('Más adelante' in html and html.find('Pagar administración')<html.find('Más adelante') and html.find('Armar el arbolito')>html.find('Más adelante'),f'[{W}] el tablero muestra el arbolito solo dentro de «Más adelante»')
  # serie: si la próxima del arbolito está cerca, se ve UNA sola (la más cercana)
  r=await pg.evaluate('''()=>{const hoy=hoyISO(),A=[normHo({id:"a1",titulo:"Regar",fecha:masDias(hoy,3),rep:{n:1,u:"s"},hecho:false,creado:"x"}),normHo({id:"a2",titulo:"Regar",fecha:masDias(hoy,10),rep:{n:1,u:"s"},hecho:false,creado:"x"})];const s=separarLejosHo(A,hoy);return [s.cerca.map(x=>x.id),s.lejos.map(x=>x.id)]}''')
  check(r==[['a1'],['a2']],f'[{W}] de una actividad repetida solo se ve la próxima {r}')
  # vista Resumen › Próximo
  t=await pg.evaluate('()=>{const b=$("#tabsH [data-th=prox]");if(b)b.click();return new Promise(ok=>setTimeout(()=>ok($("#view").innerHTML),400))}')
  if 'Próximos' in t or 'Más adelante' in t:
    check('Más adelante' in t,f'[{W}] «Próximo» también agrupa lo lejano en «Más adelante»')
  # ---------- agenda familiar
  b=await pg.evaluate('()=>!!$("#tabsH .agFamB")'); check(b,f'[{W}] Hogar tiene acceso a la Agenda familiar')
  await pg.evaluate('()=>$("#tabsH .agFamB").click()'); await pg.wait_for_timeout(400)
  # (dic 2026, aprobado: el botón abre ahora el calendario familiar; la lista de siempre sigue en «☰ Lista»)
  b=await pg.evaluate('()=>!!document.querySelector("#view .calBan")&&MOD==="dia"'); check(b,f'[{W}] la Agenda familiar abre el calendario familiar')
  await pg.evaluate('()=>$("#calLista").click()'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('()=>$("#dlg").open?$("#dlgB").innerText:""')
  check('Novena en casa' in t and '#familia' in t,f'[{W}] la Agenda familiar lista las actividades #familia {t[:120]!r}')
  await pg.evaluate('()=>{cerrar();if(typeof calSalir==="function")calSalir()}')
  await pg.evaluate('()=>irModulo("dia")'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('()=>!!$("#tabsD .agFamB")'),f'[{W}] la Agenda también tiene el acceso')
  # ---------- espejo de Google de un evento propio (#familia) no se duplica
  r=await pg.evaluate('''()=>{const own={id:"fz2",tipo:"evento",titulo:"Operación Raúl hernia #familia",texto:"",fecha:"2026-12-29",hora:"08:00",horaFin:"14:00",todoDia:false};S.diario.push(own);
     const x={titulo:"Operación Raúl hernia",fecha:"2026-12-29",hora:"08:00",horaFin:"14:00",todoDia:false},y={...x,hora:"09:00"},z={...x,titulo:"Otra cosa"};
     return [propioDeX(x)&&propioDeX(x).id,!!propioDeX(y),!!propioDeX(z),tituloCmpX("🏥 Operación  Raúl HERNIA #familia @[Ana]")]}''')
  check(r[0]=='fz2' and not r[1] and not r[2] and r[3]=='operacion raul hernia',f'[{W}] reconoce el evento de Google como el mismo que el tuyo {r}')
  # ---------- Salud
  await pg.evaluate('''()=>{S.salud.push({id:"sz1",tipo:"accidente",titulo:"Me torcí el pie",fecha:"2026-12-04",hora:"13:20",horaFin:"14:00",personas:[],sintomas:[],texto:"Esguince",medico:"",esp:"",lugar:"",meds:[],vacunas:[],medidas:{},adjuntos:[],enlaces:[],versiones:[],estado:"",creado:"2026-12-04T13:20:00Z",editado:""});irModulo("sal");editarS("sz1")}'''); await pg.wait_for_timeout(800)
  r=await pg.evaluate('()=>({top:$("#dlgB").scrollTop,rel:!!document.querySelector("#dlg #relBox"),como:!!$("#dlgF .sComo")})')
  check(r['top']==0,f'[{W}] el editor de Salud abre arriba, sin esconder los tipos {r}')
  check(r['rel'],f'[{W}] el editor de Salud tiene «Relacionado con» para ligar notas de la Biblioteca')
  check(r['como'],f'[{W}] el editor de Salud tiene «✍️ Cómo sigue»')
  await pg.evaluate('()=>$("#dlgF .sComo").click()'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('()=>$("#dlg").open&&/Cómo sigue/.test($("#dlgH").textContent)'),f'[{W}] «Cómo sigue» guarda y abre la anotación de seguimiento')
  await pg.evaluate('()=>cerrar()')
correr(9001,c)
