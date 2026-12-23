from base import *
# Personas/Lugares debe cargar rápido con muchos datos y contar igual que usosFicha(). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate(r'''()=>{const ah="2026-12-01T10:00:00Z",N=["Ana","Beto","Caro","Dani","Eva"];
    for(let i=0;i<200;i++)S.fichas.push({id:"rp"+i,nombre:N[i%5]+" Rapida"+i,tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:normDatosP({grupo:["fam","ami",""][i%3]})});
    for(let i=0;i<80;i++)S.fichas.push({id:"rl"+i,nombre:"Lugar Rapido "+i,tipo:"lugar",alias:[],nota:"",creado:ah,editado:"",datos:{}});
    for(let i=0;i<1500;i++)S.diario.push({id:"rd"+i,tipo:"nota",titulo:"N"+i,texto:"con @["+N[i%5]+" Rapida"+(i%200)+"] en Lugar Rapido "+(i%80),fecha:"2026-11-0"+(1+i%9),hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:i%2?"":"Lugar Rapido "+(i%80),alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]});
    for(let i=0;i<3000;i++)S.mov.push({id:"rm"+i,fecha:"2026-11-"+String(1+i%28).padStart(2,"0"),cuenta:S.cuentas[0],desc:"X"+i,estab:i%4?"Tienda":"Lugar Rapido "+(i%80),concepto:i%6?"":"para "+N[i%5]+" Rapida"+(i%200),categoria:"",tipo:"Gasto débito",valor:1000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});changed()}''')
  for v in ("per","lug"):
    ms=await pg.evaluate(f'()=>{{const t=performance.now();irModulo("dia");TD.vista="fichas";TD.ficha="";TP.v="{v}";render();return performance.now()-t}}')
    check(ms<4000,f'[{W}] {"Personas" if v=="per" else "Lugares"} carga en {int(ms)} ms')
  dif=await pg.evaluate('(()=>{const m=indiceUsosF();let d=0;for(const f of S.fichas.filter(f=>/^r[pl]\\d+$/.test(f.id)&&+f.id.slice(2)%17===0)){const u=usosFicha(f);if(u.ent.length+u.mov.length!==(m.get(f.id)||0))d++}return d})()')
  check(dif==0,f'[{W}] los conteos coinciden con la ficha detallada ({dif} distintos)')
correr(8891,c,(412,))
