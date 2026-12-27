from base import *
# Modos por módulo (mesa.js): Diario Agenda|Mesa de escritura, Hogar Resumen|Tablero, Salud Resumen|Mesa de historial.
# Solo presentación: las mismas entradas, el mismo editor y las mismas funciones. Datos sintéticos (prefijo zq).
FOTO='()=>JSON.stringify([S.diario,S.hogar,S.salud,S.biblio])'
async def c(pg,W):
  pc=W>=1000
  await pg.evaluate('''()=>{["memphisModo_dia","memphisModo_hog","memphisModo_sal"].forEach(k=>localStorage.removeItem(k));const h=hoyISO(),ah=new Date().toISOString();
    S.diario=(S.diario||[]).filter(e=>!/^zq/.test(e.id));S.diario.push({id:"zq1",tipo:"nota",titulo:"",texto:"Zq nota del diario sin libreta",fecha:h,hora:"08:00",creado:ah,editado:ah},{id:"zq2",tipo:"nota",titulo:"",texto:"Zq nota del diario con libreta",fecha:h,hora:"09:00",coleccion:"Zqlib",creado:ah,editado:ah});
    S.hogar=(S.hogar||[]).filter(x=>!/^zq/.test(x.id));const mk=(id,t,o)=>normHo(Object.assign({id,titulo:t,tipo:"t_aseo",fecha:h,hecho:false,creado:ah},o));
    S.hogar.push(mk("zqh1","Zq vencida",{fecha:"2026-12-01"}),mk("zqh2","Zq en curso",{estado:"curso"}),mk("zqh3","Zq pendiente",{fecha:"2027-01-05"}),mk("zqh4","Zq hecha",{hecho:true,hechoEn:ah}));
    S.salud=(S.salud||[]).filter(x=>!/^zq/.test(x.id));const st={salud:[{id:"zqs1",tipo:"consulta",titulo:"Zq consulta de control",fecha:h,texto:"Zq texto de la consulta",creado:ah,editado:ah}],perfilesSalud:[]};migrarSalud(st,{ISO:/^\d{4}-\d{2}-\d{2}$/,ID:/^[\w-]{1,64}$/,normA:a=>a});S.salud.push(st.salud[0]);changed()}''')
  f0=await pg.evaluate(FOTO)
  # ---- Diario
  await pg.evaluate('()=>{irModulo("dia");TD.vista="dia";render()}'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!document.querySelector("#view .mdHead")&&!!document.querySelector("#tabsD [data-mdmodo=mesa]")&&!document.body.classList.contains("dmesa")&&!$("#nu")'),f'[{W}] Diario: se entra a la Agenda; los modos están en el menú, no en la página')
  await pg.evaluate('()=>document.querySelector("[data-mdmodo=mesa]").click()'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('($("#nuLs")||{}).textContent||""')
  check(await pg.evaluate('document.body.classList.contains("dmesa")&&!!$("#nu")&&getComputedStyle($("#nuS")).display==="none"') and 'Zq nota del diario sin libreta' in t and 'Zq nota del diario con libreta' in t,f'[{W}] Mesa de escritura: todas las notas del diario en lista + editor')
  await pg.evaluate('()=>document.querySelector("#nuLs [data-nu=zq1]").click()'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{const x=$("#nuX");x.value="Zq nota del diario editada";x.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>document.querySelector("[data-mdmodo=agenda]").click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('S.diario.find(e=>e.id==="zq1").texto==="Zq nota del diario editada"&&S.diario.filter(e=>e.id==="zq1").length===1&&!$("#nu")'),f'[{W}] lo escrito se guarda en la misma entrada al volver a la Agenda')
  check(await pg.evaluate('NU.sec!=="lib"||NU.lib!=="📔 Nota diaria"'),f'[{W}] al salir, Notas de la Biblioteca recupera su sección')
  await pg.evaluate('()=>{TD.vista="buscar";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.querySelector("[data-mdmodo]")'),f'[{W}] el selector no aparece donde no hace nada (Buscar)')
  f0=await pg.evaluate(FOTO)
  await pg.evaluate('()=>{TD.vista="dia";irModulo("fin");render();irModulo("dia");render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.body.classList.contains("dmesa")&&!$("#nu")'),f'[{W}] al volver a entrar al Diario se empieza por la Agenda')
  # ---- Hogar
  await pg.evaluate('()=>{irModulo("hog");HO.vista="linea";render()}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>document.querySelector("[data-mdmodo=tablero]").click()'); await pg.wait_for_timeout(400)
  cols=await pg.evaluate('Object.fromEntries([...document.querySelectorAll(".hoCol")].map(c=>[c.className.split("hoCol-")[1],[...c.querySelectorAll("[data-ho]")].map(e=>e.dataset.ho).filter(i=>/^zq/.test(i))]))')
  check(cols.get('venc')==['zqh1'] and cols.get('curso')==['zqh2'] and cols.get('pend')==['zqh3'] and cols.get('hecho')==['zqh4'],f'[{W}] Tablero de Hogar: cada actividad en su columna {cols}')
  check(await pg.evaluate(FOTO)==f0,f'[{W}] ver el Tablero no cambia datos')
  await pg.evaluate('()=>{const c=document.querySelector("[data-hok=zqh3]");c.checked=true;c.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('S.hogar.find(x=>x.id==="zqh3").hecho===true&&!!document.querySelector(".hoCol-hecho [data-ho=zqh3]")'),f'[{W}] la casilla original marca hecho y la tarjeta pasa a «Hecho»')
  await pg.evaluate('()=>document.querySelector(".hoCol [data-ho=zqh1]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open&&!!$("#hoOk")'),f'[{W}] una tarjeta abre el editor original de Hogar'); await pg.evaluate('()=>cerrar()')
  await pg.evaluate('()=>{HO.vista="compras";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.querySelector("[data-mdmodo]")&&!document.querySelector(".hoTab")'),f'[{W}] Compras sigue igual, sin selector')
  # ---- Salud
  await pg.evaluate('()=>{irModulo("sal");TS.vista="historial";render()}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>document.querySelector("[data-mdmodo=mesa]").click()'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>document.querySelector("#view [data-s=zqs1]").click()'); await pg.wait_for_timeout(400)
  st=await pg.evaluate('({open:$("#dlg").open,dock:$("#dlg").classList.contains("dock"),txt:/Zq consulta/.test($("#dlg").textContent)})')
  if pc: check(st['open'] and st['dock'] and st['txt'],f'[{W}] Mesa de historial: la ficha se abre acoplada al lado {st}')
  else: check(st['open'] and not st['dock'] and st['txt'],f'[{W}] en pantallas chicas la ficha se abre como siempre {st}')
  if pc:
    check(await pg.evaluate('(()=>{const r=document.querySelector("#view [data-s=zqs1]").getBoundingClientRect(),d=$("#dlg").getBoundingClientRect();return r.right<=d.left})()'),f'[{W}] la lista sigue visible junto a la ficha')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    check(await pg.evaluate('!$("#dlg").open&&!document.body.classList.contains("dlgDock")'),f'[{W}] Escape cierra la ficha acoplada')
    await pg.evaluate('()=>{MODO_SES.sal="resumen";render();verS("zqs1")}'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('$("#dlg").open&&!$("#dlg").classList.contains("dock")'),f'[{W}] en Resumen la ficha vuelve a ser la ventana de siempre')
    await pg.evaluate('()=>cerrar()')
  check(await pg.evaluate('JSON.stringify(S.salud.find(x=>x.id==="zqs1"))')!='null',f'[{W}] la ficha de salud sigue ahí')
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>!/^zq/.test(e.id));S.hogar=S.hogar.filter(x=>!/^zq/.test(x.id));S.salud=S.salud.filter(x=>!/^zq/.test(x.id));["memphisModo_dia","memphisModo_hog","memphisModo_sal"].forEach(k=>localStorage.removeItem(k));changed();irModulo("ini")}')
correr(8969,c,(1280,412))
