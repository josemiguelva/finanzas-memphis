from base import *
# Tocar una persona mencionada (@[…]) desde Inicio abre su ficha en la Agenda (antes solo «brincaba»). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString(),h=hoyISO();S.fichas.push({id:"zm1",nombre:"Zacarías Prueba",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{grupo:"familia"}});
    S.diario.push({id:"dZM1",fecha:h,hora:"09:00",tipo:"nota",titulo:"",texto:"Paseo con @[Zacarías Prueba] al parque",etiquetas:[],adjuntos:[]});irModulo("ini");render()}'''); await pg.wait_for_timeout(600)
  ok=await pg.evaluate('!!document.querySelector("#view [data-men=\'persona|Zacarías Prueba\']")')
  check(ok,f'[{W}] la mención aparece como enlace en Inicio')
  await pg.evaluate('()=>document.querySelector("#view [data-men=\'persona|Zacarías Prueba\']").click()'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('MOD==="dia"&&TD.vista==="fichas"&&TD.ficha==="zm1"'),f'[{W}] al tocarla se abre la Agenda en la ficha de esa persona')
  check(await pg.evaluate('document.querySelector("#view").textContent.includes("Zacarías Prueba")'),f'[{W}] y se ve su ficha')
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>e.id!=="dZM1");S.fichas=S.fichas.filter(f=>f.id!=="zm1");TD.ficha="";TD.vista="";irModulo("ini")}')
correr(8936,c,(412,1280))
