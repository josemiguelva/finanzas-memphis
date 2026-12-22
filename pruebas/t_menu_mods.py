from base import *
async def c(pg,W):
  L=await pg.evaluate('[...document.querySelectorAll("#mods button[data-mod]")].map(b=>[b.dataset.mod,(b.querySelector(".ml")||{}).textContent||""])')
  check(all(t.strip() for m,t in L),f'[{W}] cada sección del menú tiene su nombre {L}')
  E=await pg.evaluate('[...document.querySelectorAll("#mods .mi")].filter(m=>m.dataset.emo&&/[a-z]{3}/i.test(m.dataset.emo)).length')
  check(E==0,f'[{W}] ningún nombre quedó guardado como ícono')
correr(8874,c,(1280,412))
