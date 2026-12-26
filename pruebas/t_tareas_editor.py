from base import *
# Súper tareas parte 2: editor con ámbito, privacidad, listas (Agenda › Tareas, Inicio) y fuera de Hogar si es personal. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{S.hogar=(S.hogar||[]).filter(x=>!/^zt/.test(x.titulo||""));INI.modo="ambos";irModulo("ini");render()}'); await pg.wait_for_timeout(300)
  # nueva tarea personal desde la Agenda › Tareas
  await pg.evaluate('()=>editarTareaU(null,{amb:"per"})'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('!!$("#tarAmb")&&$("#tarAmb [data-tamb=per]").classList.contains("on")'),f'[{W}] el editor muestra el ámbito elegido (👤 Personal)')
  check(await pg.evaluate('$(".ho6-at")?$(".ho6-at").hidden:true'),f'[{W}] en Personal se ocultan los campos solo de Hogar')
  await pg.evaluate('()=>{$("#hoTit").value="zt Limpiar filtro de prueba";$("#hoF").value=hoyISO();[...document.querySelectorAll("#dlgF button")].find(b=>b.classList.contains("p")).click()}'); await pg.wait_for_timeout(700)
  r=await pg.evaluate('JSON.stringify((S.hogar.find(x=>x.titulo==="zt Limpiar filtro de prueba")||{}))')
  check('"amb":"per"' in r and '"priv":true' in r and '"hecho":false' in r,f'[{W}] se guarda como personal, privada y pendiente')
  check(await pg.evaluate('!visiblesHo().some(x=>x.titulo==="zt Limpiar filtro de prueba")'),f'[{W}] una tarea personal no aparece en las listas de Hogar')
  # Inicio
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('[...document.querySelectorAll("#view .tarea-f.sup")].some(e=>e.textContent.includes("zt Limpiar filtro de prueba"))'),f'[{W}] aparece en «Tareas de hoy y vencidas» de Inicio')
  await pg.evaluate('()=>{INI.modo="trabajo";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('![...document.querySelectorAll("#view .tarea-f.sup")].some(e=>e.textContent.includes("zt Limpiar filtro de prueba"))'),f'[{W}] en modo 💼 Trabajo no aparece la personal')
  await pg.evaluate('()=>{INI.modo="ambos";render()}'); await pg.wait_for_timeout(300)
  # cambiar a Hogar: se comparte (confirmación)
  await pg.evaluate('()=>{window.confirm=()=>true;const x=S.hogar.find(x=>x.titulo==="zt Limpiar filtro de prueba");editarTareaU(x.id)}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{document.querySelector("#tarAmb [data-tamb=\'\']").click();[...document.querySelectorAll("#dlgF button")].find(b=>b.classList.contains("p")).click()}'); await pg.wait_for_timeout(700)
  r=await pg.evaluate('JSON.stringify(S.hogar.find(x=>x.titulo==="zt Limpiar filtro de prueba"))')
  check('"amb"' not in r and '"priv":false' in r,f'[{W}] pasarla a 🏡 Hogar quita el ámbito y la comparte')
  check(await pg.evaluate('visiblesHo().some(x=>x.titulo==="zt Limpiar filtro de prueba")'),f'[{W}] y ahora sí aparece en Hogar')
  # Agenda › Tareas
  await pg.evaluate('()=>{TD.vista="tareas";irModulo("dia")}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#supCard")&&$("#supCard").textContent.includes("zt Limpiar filtro de prueba")'),f'[{W}] Agenda › Tareas muestra las tareas completas')
  # marcar hecha (con repetición genera la siguiente)
  await pg.evaluate('()=>{const x=S.hogar.find(x=>x.titulo==="zt Limpiar filtro de prueba");x.rep={n:15,u:"d"};render()}'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{const x=S.hogar.find(x=>x.titulo==="zt Limpiar filtro de prueba"&&!x.hecho);const c=document.querySelector(`[data-stk="${x.id}"]`);c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}))}'); await pg.wait_for_timeout(400)
  n=await pg.evaluate('S.hogar.filter(x=>x.titulo==="zt Limpiar filtro de prueba").map(x=>x.hecho?"h":x.fecha).join(",")')
  check(n.startswith("h,") and len(n.split(","))==2,f'[{W}] marcarla hecha crea la siguiente dentro de 15 días ({n})')
  await pg.evaluate('()=>{S.hogar=S.hogar.filter(x=>!/^zt/.test(x.titulo||""));cerrar();TD.vista="";irModulo("ini")}')
correr(8930,c,(412,1280))
