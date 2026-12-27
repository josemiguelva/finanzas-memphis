from base import *
# Sistema común (mesa.js): en computador, la barra de pestañas ORIGINAL de cada módulo se presenta como lateral
# vertical (mismo elemento, mismos manejadores); en celular no cambia. Navegar no altera los datos. Datos sintéticos.
NAV={"fin":"#tabs","dia":"#tabsD","sal":"#tabsS","hog":"#tabsH","proy":"#tabsP","cur":"#tabsC"}
# «mig» y «ultimaEdicion» los cambia la app sola al visitar un módulo (migración única), con o sin este lateral
FOTO='()=>JSON.stringify(Object.keys(S).filter(k=>!["dbx","_cfgT","_cfgH","mig","ultimaEdicion"].includes(k)).sort().map(k=>[k,S[k]]))'
async def c(pg,W):
  pc=W>=900
  await pg.evaluate('()=>{try{localStorage.removeItem("memphisShellMods")}catch(e){}MSH.on=true}')
  f0=await pg.evaluate(FOTO)
  for m,sel in NAV.items():
    await pg.evaluate('(m)=>{irModulo(m);render()}',m); await pg.wait_for_timeout(500)
    st=await pg.evaluate('(s)=>{const n=$(s);const c=getComputedStyle(n);return{lat:n.classList.contains("mshNav"),dir:c.flexDirection,pos:c.position,vis:!n.hidden&&c.display!=="none",n:n.querySelectorAll("button").length}}',sel)
    if pc: check(st['lat'] and st['dir']=='column' and st['pos']=='fixed' and st['vis'],f'[{W}] {m}: sus pestañas originales forman el lateral {st}')
    else:
      check(await pg.evaluate('(s)=>!!$("#mshBar")&&getComputedStyle($("#mshBar")).display!=="none"&&getComputedStyle($(s)).visibility==="hidden"',sel),f'[{W}] {m}: en celular, «☰ Sección» arriba y las pestañas guardadas en el cajón')
      await pg.click('#mshMenu'); await pg.wait_for_timeout(300)
      check(await pg.evaluate('(s)=>document.body.classList.contains("mshAb")&&getComputedStyle($(s)).visibility==="visible"&&getComputedStyle($(s)).flexDirection==="column"',sel),f'[{W}] {m}: ☰ abre el cajón con las pestañas')
    # la segunda pestaña se abre con su mismo botón y manejador
    ok=await pg.evaluate('''(s)=>{const B=[...$(s).querySelectorAll("button")].filter(b=>!b.classList.contains("mshVolver")&&!b.classList.contains("mshLat")&&!b.hidden&&b.offsetParent);const b=B[1];if(!b)return true;b.click();return b.classList.contains("on")||!!document.querySelector(s+" button.on")}''',sel)
    await pg.wait_for_timeout(300)
    check(ok,f'[{W}] {m}: pulsar una pestaña del lateral la abre')
    if not pc: check(await pg.evaluate('!document.body.classList.contains("mshAb")'),f'[{W}] {m}: elegir una pestaña cierra el cajón')
    check(await pg.evaluate('(()=>{const a=[...document.querySelectorAll("[id]")].map(e=>e.id);return a.length===new Set(a).size})()'),f'[{W}] {m}: sin ids duplicados')
  if pc:
    await pg.evaluate('()=>{irModulo("dia");render()}'); await pg.wait_for_timeout(300)
    await pg.evaluate('()=>document.querySelector("#tabsD .mshVolver").click()'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('!document.body.classList.contains("msh")&&getComputedStyle($("#tabsD")).position!=="fixed"&&localStorage.getItem("memphisShellMods")==="0"'),f'[{W}] «Barra horizontal» vuelve a las pestañas arriba (preferencia local)')
    await pg.evaluate('()=>document.querySelector("#tabsD .mshLat").click()'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('document.body.classList.contains("msh")&&getComputedStyle($("#tabsD")).position==="fixed"'),f'[{W}] «Lateral» lo devuelve')
  await pg.evaluate('()=>{irModulo("bib");render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.body.classList.contains("msh")&&!document.querySelector(".mshNav")'),f'[{W}] la Biblioteca usa su propio lateral, sin el de otro módulo')
  check(await pg.evaluate(FOTO)==f0,f'[{W}] recorrer los módulos no cambia ningún dato')
  await pg.evaluate('()=>irModulo("ini")')
correr(8966,c,(1280,412))
