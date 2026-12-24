from base import *
# 🔗 Editor universal · fase 2: «Relacionado con (n) ＋ Vincular» y selector con buscador, filtro por módulo,
# selección múltiple, Aplicar y Cancelar. Solo tipos de vínculo existentes. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO();S.diario=S.diario||[];S.biblio=S.biblio||[];S.proy=S.proy||[];S.vinculos=[];
    S.diario.push({...entradaDiario({titulo:"Revisión Z",texto:"",fecha:h,hora:"09:00"}),id:"rz1",tipo:"evento"});
    S.diario.push({...entradaDiario({titulo:"Otra entrada Z",texto:"",fecha:h}),id:"rz2"});
    S.diario.push({...entradaDiario({titulo:"Secreta Z",texto:"",fecha:h}),id:"rz3",priv:true});
    S.biblio.push({...(S.biblio[0]||{}),id:"rzb",tipo:"nota",titulo:"Resistencia Z",texto:"integrones",url:"",etiquetas:[],adjuntos:[],coleccion:"",creado:new Date().toISOString(),editado:"",versiones:[]});
    S.proy.push({...(S.proy[0]||{}),id:"rzp",nombre:"Genómica Z",corto:"",area:"",desc:""});changed();irModulo("dia");render();verD("rz1")}'''); await pg.wait_for_timeout(700)
  check('Relacionado con (0)' in await pg.inner_text('#relBox') and (await pg.inner_text('#vMas')).strip()=='＋ Vincular',f'[{W}] el panel dice «Relacionado con (0)» y «＋ Vincular»')
  await pg.evaluate('()=>$("#vMas").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#vSel").open') and 'Vincular este evento' in await pg.inner_text('#vSelH'),f'[{W}] abre el selector «Vincular este evento»')
  r=await pg.inner_text('#vSelR')
  check('Otra entrada Z' in r and 'Secreta' not in r,f'[{W}] sin texto muestra lo de fechas cercanas y nunca las privadas')
  await pg.fill('#vSelQ','z'); await pg.wait_for_timeout(150); r=await pg.inner_text('#vSelR')
  check('Resistencia Z' in r and 'Genómica Z' in r and 'Secreta' not in r,f'[{W}] busca en Biblioteca y Proyectos (sin privadas)')
  check('Biblioteca' in await pg.evaluate('[...document.querySelectorAll("#vSelR h4")].map(h=>h.textContent).join("|")'),f'[{W}] los resultados se agrupan por módulo')
  await pg.evaluate('()=>document.querySelector("#vSelM [data-vsm=\'p\']").click()'); await pg.wait_for_timeout(150); r=await pg.inner_text('#vSelR')
  check('Genómica Z' in r and 'Resistencia Z' not in r,f'[{W}] el filtro de módulo deja solo Proyectos')
  await pg.evaluate('()=>document.querySelector("#vSelM [data-vsm=\'\']").click()'); await pg.wait_for_timeout(150)
  # cancelar no guarda
  await pg.evaluate('()=>{document.querySelector("[data-vsk=\'b:rzb\']").click()}'); await pg.evaluate('()=>$("#vSelC").click()')
  check(not await pg.evaluate('$("#vSel").open') and await pg.evaluate('S.vinculos.length')==0,f'[{W}] Cancelar cierra sin vincular nada')
  # selección múltiple y aplicar
  await pg.evaluate('()=>$("#vMas").click()'); await pg.wait_for_timeout(200); await pg.fill('#vSelQ','z'); await pg.wait_for_timeout(150)
  await pg.evaluate('()=>{for(const k of ["b:rzb","p:rzp"])document.querySelector(`[data-vsk="${k}"]`).click()}')
  check('2 vínculos seleccionados' in await pg.inner_text('#vSelN'),f'[{W}] cuenta la selección')
  await pg.evaluate('()=>$("#vSelA").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('ligados("d:rz1").map(x=>x.key).sort().join()')=='b:rzb,p:rzp',f'[{W}] «Aplicar vínculos» crea los dos vínculos')
  t=await pg.inner_text('#relBox')
  check('Relacionado con (2)' in t and 'Biblioteca' in t and 'Proyectos' in t and 'Ver ›' in t,f'[{W}] cada relación muestra su módulo y «Ver ›»')
  check(await pg.evaluate('S.vinculos.every(v=>!("titulo" in v)&&!("texto" in v))'),f'[{W}] el vínculo no copia título ni texto')
  # desmarcar quita solo la relación
  await pg.evaluate('()=>$("#vMas").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('document.querySelector("[data-vsk=\'b:rzb\']").checked'),f'[{W}] lo ya vinculado aparece marcado')
  await pg.evaluate('()=>{document.querySelector("[data-vsk=\'b:rzb\']").click();$("#vSelA").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('ligados("d:rz1").map(x=>x.key).join()')=='p:rzp' and await pg.evaluate('!!S.biblio.find(x=>x.id==="rzb")'),f'[{W}] desmarcar quita el vínculo y la nota sigue existiendo')
  # desde la otra punta se ve igual
  await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('ligados("p:rzp").map(x=>x.key).join()')=='d:rz1',f'[{W}] la relación se ve desde ambos extremos')
  # en el editor de Notas
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";render();abrirNU("rzb")}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!document.querySelector("#nuRelW #relBox #vMas")'),f'[{W}] Notas usa el mismo panel con «＋ Vincular»')
  await pg.evaluate('()=>$("#nuRelW #vMas").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('$("#vSel").open') and 'Vincular esta nota' in await pg.inner_text('#vSelH'),f'[{W}] en Notas abre «Vincular esta nota»')
  await pg.evaluate('()=>$("#vSelX").click()')
correr(8996,c,(412,1280))
