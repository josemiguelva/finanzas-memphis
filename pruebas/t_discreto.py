# 🕶 Discreto: se ve el título con 🕶; el contenido no aparece hasta tocarlo. Se sincroniza y es compatible. Datos sintéticos.
import os, subprocess, tempfile, tarfile, io
import base
from base import *
REF=os.environ.get('DISC_REF','b942eae')
QUIETO='''async()=>{dscMarcar();await new Promise(r=>setTimeout(r,50));const ob=new MutationObserver(()=>{});ob.observe(document.documentElement,{subtree:true,childList:true,attributes:true});dscMarcar();const R=ob.takeRecords();ob.disconnect();return R.length}'''
async def c(pg,W):
  await pg.evaluate('()=>{window.confirm=()=>true;irModulo("dia");render();editarD(null,{tipo:"nota"})}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#dscT")&&$("#dscT").getAttribute("aria-pressed")==="false"&&$("#dscT").classList.contains("off")'),f'[{W}] el editor del Diario trae el botón 🕶, apagado')
  r=await pg.evaluate('(()=>{const b=$("#dscT");return [!!b.closest("#mkBar"),!!b.parentElement.querySelector("[data-mkb]"),b.classList.contains("mkb"),!!b.querySelector("svg")]})()')
  check(r==[True,True,True,True],f'[{W}] está junto a compartir y trabajo, con su mismo estilo y el ícono de gafas del paquete {r}')
  await pg.fill('#deT','Secreto Z'); await pg.fill('#deX','contenido muy reservado de prueba\n- [ ] tarea reservada de prueba')
  await pg.evaluate('()=>$("#dscT").click()'); check(await pg.evaluate('$("#dscT").getAttribute("aria-pressed")==="true"&&$("#dscT").classList.contains("on")'),f'[{W}] al tocarlo queda resaltado (activado)')
  r=await pg.evaluate('(()=>{const b=$("#dscT").getBoundingClientRect(),d=$("#dlg").getBoundingClientRect();return [Math.round(b.right),Math.round(Math.min(d.right,innerWidth))]})()')
  check(r[0]<=r[1],f'[{W}] el botón 🕶 cabe en la barra del editor (borde {r[0]} ≤ {r[1]})')
  check(await pg.evaluate('!document.querySelector("#dlg .dsc-x,#dlg .dsc-v")'),f'[{W}] en el editor se ve todo')
  await pg.evaluate('()=>document.querySelector("#dlgF button.p").click()'); await pg.wait_for_timeout(600)
  e=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.titulo==="Secreto Z");return e?[e.id,!!e.disc]:null})()')
  check(e and e[1],f'[{W}] se guarda marcada como discreta')
  # Diario (lista de notas) e Inicio: título sí, contenido no
  for vista,js in (('Diario','irModulo("dia");TD.vista="dia";render()'),('Inicio','irModulo("ini");render()')):
    await pg.evaluate(f'()=>{{{js}}}'); await pg.wait_for_timeout(500)
    t=await pg.inner_text('#view')
    check('contenido muy reservado' not in t and 'tarea reservada' not in t,f'[{W}] {vista}: el contenido no se ve')
    if vista=='Diario': check('Secreto Z' in t and await pg.evaluate(f'!!document.querySelector(\'.dsc-v[data-d="{e[0]}"],.dsc-v [data-d="{e[0]}"],[data-d="{e[0]}"].dsc-v\')||!!document.querySelector(".dsc-v")'),f'[{W}] Diario: se ve el título con la marca 🕶')
  # nota discreta SIN título (como la de la captura de JM): se ve la hora y las gafas, no el contenido
  await pg.evaluate('()=>{S.diario.push({...entradaDiario({titulo:"",texto:"recordatorio sin titulo muy reservado",fecha:hoyISO(),hora:"11:42"}),id:"dsin",disc:true});changed();irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const el=document.querySelector(\'[data-d="dsin"]\');if(!el)return null;return [el.classList.contains("dsc-v"),!!el.querySelector(".dsc-bd svg,.dsc-bd"),el.innerText.includes("reservado")]})()')
  check(r and r[0] and r[1] and not r[2],f'[{W}] una nota discreta sin título muestra las gafas y no el contenido {r}')
  check(await pg.evaluate(QUIETO)==0,f'[{W}] una pasada repetida no toca la página (sin bucles con otros observadores)')
  # Tareas: la tarea de la nota discreta no se lee
  await pg.evaluate('()=>{irModulo("dia");TD.vista="tareas";render()}'); await pg.wait_for_timeout(500)
  check('tarea reservada' not in await pg.inner_text('#view') and await pg.evaluate('!!document.querySelector(".dsc-v")'),f'[{W}] Tareas: la tarea de la nota discreta no se lee y lleva la marca')
  # detalle: título visible, contenido al tocar
  await pg.evaluate(f'()=>verD("{e[0]}")'); await pg.wait_for_timeout(400)
  check('Secreto Z' in await pg.inner_text('#dlgH'),f'[{W}] el detalle muestra el título')
  check(await pg.evaluate('!!$("#dlgB .dsc-velo")') and 'contenido muy reservado' not in await pg.inner_text('#dlgB'),f'[{W}] el contenido queda oculto con «Toca para ver»')
  v=await pg.inner_text('#dlgB .dsc-velo'); check('Toca para ver' in v and 'iscret' not in v and await pg.evaluate('!!$("#dlgB .dsc-velo svg")'),f'[{W}] el aviso muestra las gafas y «Toca para ver», sin la palabra «discreta» («{v.strip()}»)')
  await pg.evaluate('()=>$("#dlgB .dsc-velo").click()'); await pg.wait_for_timeout(200)
  check('contenido muy reservado' in await pg.inner_text('#dlgB'),f'[{W}] al tocar se ve el contenido')
  await pg.evaluate(f'()=>{{cerrar();verD("{e[0]}")}}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!$("#dlgB .dsc-velo")'),f'[{W}] al cerrarla y volver a abrirla queda oculto otra vez')
  # editar desde el detalle: todo visible y el interruptor activo; se puede quitar la marca
  await pg.evaluate(f'()=>editarD("{e[0]}")'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('$("#dscT").getAttribute("aria-pressed")==="true"&&!$("#dlgB").classList.contains("dsc-dlg")&&!$("#dlgB .dsc-velo")'),f'[{W}] al editarla se ve todo y el interruptor aparece activo')
  await pg.evaluate('()=>{$("#dscT").click();document.querySelector("#dlgF button.p").click()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate(f'!S.diario.find(x=>x.id==="{e[0]}").disc'),f'[{W}] se puede quitar la marca')
  await pg.evaluate('()=>{irModulo("dia");TD.vista="dia";render()}'); await pg.wait_for_timeout(400)
  check(not await pg.evaluate(f'!!document.querySelector(\'[data-d="{e[0]}"].dsc-v,[data-d="{e[0]}"] .dsc-x,[data-d="{e[0]}"] .dsc-bd\')') and 'contenido muy reservado' in await pg.inner_text('#view'),f'[{W}] sin la marca vuelve a verse todo')
  # Biblioteca
  await pg.evaluate('()=>{irModulo("bib");render();editarB(null,{tipo:"nota"})}'); await pg.wait_for_timeout(600)
  await pg.fill('#bT','Bib discreta Z'); await pg.fill('#bX','contenido reservado de biblioteca')
  await pg.evaluate('()=>{$("#dscT").click();document.querySelector("#dlgF button.p").click()}'); await pg.wait_for_timeout(600)
  b=await pg.evaluate('(()=>{const x=S.biblio.find(y=>y.titulo==="Bib discreta Z");return x?[x.id,!!x.disc]:null})()')
  check(b and b[1],f'[{W}] una nota de la Biblioteca también se puede marcar')
  await pg.evaluate('()=>render()'); await pg.wait_for_timeout(400); t=await pg.inner_text('#view')
  check('Bib discreta Z' in t and 'contenido reservado de biblioteca' not in t,f'[{W}] en la Biblioteca se ve el título y no el contenido')
  # sincronización
  r=await pg.evaluate(f'(()=>{{const m=migrar(structuredClone(S));const x=m.biblio.find(y=>y.id==="{b[0]}");const sin={{...x}};delete sin.disc;return [!!x.disc,huellaB(x)!==huellaB(sin)]}})()')
  check(r==[True,True],f'[{W}] la marca sobrevive a recargar y la sincronización la detecta como cambio {r}')
  h=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.titulo==="Secreto Z");const a=huellaD(e);return !e.disc&&!a.includes("disc")&&huellaD({...e,disc:true})!==a})()')
  check(h,f'[{W}] las notas sin marca conservan su huella de siempre')
DATOS='''{diario:[{id:"dz9",tipo:"nota",titulo:"Discreta Z",texto:"x",fecha:"2026-12-22",creado:"2026-12-22T10:00:00.000Z",disc:true}]}'''
async def anterior(pg,W):
  r=await pg.evaluate('''()=>{const st=Object.assign(structuredClone(S),'''+DATOS+''');const m=migrar(st);return m.diario.find(x=>x.id==="dz9").disc}''')
  check(r is True,f'[{W}] la versión anterior publicada conserva la marca al cargar y guardar')
correr(8984,c,(360,412,1280))
tmp=tempfile.mkdtemp(prefix='memphis_ref_');data=subprocess.run(['git','archive',REF],cwd=base.ROOT,capture_output=True,check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
try: correr(8983,anterior,(412,))
except SystemExit: pass
base.ROOT=raiz
