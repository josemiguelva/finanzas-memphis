from base import *
# ⭐ sugerencias al elegir personas: recientes (2), fijas o ninguna; sin «familia» por defecto. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=S.fichas||[];for(const [i,n] of [["sa","Ana Sug"],["sb","Beto Sug"],["sc","Caro Sug"]])S.fichas.push({id:i,nombre:n,tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:normDatosP({})});
    try{localStorage.removeItem("memphisSugPer")}catch(e){};changed()}''')
  await pg.evaluate('()=>{irModulo("dia");TD.vista="fichas";TD.ficha="";TP.v="per";render()}'); await pg.wait_for_timeout(400)
  await pg.click('#pSug'); await pg.wait_for_timeout(300)
  await pg.check('#sgL input[value="sc"]'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('JSON.parse(localStorage.getItem("memphisSugPer")).modo')=='fijas',f'[{W}] marcar una persona elige «solo las que marque»')
  await pg.evaluate('()=>{irModulo("fin");editar(null)}'); await pg.wait_for_timeout(800)
  ids=await pg.evaluate('[...document.querySelectorAll("#ps4M .ps4f:not(.ps4s) [data-ps]")].map(b=>b.dataset.ps)')
  check(ids==['sc'],f'[{W}] solo sugiere la persona fija ({ids})')
  await pg.evaluate('()=>{cerrar();localStorage.setItem("memphisSugPer",JSON.stringify({modo:"ninguna",fijas:[]}));editar(null)}'); await pg.wait_for_timeout(800)
  check(await pg.locator('#ps4M .ps4f:not(.ps4s) [data-ps]').count()==0 and await pg.locator('#ps4M .ps4q').count()==1,f'[{W}] «no sugerir a nadie» deja solo el buscador')
  await pg.evaluate('cerrar()')
correr(8892,c,(412,))
