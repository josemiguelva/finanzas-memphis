from base import *
# ✋ En pantallas táctiles, la pulsación larga no selecciona textos de la interfaz (evita «Tocar para buscar»);
# solo se puede seleccionar en texto editable (campos y editores de notas). En el PC (mouse) todo sigue seleccionable.
from playwright.async_api import Browser
_nc=Browser.new_context
async def _nc_tactil(self,**kw):
  if kw.get('viewport',{}).get('width',1280)<600: kw.update(has_touch=True,is_mobile=True)
  return await _nc(self,**kw)
Browser.new_context=_nc_tactil
async def c(pg,W):
  tactil=await pg.evaluate('matchMedia("(pointer:coarse)").matches')
  us=lambda sel: pg.evaluate(f'(()=>{{const e=document.querySelector({sel!r});return e?getComputedStyle(e).userSelect||getComputedStyle(e).webkitUserSelect:"(no está)"}})()')
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  b=await us('#view h1'); i=await us('#iq')
  if W<600:
    check(tactil,f'[{W}] la prueba simula una pantalla táctil')
    check(b=='none',f'[{W}] los textos de la interfaz no se seleccionan con pulsación larga ({b})')
    check(i in ('text','auto'),f'[{W}] el campo de escribir sí permite seleccionar ({i})')
    await pg.evaluate('''()=>{const d=document.createElement("div");d.className="mdv";d.id="tSel";d.textContent="texto de nota";document.body.appendChild(d)}''')
    m=await us('#tSel'); check(m=='none',f'[{W}] el texto de solo lectura (una nota al leerla) tampoco muestra el menú ({m})')
    await pg.evaluate('()=>{const t=document.createElement("textarea");t.id="tSel2";document.body.appendChild(t)}')
    x=await us('#tSel2'); check(x=='text',f'[{W}] el editor de una nota sí permite seleccionar y el menú del teléfono ({x})')
    t=await pg.evaluate('getComputedStyle(document.body).webkitTouchCallout||""'); check(t in ('none',''),f'[{W}] sin menú de pulsación larga sobre la interfaz')
    await pg.evaluate('()=>{const i=document.createElement("img");i.id="tImg";document.body.appendChild(i)}')
    f=await pg.evaluate('getComputedStyle(document.querySelector("#tImg")).webkitTouchCallout||""'); check(f in ('default',''),f'[{W}] las fotos conservan su menú para guardar o compartir ({f})')
  else:
    check(not tactil and b!='none',f'[{W}] en el PC todo sigue seleccionable ({b})')
correr(8985,c,(412,1280))
