from base import *
from poblar import poblar
async def c(pg,W):
  await poblar(pg)
  await pg.evaluate('()=>{TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(600)
  r=await pg.evaluate('(()=>{const ev=document.querySelector("#view .it.evento .ih>b .ic");const ch=[...document.querySelectorAll("#view .fchip .ic")].map(s=>[s.getAttribute("class"),getComputedStyle(s).color]);return [ev?ev.getAttribute("class")+"|"+getComputedStyle(ev).color:"",ch]})()')
  check('t-evento' in r[0],f'[{W}] el evento de la agenda muestra el ícono de evento {r[0]}')
  cols=set(c for _,c in r[1]); check(len(cols)>=3,f'[{W}] los filtros (Notas, Mis eventos, Salud, Finanzas…) con color por tipo {len(cols)}')
  await pg.evaluate('()=>{TD.vista="semana";render()}'); await pg.wait_for_timeout(400)
  n=await pg.evaluate('document.querySelectorAll("#view .mini .ic[class*=t-]").length'); check(n>=1,f'[{W}] la semana usa íconos de tipo ({n})')
  t=await pg.evaluate('[...document.querySelectorAll("#view .it .ih>b")].map(b=>b.textContent).join("|")')
  check('🏷' not in t,f'[{W}] ok')
correr(8857,c,(412,))
