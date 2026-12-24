# 🕶 Discreto (fase 1): velo en todas partes, «Toca para ver», botón global, se oculta solo, se sincroniza, compatible.
import os, subprocess, tempfile, tarfile, io
import base
from base import *
REF=os.environ.get('DISC_REF','b942eae')
async def c(pg,W):
  await pg.evaluate('()=>{window.confirm=()=>true;irModulo("dia");render();editarD(null,{tipo:"nota"})}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#dscT")&&$("#dscT").getAttribute("aria-pressed")==="false"'),f'[{W}] el editor del Diario trae el interruptor 🕶')
  n=await pg.evaluate('''async()=>{dscMarcar();await new Promise(r=>setTimeout(r,50));const L=[];const ob=new MutationObserver(x=>L.push(...x));ob.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true});dscMarcar();const R=ob.takeRecords();ob.disconnect();return R.length}''')
  check(n==0,f'[{W}] una pasada repetida no cambia nada en pantalla (no alimenta bucles con otros observadores: {n} cambios)')
  await pg.fill('#deT','Secreto Z'); await pg.fill('#deX','texto secreto\n- [ ] tarea secreta Z')
  await pg.evaluate('()=>$("#dscT").click()')
  check('Discreta' in await pg.inner_text('#dscT'),f'[{W}] al tocarlo dice «🕶 Discreta»')
  await pg.evaluate('()=>document.querySelector("#dlgF button.p").click()'); await pg.wait_for_timeout(600)
  e=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.titulo==="Secreto Z");return e?[e.id,!!e.disc]:null})()')
  check(e and e[1],f'[{W}] se guarda marcada como discreta')
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  v=await pg.evaluate(f'(()=>{{const el=document.querySelector(\'[data-d="{e[0]}"]\');return el?[el.classList.contains("dsc-v"),getComputedStyle(el.querySelector("b")||el).color]:null}})()')
  check(v and v[0] and v[1] in ('rgba(0, 0, 0, 0)','transparent'),f'[{W}] en Inicio se ve borrosa {v}')
  n=await pg.evaluate('''async()=>{dscMarcar();await new Promise(r=>setTimeout(r,50));const L=[];const ob=new MutationObserver(x=>L.push(...x));ob.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true});dscMarcar();const R=ob.takeRecords();ob.disconnect();return R.length}''')
  check(n==0,f'[{W}] con elementos discretos en pantalla, una pasada repetida tampoco cambia nada ({n})')
  # tareas de la nota
  await pg.evaluate('()=>{irModulo("dia");TD.vista="tareas";render()}'); await pg.wait_for_timeout(500)
  t=await pg.evaluate(f'[...document.querySelectorAll(".dsc-v")].some(el=>el.innerText.includes("tarea secreta Z"))')
  check(t,f'[{W}] su tarea también sale borrosa en Tareas')
  # detalle con velo
  await pg.evaluate(f'()=>verD("{e[0]}")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!!$("#dlgB .dsc-velo")'),f'[{W}] el detalle muestra «Contenido discreto · Toca para ver»')
  check(await pg.evaluate('$("#dlgH").classList.contains("dsc-dlgh")'),f'[{W}] el título del detalle también queda borroso')
  await pg.evaluate('()=>$("#dlgB .dsc-velo").click()')
  check(await pg.evaluate('!$("#dlgB .dsc-velo")&&!$("#dlgB").classList.contains("dsc-dlg")'),f'[{W}] al tocar se ve esa nota')
  await pg.evaluate(f'()=>{{cerrar();verD("{e[0]}")}}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!$("#dlgB .dsc-velo")'),f'[{W}] al cerrarla y volver a abrirla queda oculta otra vez')
  await pg.evaluate('()=>cerrar()')
  # botón global
  check(await pg.evaluate('!!$("#btnDisc")'),f'[{W}] aparece el botón 🕶 en la barra de arriba')
  await pg.evaluate('()=>$("#btnDisc").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('document.body.classList.contains("dsc-ver")'),f'[{W}] el botón global revela todo lo discreto')
  await pg.evaluate(f'()=>verD("{e[0]}")'); await pg.wait_for_timeout(300)
  check(not await pg.evaluate('!!$("#dlgB .dsc-velo")'),f'[{W}] con el modo revelado el detalle se ve directo')
  await pg.evaluate('()=>cerrar()')
  await pg.evaluate('()=>{Object.defineProperty(document,"visibilityState",{value:"hidden",configurable:true});document.dispatchEvent(new Event("visibilitychange"));Object.defineProperty(document,"visibilityState",{value:"visible",configurable:true})}')
  check(not await pg.evaluate('document.body.classList.contains("dsc-ver")'),f'[{W}] al salir de la app se vuelve a ocultar')
  # quitar la marca
  await pg.evaluate(f'()=>{{verD("{e[0]}")}}'); await pg.wait_for_timeout(300); await pg.evaluate(f'()=>editarD("{e[0]}")'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('$("#dscT").getAttribute("aria-pressed")==="true"'),f'[{W}] al editarla el interruptor aparece activo')
  check(await pg.evaluate('!document.querySelector("#dlg .dsc-v")&&!$("#dlgH").classList.contains("dsc-dlgh")&&!$("#dlgB").classList.contains("dsc-dlg")'),f'[{W}] en el editor se ve todo, sin velo')
  await pg.evaluate('()=>{$("#dscT").click();document.querySelector("#dlgF button.p").click()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate(f'!S.diario.find(x=>x.id==="{e[0]}").disc') and await pg.evaluate(f'S.diario.find(x=>x.id==="{e[0]}").titulo')=='Secreto Z',f'[{W}] se puede quitar la marca sin cambiar nada más')
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(400)
  check(not await pg.evaluate(f'document.querySelector(\'[data-d="{e[0]}"]\')?.classList.contains("dsc-v")'),f'[{W}] sin la marca vuelve a verse normal')
  check(not await pg.evaluate('!!$("#btnDisc")'),f'[{W}] sin nada discreto no aparece el botón global')
  # Biblioteca
  await pg.evaluate('()=>{irModulo("bib");render();editarB(null,{tipo:"nota"})}'); await pg.wait_for_timeout(600)
  await pg.fill('#bT','Bib discreta Z'); await pg.fill('#bX','hola'); await pg.evaluate('()=>{$("#dscT").click();document.querySelector("#dlgF button.p").click()}'); await pg.wait_for_timeout(600)
  b=await pg.evaluate('(()=>{const x=S.biblio.find(y=>y.titulo==="Bib discreta Z");return x?[x.id,!!x.disc]:null})()')
  check(b and b[1],f'[{W}] una nota de la Biblioteca también se puede marcar')
  await pg.evaluate('()=>render()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate(f'[...document.querySelectorAll(\'[data-nu="{b[0]}"],[data-bvo="{b[0]}"],[data-b="{b[0]}"]\')].some(el=>el.classList.contains("dsc-v")||el.closest(".dsc-v"))'),f'[{W}] y se ve borrosa en la lista de la Biblioteca')
  # sincronización: sobrevive a recargar y la huella cambia con la marca
  r=await pg.evaluate(f'(()=>{{const m=migrar(structuredClone(S));const x=m.biblio.find(y=>y.id==="{b[0]}");const sin={{...x}};delete sin.disc;return [!!x.disc,huellaB(x)!==huellaB(sin)]}})()')
  check(r==[True,True],f'[{W}] la marca sobrevive a recargar y la sincronización la detecta como cambio {r}')
  h=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.titulo==="Secreto Z");const a=huellaD(e);const d={...e,disc:true};return !e.disc&&!a.includes("disc")&&huellaD(d)!==a})()')
  check(h,f'[{W}] las notas sin marca conservan su huella de siempre')
DATOS='''{diario:[{id:"dz9",tipo:"nota",titulo:"Discreta Z",texto:"x",fecha:"2026-12-22",creado:"2026-12-22T10:00:00.000Z",disc:true}]}'''
async def anterior(pg,W):
  r=await pg.evaluate('''()=>{const st=Object.assign(structuredClone(S),'''+DATOS+''');const m=migrar(st);return m.diario.find(x=>x.id==="dz9").disc}''')
  check(r is True,f'[{W}] la versión anterior publicada conserva la marca al cargar y guardar')
correr(8984,c,(412,1280))
tmp=tempfile.mkdtemp(prefix='memphis_ref_');data=subprocess.run(['git','archive',REF],cwd=base.ROOT,capture_output=True,check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
try: correr(8983,anterior,(412,))
except SystemExit: pass
base.ROOT=raiz
