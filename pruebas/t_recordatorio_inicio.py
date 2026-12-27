from base import *
import json
# Recordatorios al escribir «recuérdame / avísame en…»: Inicio (nota y tarea), solo hora, texto limpio, nota rápida y audio rápido. Datos sintéticos (hoy 2026-12-22 10:00).
CASOS=[("llamar a la coordinadora, avísame en 2 horas","2026-12-22","12:00","Llamar a la coordinadora"),
       ("recuérdame mañana pagar el agua","2026-12-23","","Pagar el agua"),
       ("avísame en 30 minutos que saque la ropa","2026-12-22","10:30","Saque la ropa"),
       ("recuérdame a las 5 pm llamar al banco","2026-12-22","17:00","Llamar al banco"),
       ("recuérdame a las 8 am revisar el correo","2026-12-23","08:00","Revisar el correo"),
       ("Recuérdame dentro de 2 horas tomar la pastilla","2026-12-22","12:00","Tomar la pastilla")]
async def ruta(route):
  h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
  if route.request.method=="OPTIONS": return await route.fulfill(status=204,headers=h)
  if '/transcribir' in route.request.url: return await route.fulfill(status=200,content_type='application/json',body=json.dumps({"text":"recuérdame mañana enviar el correo a la coordinadora"}),headers=h)
  await route.fulfill(status=400,body="no",headers=h)
async def c(pg,W):
  for f,fe,ho,tx in CASOS:
    r=await pg.evaluate('''(f)=>{irModulo("ini");const q=$("#iq");q.value=f;q.dispatchEvent(new Event("input",{bubbles:true}));const n=S.diario.length;guardarI();const e=S.diario.length>n?S.diario[S.diario.length-1]:null;
      return e?{recs:e.recs||[],f:e.fecha,h:e.hora,av:listaAvisos().some(a=>a.id.startsWith("k"+e.id.replace(/[^\\w-]/g,"_")))}:null}''',f)
    rc=r and r['recs'][0] if r and r['recs'] else None
    check(rc and rc['fecha']==fe and rc['hora']==ho and rc['txt']==tx,f'[{W}] «{f}» → ⏰ {fe} {ho} «{tx}» ({rc})')
    check(r and r['f']=='2026-12-22' and r['h']=='10:00',f'[{W}] la nota queda con la hora en que la escribiste, no la del aviso ({r and (r["f"],r["h"])})')
    if ho: check(r and r['av'],f'[{W}] el recordatorio entra en la lista de avisos que se envían al teléfono')
  # nota rápida (nota.html) con «avísame en 1 hora»
  await pg.evaluate('''async()=>{const obj={texto:"Sacar la basura, avísame en 1 hora",dest:"bandeja",t:Date.now()};await capPut({id:"zrn1",estado:"lista",t:obj.t,act:Date.now(),...(await capCifrar(obj,null))});await recogerNotas()}''')
  await pg.wait_for_timeout(1500)
  r=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.id==="zrn1");return e?e.recs:null})()')
  check(r and r[0]['hora']=='11:00' and r[0]['txt']=='Sacar la basura',f'[{W}] la nota rápida con «avísame en 1 hora» queda en la Agenda con su recordatorio ({r})')
  # audio rápido: lo dicho «recuérdame mañana…» crea el recordatorio al transcribir
  await pg.context.route('https://memphis-rec.workers.dev/**',ruta)
  await pg.evaluate('''async()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://memphis-rec.workers.dev",clave:"clave-de-prueba-123456789"});S.ia={on:true,excl:["sal"]};localStorage.removeItem("memphisTrPend");
    const bytes=new Uint8Array(3000).map((_,i)=>i%251),obj={tipo:"audio",dest:"diario",t:Date.now(),dur:4,mime:"audio/webm",texto:""};await capPut({id:"zra1",estado:"lista",t:obj.t,act:Date.now(),...(await capCifrar(obj,bytes))});await recogerNotas()}''')
  await pg.wait_for_timeout(3000)
  r=await pg.evaluate('(()=>{const e=S.diario.find(x=>x.id==="zra1");return e?e.recs:null})()')
  check(r and r[0]['fecha']=='2026-12-23' and 'correo a la coordinadora' in r[0]['txt'],f'[{W}] el audio que dice «recuérdame mañana…» queda con su recordatorio al transcribirse ({r})')
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>!/^zr/.test(e.id));localStorage.removeItem("memphisTrPend");changed()}')
correr(8954,c,(412,))
