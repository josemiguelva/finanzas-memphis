# Las filas de opciones de arriba de los editores (tipos de Salud, Nota/Evento, etc.) nunca quedan tapadas ni
# aplastadas: al abrir, al escribir, al desplegar secciones y al desplazarse. Causa de fondo (dic 2026): en la columna
# flexible del editor, «.seg{flex:1}» les daba altura base 0. Solo datos sintéticos.
from base import *

VIS='''()=>{const B=$("#dlgB");if(!B)return {err:"sin editor"};const L=[...B.querySelectorAll(".seg")].filter(s=>s.offsetParent).slice(0,1);return L.map(s=>{const b=s.getBoundingClientRect(),bb=B.getBoundingClientRect();
  const btn=[...s.querySelectorAll("button")].find(x=>{const r=x.getBoundingClientRect();return r.left>=b.left&&r.right<=b.right})||s.querySelector("button");const r=btn?btn.getBoundingClientRect():b;
  const en=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {h:Math.round(b.height),hb:Math.round(r.height),dentro:r.top>=bb.top-1&&r.bottom<=bb.bottom+1,libre:!!(en&&s.contains(en))}})}'''

async def revisa(pg,W,nom,abrir,despl=False):
  await pg.evaluate('()=>{try{cerrar()}catch(e){}}'); await pg.wait_for_timeout(150)
  await pg.evaluate(abrir); await pg.wait_for_timeout(500)
  r=await pg.evaluate(VIS)
  check(isinstance(r,list) and len(r)>0 and all(x['h']>=30 and x['hb']>=28 and x['dentro'] and x['libre'] for x in r),f'[{W}] {nom}: la fila de arriba se ve completa al abrir {r}')
  # escribir en el título y desplegar todas las secciones
  await pg.evaluate('()=>{const t=$("#dlgB input:not([type=hidden]):not([type=date]):not([type=time])");if(t){t.focus();t.value="Prueba";t.dispatchEvent(new Event("input",{bubbles:true}))}$("#dlgB").querySelectorAll("details").forEach(d=>d.open=true);$("#dlgB").scrollTop=0}')
  await pg.wait_for_timeout(300)
  r=await pg.evaluate(VIS)
  check(all(x['h']>=30 and x['libre'] for x in r),f'[{W}] {nom}: sigue visible tras escribir y desplegar {r}')
  if despl:
    await pg.evaluate('()=>{$("#dlgB").scrollTop=400}'); await pg.wait_for_timeout(250)
    r=await pg.evaluate(VIS)
    check(all(x['h']>=30 and x['dentro'] and x['libre'] for x in r),f'[{W}] {nom}: la fila queda fija arriba al desplazarse {r}')

async def c(pg,W):
  await revisa(pg,W,'Salud (nuevo)','()=>editarS(null,{tipo:"cita"})',True)
  await revisa(pg,W,'Salud desde el calendario','()=>{calAbrir("sal");setTimeout(()=>$("#dNota").click(),200)}',True)
  await pg.evaluate('()=>{try{cerrar()}catch(e){}calSalir()}')
  await revisa(pg,W,'Nota/Evento','()=>editarD(null,{tipo:"evento",fecha:hoyISO()})')
  for nom,ab in [('Hogar','()=>editarHo(null,{fecha:hoyISO()})'),('Movimiento','()=>editar(null)')]:
    ok=await pg.evaluate(ab.replace('()=>','()=>{try{')+'}catch(e){return false}return true}')
    await pg.wait_for_timeout(400)
    n=await pg.evaluate('()=>[...($("#dlgB")||document).querySelectorAll(".seg")].filter(s=>s.offsetParent).length')
    if ok and n: await revisa(pg,W,nom,ab)
  await pg.evaluate('()=>{try{cerrar()}catch(e){}}')
correr(9035,c)
