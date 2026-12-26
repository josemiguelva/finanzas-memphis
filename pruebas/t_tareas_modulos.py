from base import *
# Súper tareas parte 5: tareas del proyecto en su ficha, filtro por ámbito en Agenda › Tareas, chip de ámbito. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{S.hogar=(S.hogar||[]).filter(x=>!/^zm/.test(x.titulo||""));S.proy=(S.proy||[]).filter(p=>p.id!=="zmP1");
    const ah=new Date().toISOString();S.proy.push({id:"zmP1",nombre:"Proyecto sintético",estado:"activo",area:"",creado:ah,editado:ah});
    const mk=(id,t,amb)=>normHo({id,titulo:t,fecha:hoyISO(),hecho:false,...(amb?{amb}:{}),creado:ah});
    S.hogar.push(mk("zm1","zm Tarea casa",""),mk("zm2","zm Tarea personal","per"),mk("zm3","zm Tarea trabajo","tra"),mk("zm4","zm Tarea del proyecto","proy:zmP1"));render()}''')
  await pg.evaluate('()=>{PR.id="zmP1";irModulo("proy")}'); await pg.wait_for_timeout(600)
  t=await pg.evaluate('($("#supProy")||{}).textContent||""')
  check("zm Tarea del proyecto" in t and "zm Tarea personal" not in t,f'[{W}] la ficha del proyecto muestra solo sus tareas')
  await pg.evaluate('()=>document.querySelector("[data-supproy=zmP1]").click()'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#tarProy")&&$("#tarProy").value==="zmP1"'),f'[{W}] «＋ Tarea» desde el proyecto la deja en ese proyecto')
  await pg.evaluate('()=>cerrar()')
  # filtro por ámbito
  await pg.evaluate('()=>{PR.id="";TD.vista="tareas";TAR.filtro="";irModulo("dia")}'); await pg.wait_for_timeout(600)
  todos=await pg.evaluate('[...document.querySelectorAll("#supCard .tarea-f.sup")].map(e=>e.textContent).filter(t=>t.includes("zm ")).length')
  check(todos==4,f'[{W}] «Todas» muestra las 4 ({todos})')
  for f,esp in (("hog","casa"),("per","personal"),("tra","trabajo"),("proy","proyecto")):
    await pg.evaluate(f'()=>document.querySelector("[data-supf={f}]").click()'); await pg.wait_for_timeout(300)
    L=await pg.evaluate('[...document.querySelectorAll("#supCard .tarea-f.sup")].map(e=>e.textContent).filter(t=>t.includes("zm "))')
    check(len(L)==1 and esp in L[0],f'[{W}] filtro {f}: solo la de {esp} {L}')
  check(await pg.evaluate('[...document.querySelectorAll("#supCard .tarea-f.sup .chip")].some(c=>c.textContent.includes("Proyecto sintético"))'),f'[{W}] cada fila dice su ámbito (aquí el nombre del proyecto)')
  await pg.evaluate('()=>{TAR.filtro="";S.hogar=S.hogar.filter(x=>!/^zm/.test(x.titulo||""));S.proy=S.proy.filter(p=>p.id!=="zmP1");TD.vista="";irModulo("ini")}')
correr(8925,c,(412,1280))
