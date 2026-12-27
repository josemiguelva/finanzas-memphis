from base import *
# Ligar una palabra seleccionada con una persona sin borrarla (alias) y sugerencias de personas en las notas completas. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=(S.fichas||[]).filter(f=>!/^zl/.test(f.id));
    const P=(id,n,al,grupo)=>({id,nombre:n,tipo:"persona",alias:al||[],nota:"",datos:{grupo:grupo||"familia"},editado:ah});
    S.fichas.push(P("zl1","Fulano Perengano"),P("zl2","Camila Rojas",["Cami"]),P("zl3","Camila Pérez"),P("zl4","Mengano Zutano"),P("zl5","Perencejo Tal",[],"trabajo"));
    S.sugP={modo:"todas",si:[],no:[]};changed();irModulo("dia");editarD(null,{tipo:"nota"})}''')
  await pg.wait_for_timeout(500)
  async def sel(txt,w):
    await pg.evaluate(f'''()=>{{const X=$("#deX");X.value={txt!r};X.focus();const i=X.value.indexOf({w!r});X.setSelectionRange(i,i+{len(w)})}}''')
  # 1) seleccionar «Fulano» y escribir @
  await sel("Hoy almorcé con Fulano en casa","Fulano"); await pg.keyboard.type("@"); await pg.wait_for_timeout(300)
  it=await pg.evaluate('[...document.querySelectorAll("#atPop .ati")].map(e=>e.textContent)')
  check(await pg.evaluate('$("#deX").value')=="Hoy almorcé con Fulano en casa" and it and "Fulano Perengano" in it[0],f'[{W}] @ con «Fulano» seleccionado no borra la palabra y propone a Fulano Perengano {it[:3]}')
  await pg.evaluate('()=>document.querySelector("#atPop .ati[data-ai=\\"0\\"]").dispatchEvent(new MouseEvent("mousedown",{bubbles:true}))'); await pg.wait_for_timeout(300)
  v=await pg.evaluate('$("#deX").value'); al=await pg.evaluate('S.fichas.find(f=>f.id==="zl1").alias')
  check(v=="Hoy almorcé con @[Fulano] en casa" and al==["Fulano"],f'[{W}] queda @[Fulano] ligado y «Fulano» como alias ({v!r}, {al})')
  check(await pg.evaluate('fichaDe("Fulano","persona").id')=="zl1",f'[{W}] la mención @[Fulano] apunta a Fulano Perengano')
  # 2) la palabra ya es alias de otra persona: se ofrece el nombre completo (confirm aceptado)
  await sel("Llamé a Cami ayer","Cami")
  await pg.evaluate('()=>{arrobaSel($("#deX"))}'); await pg.wait_for_timeout(200)
  i=await pg.evaluate('AT.items.findIndex(x=>x.t==="Camila Pérez")')
  await pg.evaluate(f'()=>elegirAt({i})'); await pg.wait_for_timeout(300)
  v=await pg.evaluate('$("#deX").value')
  check(v=="Llamé a @[Camila Pérez] ayer" and await pg.evaluate('S.fichas.find(f=>f.id==="zl3").alias.length')==0,f'[{W}] «Cami» ya es de Camila Rojas: queda el nombre completo de Camila Pérez, sin robarle el alias ({v!r})')
  # 3) «Elegir otra persona…» cuando la palabra no se parece al nombre
  await sel("Reunión con el jefe","jefe"); await pg.evaluate('()=>{arrobaSel($("#deX"))}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>elegirAt(AT.items.findIndex(x=>x.lpTodas))'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>elegirAt(AT.items.findIndex(x=>x.t==="Perencejo Tal"))'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#deX").value')=="Reunión con el @[jefe]" and await pg.evaluate('fichaDe("jefe","persona").id')=="zl5",f'[{W}] «Elegir otra persona…» liga «jefe» a quien elijas')
  # 4) sin selección, @ sigue funcionando como siempre
  await pg.evaluate('()=>{const X=$("#deX");X.value="Hola ";X.focus();X.setSelectionRange(5,5)}'); await pg.keyboard.type("@Men"); await pg.wait_for_timeout(300)
  check(await pg.evaluate('[...document.querySelectorAll("#atPop .ati")].some(e=>e.textContent.includes("Mengano Zutano"))'),f'[{W}] @ sin selección sigue buscando como antes')
  await pg.keyboard.press("Escape")
  # 5) sugerencias bajo la nota
  await pg.evaluate('()=>{const X=$("#deX");X.value="Mañana veo a Mengano y a Camila";X.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(700)
  t=await pg.evaluate('($("#lpEd_deX")||{}).textContent||""')
  check('Mengano → Mengano Zutano' in t and '¿cuál?' in t and 'Camila Rojas' in t and 'Camila Pérez' in t,f'[{W}] la nota completa sugiere personas, y pregunta cuál cuando hay dos: {t!r}')
  await pg.evaluate('()=>document.querySelector("#lpEd_deX [data-lpf=zl4]").click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('$("#deX").value')=="Mañana veo a @[Mengano] y a Camila" and await pg.evaluate('S.fichas.find(f=>f.id==="zl4").alias')==["Mengano"],f'[{W}] tocar la sugerencia liga la palabra tal como está escrita')
  await pg.evaluate('()=>document.querySelector("#lpEd_deX [data-lpf=zl2]").click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('$("#deX").value')=="Mañana veo a @[Mengano] y a @[Camila Rojas]" and await pg.evaluate('S.fichas.find(f=>f.id==="zl2").alias')==["Cami"],f'[{W}] con dos Camilas queda el nombre completo de la elegida, sin alias nuevo')
  check(not await pg.evaluate('!!$("#lpEd_deX")'),f'[{W}] sin más sugerencias, los chips desaparecen')
  await pg.evaluate('()=>{const X=$("#deX");X.value="Café con Perencejo";X.dispatchEvent(new Event("input",{bubbles:true}))}'); await pg.wait_for_timeout(700)
  await pg.evaluate('()=>document.querySelector("#lpEd_deX [data-lpno]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.sugP.no.includes("zl5")&&!$("#lpEd_deX")'),f'[{W}] 🚫 deja de sugerir a esa persona')
  await pg.evaluate('()=>{cerrar();S.fichas=S.fichas.filter(f=>!/^zl/.test(f.id));S.sugP={modo:"cercanos",si:[],no:[]};changed();irModulo("ini")}')
correr(8939,c,(412,1280))
