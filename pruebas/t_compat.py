from base import *
async def c(pg,W):
  # 1) campos desconocidos se conservan, limpios
  r=await pg.evaluate('''()=>{const st={mov:[{id:"m1",fecha:"2026-12-01",cuenta:"Efectivo",tipo:"Gasto débito",valor:1000,nuevoCampo:"hola",obj:{a:1,b:[1,2,{c:"x"}],"__proto__":{malo:1}},fn:"<img src=x onerror=alert(1)>",enorme:"x".repeat(30000)}],
     diario:[{id:"d1",tipo:"nota",fecha:"2026-12-01",titulo:"t",texto:"",padre:"id inválido con espacios",campoNuevoD:{v:2}}],hogar:[{id:"h1",titulo:"Arreglo",fecha:"2026-12-01",extraHo:[1,2,3]}]};
     const o=migrar(JSON.parse(JSON.stringify(st)));return {m:o.mov[0],d:o.diario[0],h:(o.hogar||[])[0],ver:o.compatVer}}''')
  m=r['m']; check(m.get('nuevoCampo')=='hola' and m.get('obj',{}).get('b')==[1,2,{'c':'x'}],f'[{W}] un campo nuevo en un movimiento se conserva')
  check('malo' not in json.dumps(m.get('obj',{})),f'[{W}] claves peligrosas se descartan')
  check(len(m.get('enorme',''))<=20000,f'[{W}] textos enormes se recortan')
  check(r['d'].get('campoNuevoD')=={'v':2} and 'padre' not in r['d'],f'[{W}] Diario conserva lo nuevo y sigue descartando lo inválido conocido')
  check(r['h'] and r['h'].get('extraHo')==[1,2,3],f'[{W}] Hogar conserva lo nuevo')
  check(r['ver']==3,f'[{W}] los datos quedan marcados con su versión de compatibilidad (3 desde los vínculos de Hogar y Bodega)')
  # 2) los datos normales salen idénticos (salvo la marca de versión)
  same=await pg.evaluate('''()=>{const raw=JSON.parse(JSON.stringify(S));const a=migrar(JSON.parse(JSON.stringify(raw)));delete a.compatVer;
     const b=COMPAT.base(JSON.parse(JSON.stringify(raw)));delete b.compatVer;const quita=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==="creado"&&false?undefined:v));
     const K=["mov","venc","rec","diario","fichas","salud","biblio","hogar","vinculos"];return K.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))}''')
  check(same,f'[{W}] los datos existentes no cambian')
  # 3) editar un movimiento con un campo nuevo no lo borra
  await pg.evaluate('()=>{S.mov[0].campoFuturo="guardar"}'); await pg.evaluate('()=>{irModulo("fin");editar(S.mov[0].id)}'); await pg.wait_for_timeout(700)
  await pg.click('[data-e5="esen"]'); await pg.fill('#eN','nota x'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('S.mov[0].campoFuturo==="guardar"'),f'[{W}] editar y guardar un movimiento conserva el campo nuevo')
  await pg.evaluate('()=>{S.diario.push({id:"dCF",tipo:"nota",titulo:"Con campo futuro",texto:"x",fecha:"2026-12-01",hora:"",adjuntos:[],enlaces:[],alertas:[],creado:new Date().toISOString(),editado:"",versiones:[],campoFuturoD:7});changed();editarD("dCF")}'); await pg.wait_for_timeout(700); idd=await pg.evaluate('ED.id')
  await pg.fill('#deX','texto cambiado'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  check(await pg.evaluate(f'S.diario.find(x=>x.id==="{idd}").campoFuturoD===7'),f'[{W}] editar y guardar una nota conserva el campo nuevo')
  # 4) datos de una versión más nueva: aviso y sin sincronizar
  await pg.evaluate('()=>{migrar({compatVer:9,mov:[]})}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!!COMPAT.nuevo&&problemasEstado().some(x=>/versión más nueva/.test(x))'),f'[{W}] detecta datos de una versión más nueva')
  check(await pg.evaluate('(async()=>{S.dbx={refresh:"x"};let llamado=false;const f=window.dbxMeta;window.dbxMeta=async()=>{llamado=true;return null};await dbxSync("auto");window.dbxMeta=f;delete S.dbx;return !llamado})()'),f'[{W}] no sincroniza con Dropbox hasta actualizar')
correr(8892,c,(1280,))
