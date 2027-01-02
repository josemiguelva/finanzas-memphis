# Ayuda siempre a mano y al día (ene 2027): se abre con «?», «⋯», ＋ y «/ayuda»; incluye las funciones nuevas,
# se arma en vivo (lo que se añade aparece solo) y tiene buscador. Solo datos sintéticos.
from base import *

async def abierta(pg):
  return await pg.evaluate('()=>{const d=$("#ayAt")&&$("#ayAt").open?$("#ayAt"):($("#dlg").open?$("#dlg"):null);return d?d.textContent:""}')
async def cerrarTodo(pg):
  await pg.evaluate('()=>{try{if($("#ayAt")&&$("#ayAt").open)$("#ayAt").close()}catch(e){}try{cerrar()}catch(e){}}'); await pg.wait_for_timeout(150)

async def c(pg,W):
  await pg.evaluate('()=>{irModulo("ini");render();document.activeElement&&document.activeElement.blur()}'); await pg.wait_for_timeout(300)
  await pg.keyboard.press('?'); await pg.wait_for_timeout(400)
  t=await abierta(pg)
  for k in ['Comandos «/»','/pago','Hora en un toque','Calendario','Mover a','Fusionar','Exacta','Lo pagué','Novedades','Qué hay en cada módulo','Teclado']:
    check(k in t,f'[{W}] la ayuda (tecla ?) incluye «{k}»')
  check('Seguimiento' in t or 'seguimiento' in t,f'[{W}] … y las plantillas de seguimiento de Salud')
  # buscador
  await pg.evaluate('()=>{const q=$("#ayQ");q.value="duplicado";q.dispatchEvent(new Event("input"))}'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('()=>{const C=$("#ayQ").parentElement;const vis=[...C.querySelectorAll("tr")].filter(tr=>!tr.hidden&&!tr.closest("details[hidden]"));return{n:vis.length,ok:vis.every(tr=>/duplicad/i.test(tr.textContent)||/duplicad/i.test(tr.closest("details").querySelector("summary").textContent))}}')
  check(r['n']>0 and r['ok'],f'[{W}] el buscador de la ayuda deja solo lo que coincide {r}')
  await cerrarTodo(pg)
  # se arma en vivo: algo nuevo registrado aparece al volver a abrirla
  await pg.evaluate('()=>{AYUDA_EXTRA.push({t:"🧪 Función de prueba",filas:[["zq-atajo","hace algo nuevo"]]});verTodosAtajos()}'); await pg.wait_for_timeout(300)
  t=await abierta(pg)
  check('Función de prueba' in t and 'zq-atajo' in t,f'[{W}] lo que se registra nuevo aparece solo en la ayuda')
  check('📅 Calendario' in t,f'[{W}] «Qué hay en cada módulo» lee las pestañas reales (incluye «📅 Calendario»)')
  await cerrarTodo(pg)
  # «⋯» y ＋ y «/ayuda»
  r=await pg.evaluate('()=>typeof HD_SEC!=="undefined"?HD_SEC.find(x=>x[0]==="btnAtajos"):null')
  check(r and 'Ayuda' in r[2],f'[{W}] «⋯» ofrece «Ayuda, atajos y funciones» {r}')
  r=await pg.evaluate('()=>typeof accionesFab==="function"?accionesFab().map(a=>a[1]):[]')
  check(any('Ayuda' in x for x in r),f'[{W}] el botón ＋ del celular ofrece la ayuda')
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const q=$("#iq");q.focus();q.value="/ayuda";q.dispatchEvent(new Event("input",{bubbles:true}))}')
  await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
  t=await abierta(pg)
  check('Comandos «/»' in t,f'[{W}] escribir «/ayuda» y Enter abre la ayuda')
  await cerrarTodo(pg)
  # también abre con un editor abierto (se muestra encima)
  await pg.evaluate('()=>{editarD(null,{tipo:"nota"});setTimeout(()=>verTodosAtajos(),200)}'); await pg.wait_for_timeout(700)
  r=await pg.evaluate('()=>({ay:!!($("#ayAt")&&$("#ayAt").open&&$("#ayAt").textContent.includes("Comandos «/»")),ed:$("#dlg").open})')
  check(r['ay'] and r['ed'],f'[{W}] con un editor abierto la ayuda se abre encima sin cerrarlo {r}')
  await cerrarTodo(pg)
correr(9049,c)
