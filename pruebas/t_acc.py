from base import *
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("fin");render();localStorage.setItem("memphisPortada","")}'); await pg.wait_for_timeout(800)
  for ir,cond,nom in [("salud",'$("#dlg").open&&MOD==="sal"',"Salud abre formulario"),("compras",'MOD==="hog"',"Compras abre Hogar"),("notas",'MOD==="bib"',"Notas abre Biblioteca"),("gasto",'MOD==="fin"&&$("#dlg").open',"Gasto abre nuevo movimiento"),("tareas",'MOD==="bib"',"Tareas abre")]:
    await pg.goto(f'http://localhost:8817/index.html?ir={ir}'); await pg.wait_for_timeout(900)
    await pg.fill('#uK',PASS); await pg.click('#uOK'); await pg.wait_for_timeout(3500)
    check(await pg.evaluate(f'!!({cond})'),f'[{W}] {nom}')
    await pg.evaluate('()=>{if($("#dlg").open)cerrar();irModulo("fin");render()}'); await pg.wait_for_timeout(500)
correr(8817,c,(412,))
