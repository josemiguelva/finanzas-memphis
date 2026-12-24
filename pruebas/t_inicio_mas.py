from base import *
# Inicio: los accesos de «Más» con el mismo mosaico (ícono arriba, texto debajo), sin texto montado. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(700)
  await pg.evaluate('()=>{const w=document.querySelector(".iacc .vl-otros");if(w&&w.hidden)document.querySelector(".iacc .vl-mas").click()}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('''[...document.querySelectorAll(".iacc .vl-otros>.b")].map(b=>{const cs=getComputedStyle(b),s=b.querySelector("svg");const sr=s&&s.getBoundingClientRect(),tr=(()=>{const rg=document.createRange();const t=[...b.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(!t)return null;rg.selectNodeContents(t);return rg.getBoundingClientRect()})();
    return [b.textContent.trim(),cs.flexDirection,!sr||!tr||sr.bottom<=tr.top+1||sr.right<=tr.left+1]})''')
  check(len(r)>=2,f'[{W}] hay accesos en «Más» ({len(r)})')
  check(all(x[1]=='column' for x in r),f'[{W}] los accesos de «Más» usan el mosaico vertical')
  check(all(x[2] for x in r),f'[{W}] el texto no se monta sobre el ícono {r}')
correr(8995,c,(412,1280))
