from base import *
# Quién se sugiere al escribir sin @: familia y amigos por defecto, excepciones por persona, 🚫 en la etiqueta, @ siempre. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();const mk=(id,n,d)=>({id,nombre:n,tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:d||{}});
    S.fichas=(S.fichas||[]).filter(f=>!/^zs/.test(f.id));delete S.sugP;
    S.fichas.push(mk("zs1","Teodoro Casa",{grupo:"familia cercana"}),mk("zs2","Teodoro Oficina",{grupo:"trabajo"}),mk("zs3","Ulises Sinmas",{}),mk("zs4","Vicenta Hogar",{rel:"hija"}),mk("zs5","Wenceslao Amigo",{grupo:"amigos"}));
    irModulo("ini");render()}'''); await pg.wait_for_timeout(300)
  g=lambda t: pg.evaluate('(t)=>{const o=interpretar(t);return o.perG.map(g=>g.k+"="+g.fichas.map(f=>f.id).join("/"))}',t)
  r=await g("paseo con teodoro vicenta wenceslao y ulises")
  check("teodoro=zs1" in r,f'[{W}] «teodoro» es solo el de la familia, sin preguntar por el colega {r}')
  check("vicenta=zs4" in r and "wenceslao=zs5" in r,f'[{W}] sugiere a quien tiene relación familiar escrita y a los amigos {r}')
  check(not any(x.startswith("ulises") for x in r),f'[{W}] no sugiere a quien no es familia ni amigo {r}')
  check(await pg.evaluate('!(interpretar("paseo con teodoro vicenta wenceslao y ulises").quien||[]).some(q=>/ulises/i.test(q.w))'),f'[{W}] y tampoco pregunta «¿quién es ulises?» (ya lo conoce)')
  r=await g("reunión con @ulises y @[Teodoro Oficina]")
  check(any(x.startswith("ulises=zs3") for x in r) and any("zs2" in x for x in r),f'[{W}] con @ se puede nombrar a cualquiera {r}')
  await pg.evaluate('()=>{S.sugP={modo:"todas",si:[],no:[]}}')
  r=await g("paseo con teodoro")
  check("teodoro=zs1/zs2" in r,f'[{W}] con «Todas» vuelve a ofrecer los dos Teodoro {r}')
  await pg.evaluate('()=>{S.sugP={modo:"cercanos",si:["zs3"],no:["zs5"]}}')
  r=await g("con ulises y wenceslao")
  check(any(x.startswith("ulises") for x in r) and not any(x.startswith("wenceslao") for x in r),f'[{W}] excepciones por persona: «Siempre» y «Solo con @» {r}')
  # 🚫 en la etiqueta
  await pg.evaluate('()=>{S.sugP={modo:"cercanos",si:[],no:[]};$("#iq").value="paseo con vicenta";previewI()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>document.querySelector("[data-pern=zs4]").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.sugP.no.includes("zs4")&&!document.querySelector("[data-pern=zs4]")'),f'[{W}] 🚫 deja de sugerir a esa persona')
  # tarjeta en Ajustes
  await pg.evaluate('()=>{$("#iq").value="";previewI();irModulo("aj");render()}'); await pg.wait_for_timeout(2500)
  check(await pg.evaluate('!!$("#sugPCard")&&$("#sugPCard").closest(".aj2s").id==="aj2-ayu"&&$("#sugPM").value==="cercanos"'),f'[{W}] el ajuste está en Ayudas automáticas con «Familia y amigos»')
  await pg.evaluate('()=>{const m=$("#sugPM");m.value="todas";m.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.sugP.modo==="todas"&&!!$("#sugPCard")&&$("#sugPM").value==="todas"'),f'[{W}] cambiarlo se guarda y la tarjeta se actualiza')
  # migración
  check(await pg.evaluate('(()=>{const st={sugP:{modo:"raro",si:["ok-1","<x>"],no:"x"}};for(const f of MIGRAR_EXTRA)try{f(st)}catch(e){};return JSON.stringify(st.sugP)})()')=='{"modo":"cercanos","si":["ok-1"],"no":[]}',f'[{W}] el ajuste se valida al cargar')
  await pg.evaluate('()=>{S.fichas=S.fichas.filter(f=>!/^zs/.test(f.id));delete S.sugP;irModulo("ini");render()}')
correr(8937,c,(412,))
