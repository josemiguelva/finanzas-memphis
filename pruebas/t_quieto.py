from base import *
# 🔋 Con la app quieta, la página no cambia sola (antes la barra de módulos y los resúmenes del editor del Diario
# se redibujaban decenas de veces por segundo y gastaban batería). La barra sigue repartiendo los módulos en «Más».
CUENTA='''async()=>{await new Promise(r=>setTimeout(r,600));let n=0;const ob=new MutationObserver(L=>{n+=L.length});ob.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});await new Promise(r=>setTimeout(r,1200));ob.disconnect();return n}'''
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("ini");render()}')
  n=await pg.evaluate(CUENTA); check(n<=3,f'[{W}] Inicio quieto: la página no cambia sola ({n} cambios en 1,2 s)')
  await pg.evaluate('()=>{irModulo("dia");render();editarD(null,{tipo:"nota"})}')
  n=await pg.evaluate(CUENTA); check(n<=3,f'[{W}] editor del Diario quieto: no se redibuja solo ({n} cambios en 1,2 s)')
  await pg.evaluate('()=>cerrar()')
  r=await pg.evaluate('(()=>{const B=[...document.querySelectorAll("#mods button[data-mod]")].filter(b=>getComputedStyle(b).display!=="none"||b.classList.contains("sec"));return [B.filter(b=>b.classList.contains("sec")).length,!!$("#modsMas")&&!$("#modsMas").hidden]})()')
  if W<600: check(r[0]>0 and r[1],f'[{W}] la barra del celular sigue mandando módulos a «Más» {r}')
  # el resumen de una sección del editor sigue actualizándose cuando cambia algo
  await pg.evaluate('()=>{irModulo("dia");render();editarD(null,{tipo:"nota"})}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const l=$("#deL");l.value="Teusaquillo Z";l.dispatchEvent(new Event("input",{bubbles:true}));l.dispatchEvent(new Event("change",{bubbles:true}))}'); await pg.wait_for_timeout(500)
  check('Teusaquillo Z' in await pg.evaluate('(document.querySelector(\'.fx-sec[data-fx="contexto"] .fx-sr\')||{}).textContent||""'),f'[{W}] los resúmenes del editor se siguen actualizando al escribir')
  await pg.evaluate('()=>cerrar()')
correr(8976,c,(412,1280))
