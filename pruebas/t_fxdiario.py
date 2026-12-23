from base import *
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("dia");editarD(null,{tipo:"nota"})}'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('!!document.querySelector("#dlg.fx #dlgB .fx-secs")'),f'[{W}] la nota se organiza en secciones')
  ids=["deT","deX","deP","dePriv","deF","deH","deHF","deFF","deTD","deW","deL","deLw","ps4D","deSA","edRec","edRel","dePega","dePrev","deV","deSug","deFo","deIm","deFi","deAu","deLk","deRec","adjT","adjL","deEnl"]
  falt=await pg.evaluate(f'{json.dumps(ids)}.filter(i=>!document.getElementById(i))'); check(not falt,f'[{W}] todos los controles siguen en el formulario {falt}')
  dup=await pg.evaluate('(()=>{const m={};for(const e of document.querySelectorAll("[id]"))m[e.id]=(m[e.id]||0)+1;return Object.entries(m).filter(x=>x[1]>1).map(x=>x[0])})()'); check(not dup,f'[{W}] sin ids repetidos {dup}')
  otros=await pg.evaluate('document.querySelector(\'.fx-sec[data-fx="otros"] .fx-cuerpo\').children.length'); check(otros==0,f'[{W}] ningún campo cae en «Otros» ({otros})')
  vis=await pg.evaluate('[...document.querySelectorAll("#dlgB button,#dlgB input,#dlgB select,#dlgB textarea,#dlgB summary")].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>0).length'); print("controles visibles nota:",vis)
  await pg.screenshot(path=f'fx_nota_{W}.png')
  # escribir, plegar, cambiar tipo y guardar: el registro conserva todo
  await pg.fill('#deT','Prueba fx'); await pg.fill('#deX','Texto de la nota')
  await pg.click('.fx-sec[data-fx="fecha"] summary'); await pg.fill('#deH','2 pm'); await pg.press('#deH','Tab'); await pg.wait_for_timeout(100)
  check(await pg.input_value('#deH')=='14:00',f'[{W}] la hora en texto queda en 24 h')
  await pg.click('.fx-sec[data-fx="fecha"] summary')
  await pg.click('#fxHd .fx-ib >> nth=1'); check(await pg.evaluate('$("#deP").checked'),f'[{W}] el botón 📌 marca fijar')
  await pg.click('[data-tp="evento"]'); await pg.wait_for_timeout(150)
  check(await pg.evaluate('!!document.querySelector(\'.fx-zona[data-z="cuando"] #deF\')'),f'[{W}] en Evento la fecha pasa arriba')
  check(await pg.is_visible('[data-al="30"]') or await pg.evaluate('!!document.querySelector(\'.fx-zona[data-z="alertas"] [data-al]\')'),f'[{W}] alertas visibles en Evento')
  await pg.screenshot(path=f'fx_evento_{W}.png')
  await pg.click('[data-tp="nota"]'); await pg.wait_for_timeout(150)
  check(await pg.evaluate('!!document.querySelector(\'.fx-sec[data-fx="fecha"] #deF\')'),f'[{W}] en Nota la fecha vuelve a su sección')
  n0=await pg.evaluate('S.diario.length'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  e=await pg.evaluate('S.diario[S.diario.length-1]')
  check(await pg.evaluate(f'S.diario.length')==n0+1 and e['titulo']=='Prueba fx' and e['hora']=='14:00' and e['fijado']==True and e['texto']=='Texto de la nota',f'[{W}] se guarda igual que antes {e.get("hora")} {e.get("fijado")}')
  # hora inválida: se abre la sección y no guarda
  await pg.evaluate('()=>editarD(null,{tipo:"nota"})'); await pg.wait_for_timeout(600); await pg.evaluate('()=>{$("#deH").value="25 pm"}'); n1=await pg.evaluate('S.diario.length')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelector(\'.fx-sec[data-fx="fecha"]\').open') and await pg.evaluate('S.diario.length')==n1,f'[{W}] hora inválida: abre la sección y no guarda')
  # menú ⋯ y otro diálogo: la capa no se queda pegada
  await pg.evaluate('()=>{cerrar();vPapelera()}'); await pg.wait_for_timeout(300)
  check(not await pg.evaluate('$("#dlg").classList.contains("fx")'),f'[{W}] otros diálogos no heredan la capa')
  await pg.evaluate('cerrar()')
  for i in range(10):
    await pg.evaluate('()=>editarD(null,{tipo:"nota"})'); await pg.wait_for_timeout(120); await pg.evaluate('cerrar()')
  await pg.evaluate('()=>editarD(null,{tipo:"nota"})'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('document.querySelectorAll("#dlgB .fx-secs").length')==1 and await pg.evaluate('document.querySelectorAll("#fxHd").length')==1,f'[{W}] abrir y cerrar 11 veces no duplica nada')
correr(8882,c,(1280,412))
