from base import *
# Menú de tareas (tareas-menu.js): «⋯» y clic derecho en cada fila de tarea; tocar el texto de una casilla la edita en su
# nota; fechas rápidas con las funciones originales. Datos sintéticos (prefijo zt).
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString();S.hogar=(S.hogar||[]).filter(x=>!/^zt/.test(x.id));
    S.hogar.push(normHo({id:"zt1",titulo:"Zt llamar al banco",tipo:"t_aseo",amb:"personal",fecha:h,hecho:false,creado:ah,subs:[{id:"zs1",t:"Zt buscar número",ok:false}]}));
    S.diario=(S.diario||[]).filter(e=>!/^zt/.test(e.id));S.diario.push({id:"zt2",tipo:"nota",titulo:"",texto:"Encabezado\\n- [ ] Zt comprar pilas hoy\\nfin",fecha:h,hora:"08:00",creado:ah,editado:ah,versiones:[]});changed()}''')
  # Diario › Tareas muestra las casillas de notas
  await pg.evaluate('()=>{irModulo("dia");TD.vista="tareas";render()}'); await pg.wait_for_timeout(600)
  n=await pg.evaluate('document.querySelectorAll(".tarea-f .tmMas").length')
  check(n>=1,f'[{W}] cada fila de tarea tiene «⋯» ({n})')
  # tocar el texto de la casilla abre el editor de esa línea
  await pg.evaluate('()=>{const r=[...document.querySelectorAll(".tarea-f")].find(f=>/Zt comprar pilas/.test(f.textContent));r.querySelector(".tt").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open&&$("#tmT").value==="Zt comprar pilas hoy"'),f'[{W}] tocar el texto de la casilla abre su editor')
  await pg.evaluate('()=>{$("#tmT").value="Zt comprar pilas AA mañana";[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.diario.find(e=>e.id==="zt2").texto==="Encabezado\\n- [ ] Zt comprar pilas AA mañana\\nfin"'),f'[{W}] se guarda en la misma línea de la nota, sin tocar el resto')
  # el checkbox sigue marcando hecho (no abre el editor)
  await pg.evaluate('()=>{const r=[...document.querySelectorAll(".tarea-f")].find(f=>/Zt comprar pilas/.test(f.textContent));r.querySelector("input[type=checkbox]").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!$("#dlg").open&&/- \\[x\\] Zt comprar pilas AA/.test(S.diario.find(e=>e.id==="zt2").texto)'),f'[{W}] la casilla solo marca hecho')
  # Inicio: tarea completa — «⋯» abre el menú con fechas rápidas
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(700)
  ok=await pg.evaluate('''()=>{const f=[...document.querySelectorAll(".tarea-f")].find(f=>/Zt llamar al banco/.test(f.textContent));if(!f)return "sin fila";const b=f.querySelector(".tmMas");if(!b)return "sin boton";b.click();return [...document.querySelectorAll("#ctxMenu .cit")].map(c=>c.textContent.trim()).join("|")}''')
  check(isinstance(ok,str) and 'Editar' in ok and 'Mañana' in ok and 'Borrar' in ok and 'Elegir fecha' in ok,f'[{W}] Inicio: «⋯» abre el menú de la tarea ({str(ok)[:120]})')
  if isinstance(ok,str) and 'Mañana' in ok:
    await pg.evaluate('()=>[...document.querySelectorAll("#ctxMenu .cit")].find(c=>/Mañana/.test(c.textContent)).click()'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('S.hogar.find(x=>x.id==="zt1").fecha===masDias(hoyISO(),1)'),f'[{W}] «Mañana» cambia la fecha de la tarea')
  # clic derecho sobre la fila abre el mismo menú
  await pg.evaluate('()=>{irModulo("dia");TD.vista="tareas";render()}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const f=[...document.querySelectorAll(".tarea-f")].find(f=>/Zt comprar pilas/.test(f.textContent));f.querySelector(".tt").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:200,clientY:200}))}'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('($("#ctxMenu")||{}).textContent||""')
  check('Editar' in t and 'Abrir la nota de origen' in t,f'[{W}] clic derecho / mantener presionado abre el menú de la tarea')
  await pg.evaluate('()=>{typeof cerrarMenu==="function"&&cerrarMenu();S.hogar=S.hogar.filter(x=>!/^zt/.test(x.id));S.diario=S.diario.filter(e=>!/^zt/.test(e.id));changed();irModulo("ini")}')
correr(8973,c,(1280,412))
