from base import *
# ⌨️ Celular: la barra sobre el teclado solo con el teclado abierto (no tapa la barra de abajo ni el ＋); los editores
# empiezan con ~3 líneas y crecen solos; arrastrar la esquina deja ese tamaño como mínimo. Teclado simulado.
TECLADO='''(abierto)=>{const real=window.__vvReal||(window.__vvReal=window.visualViewport);const h=abierto?innerHeight-320:innerHeight;
  const f=new EventTarget();Object.defineProperty(f,"height",{get:()=>h});Object.defineProperty(f,"offsetTop",{get:()=>0});Object.defineProperty(f,"width",{get:()=>innerWidth});
  Object.defineProperty(window,"visualViewport",{configurable:true,get:()=>f});TEC.base=innerHeight;tecMedir()}'''
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";render();const x=(S.biblio||[]).find(y=>y.tipo==="nota");abrirNU(x.id)}'); await pg.wait_for_timeout(700)
  await pg.evaluate('()=>{const X=$("#nuX");X.value="";X.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(150)
  h0=await pg.evaluate('$("#nuX").getBoundingClientRect().height')
  check(h0<150,f'[{W}] Notas: el editor vacío empieza pequeño (~3 líneas: {round(h0)} px)')
  await pg.evaluate('()=>{const X=$("#nuX");X.value=Array.from({length:30},(_,i)=>"línea "+i).join("\\n");X.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(150)
  h1=await pg.evaluate('$("#nuX").getBoundingClientRect().height')
  check(h1>h0*3,f'[{W}] Notas: crece solo con el texto ({round(h0)} → {round(h1)} px)')
  check(await pg.evaluate('getComputedStyle($("#nuX")).resize')=='vertical',f'[{W}] Notas: la esquina se puede arrastrar')
  await pg.evaluate('()=>{const X=$("#nuX");X.value="corto";X.dispatchEvent(new Event("input",{bubbles:true}));X.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));X.style.height="380px"}'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('(()=>{const X=$("#nuX");const a=X.getBoundingClientRect().height;X.value=Array.from({length:40},(_,i)=>"x "+i).join("\\n");X.dispatchEvent(new Event("input",{bubbles:true}));return [Math.round(a),Math.round(X.getBoundingClientRect().height)]})()')
  check(r[0]>=370 and r[1]>r[0]+100,f'[{W}] Notas: tras arrastrar a 380 px queda ese mínimo y sigue creciendo {r}')
  if W<600:
    await pg.evaluate('()=>{$("#nuX").focus()}'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('!!$("#kbBar")'),f'[{W}] al enfocar el editor se prepara la barra del teclado')
    check(await pg.evaluate('!$("#kbBar")||getComputedStyle($("#kbBar")).display==="none"'),f'[{W}] con el teclado cerrado la barra no se ve (no tapa la barra de abajo ni el ＋)')
    await pg.evaluate(TECLADO,True); await pg.wait_for_timeout(100)
    check(await pg.evaluate('document.body.classList.contains("kb-abierto")&&getComputedStyle($("#kbBar")).display!=="none"'),f'[{W}] con el teclado abierto la barra aparece')
    check(await pg.evaluate('parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--kbh"))>0'),f'[{W}] y la página deja su espacio abajo')
    await pg.evaluate(TECLADO,False); await pg.wait_for_timeout(100)
    check(await pg.evaluate('!document.body.classList.contains("kb-abierto")&&getComputedStyle($("#kbBar")).display==="none"'),f'[{W}] al cerrar el teclado (aunque el campo siga enfocado) la barra se va')
    # Inicio: la barra de Fecha/Hora/De–a… (#kbCtx) de la caja de anotar
    await pg.evaluate('()=>{vaciarNU&&vaciarNU();cerrar&&cerrar();irModulo("ini");render()}'); await pg.wait_for_timeout(500)
    await pg.evaluate('()=>{$("#iq").focus()}'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('!!$("#kbCtx")&&getComputedStyle($("#kbCtx")).display==="none"'),f'[{W}] Inicio: con el teclado cerrado la barra Fecha/Hora/Tarea… no tapa la barra de abajo')
    await pg.evaluate(TECLADO,True); await pg.wait_for_timeout(100)
    check(await pg.evaluate('getComputedStyle($("#kbCtx")).display!=="none"&&parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--kbh"))>0'),f'[{W}] Inicio: con el teclado abierto la barra aparece y deja su espacio')
    await pg.evaluate(TECLADO,False); await pg.wait_for_timeout(100)
    check(await pg.evaluate('getComputedStyle($("#kbCtx")).display==="none"'),f'[{W}] Inicio: al cerrar el teclado con «atrás» la barra se va')
    await pg.evaluate('()=>{$("#iq").blur()}'); await pg.wait_for_timeout(400)
  # Diario
  await pg.evaluate('()=>{vaciarNU&&vaciarNU();irModulo("dia");render();editarD(null,{tipo:"nota"})}'); await pg.wait_for_timeout(700)
  h0=await pg.evaluate('$("#deX").getBoundingClientRect().height')
  await pg.evaluate('()=>{const X=$("#deX");X.value=Array.from({length:25},(_,i)=>"línea "+i).join("\\n");X.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(150)
  h1=await pg.evaluate('$("#deX").getBoundingClientRect().height')
  check(h0<150 and h1>h0*3,f'[{W}] Diario: empieza pequeño y crece con el texto ({round(h0)} → {round(h1)} px)')
  await pg.evaluate('()=>cerrar()')
correr(8972,c,(412,1280))
