from base import *
# Personas repetidas: fichas parecidas o con el mismo contacto, y perfiles de salud con nombre parecido. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=(S.fichas||[]).filter(f=>!/^zz/.test(f.id));
    S.fichas.push({id:"zzA1",nombre:"Ximena Prueba Sintetica",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}},
                 {id:"zzA2",nombre:"Ximena",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}},
                 {id:"zzB1",nombre:"Tomás Uno",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{tel:["+57 300 111 2233"]}},
                 {id:"zzB2",nombre:"Tito Ficticio",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{tel:["3001112233"]}},
                 {id:"zzC1",nombre:"Valeria Inventada",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}});
    S.perfilesSalud=(S.perfilesSalud||[]).filter(p=>!/^zz/.test(p.id));S.perfilesSalud.push({id:"zzP1",nombre:"Valeria"});S.noDupP=[];}''')
  R=await pg.evaluate('posiblesRepetidos().map(([a,b])=>[a.id,b.id].sort().join("|"))')
  check("zzA1|zzA2" in R,f'[{W}] detecta «Ximena» ↔ «Ximena Prueba Sintetica»')
  check("zzB1|zzB2" in R,f'[{W}] detecta dos fichas con el mismo teléfono aunque el nombre no se parezca')
  Q=await pg.evaluate('perfilesParecidos().map(([f,p])=>f.id+"|"+p.id)')
  check("zzC1|zzP1" in Q,f'[{W}] detecta el perfil de salud «Valeria» parecido a la ficha «Valeria Inventada»')
  h=await pg.evaluate('repetidosHtml()')
  check('Parecen la misma persona' in h and 'data-pal="zzC1"' in h,f'[{W}] el aviso muestra los pares con Unir / Es la misma / No son')
  # «Es la misma» para el perfil de salud: queda como otro nombre, sin borrar
  await pg.evaluate('()=>{window.confirm=()=>true;const d=document.createElement("div");d.innerHTML=repetidosHtml();document.body.appendChild(d);d.querySelector("[data-pal=zzC1]").click();d.remove()}')
  check(await pg.evaluate('S.fichas.find(f=>f.id==="zzC1").alias.includes("Valeria")&&S.perfilesSalud.some(p=>p.id==="zzP1")'),f'[{W}] «Es la misma» deja «Valeria» como otro nombre y no borra el perfil')
  check(await pg.evaluate('fichaDe("Valeria","persona").id')=="zzC1",f'[{W}] «@Valeria» ahora lleva a la ficha completa')
  # Unir dos fichas
  await pg.evaluate('()=>{const d=document.createElement("div");d.innerHTML=repetidosHtml();document.body.appendChild(d);d.querySelector("[data-pun=\'zzA1|zzA2\']").click();d.remove()}')
  check(await pg.evaluate('!S.fichas.some(f=>f.id==="zzA2")&&S.fichas.find(f=>f.id==="zzA1").alias.includes("Ximena")'),f'[{W}] «Unir» deja una sola ficha y el otro nombre como apodo')
  # «No son» se recuerda
  await pg.evaluate('()=>{const d=document.createElement("div");d.innerHTML=repetidosHtml();document.body.appendChild(d);d.querySelector("[data-pno=\'zzB1|zzB2\']").click();d.remove()}')
  check(await pg.evaluate('!posiblesRepetidos().some(([a,b])=>[a.id,b.id].sort().join("|")==="zzB1|zzB2")'),f'[{W}] «No son» no vuelve a preguntar por ese par')
  await pg.evaluate('()=>{S.fichas=S.fichas.filter(f=>!/^zz/.test(f.id));S.perfilesSalud=S.perfilesSalud.filter(p=>!/^zz/.test(p.id));S.noDupP=[]}')
correr(8947,c,(412,))
