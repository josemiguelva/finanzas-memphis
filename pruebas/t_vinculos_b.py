# 🔗 Versión B de vínculos (compatVer 3): Hogar (ho), inventario (in), Bodega (bo, bu). Datos sintéticos.
#  · la versión nueva vincula, muestra, abre y respeta «solo para mí»;
#  · la versión A publicada (34b933c) conserva esos vínculos al cargar, avisa que hay datos más nuevos y no sincroniza.
import os, subprocess, tempfile, tarfile, io
import base
from base import *
REF=os.environ.get('VINB_REF','34b933c')
SEM='''()=>{S.hogar=S.hogar||[];S.inventario=S.inventario||[];S.bodega=S.bodega||[];S.bodegaU=S.bodegaU||[];S.vinculos=[];
  S.diario.push({...entradaDiario({titulo:"Nota Z",texto:"",fecha:hoyISO()}),id:"nz"});
  S.hogar.push(normHo({id:"hz",titulo:"Cambiar filtro Z",fecha:hoyISO(),tipo:"t_otro"}));S.hogar.push(normHo({id:"hp",titulo:"Secreto hogar Z",fecha:hoyISO(),priv:true}));
  S.inventario.push(normIn({id:"iz",nombre:"Nevera Z",marca:"Marca Z"}));
  S.bodega.push(normBo({id:"pz",nombre:"Malbec Z",cat:"vino",ml:750}));S.bodegaU.push(normBu({id:"uz",prod:"pz",cant:6,estado:"cerrado"}));changed()}'''
async def nueva(pg,W):
  await pg.evaluate(SEM)
  await pg.evaluate('()=>{for(const k of ["ho:hz","in:iz","bo:pz","bu:uz","ho:hp"])ligar("d:nz",k)}')
  t=await pg.evaluate('ligados("d:nz").map(x=>x.titulo).sort()')
  check('Cambiar filtro Z' in t and 'Nevera Z' in t and 'Malbec Z' in t and 'Malbec Z · unidad' in t,f'[{W}] la nota muestra la actividad, el equipo, el producto y la unidad {t}')
  check('🔒 Elemento privado' in t and not any('Secreto' in x for x in t),f'[{W}] lo marcado «solo para mí» sale como «🔒 Elemento privado»')
  check(await pg.evaluate('ligados("ho:hz").map(x=>x.key).join()')=='d:nz',f'[{W}] la relación se ve desde la actividad de Hogar')
  m=await pg.evaluate('(()=>{const o=migrar(structuredClone(S));return [o.vinculos.length,o.compatVer]})()')
  check(m==[5,3],f'[{W}] los vínculos sobreviven a recargar y los datos quedan con compatVer 3 {m}')
  # selector con los módulos nuevos
  await pg.evaluate('()=>{irModulo("dia");render();verD("nz")}'); await pg.wait_for_timeout(600)
  await pg.evaluate('()=>$("#vMas").click()'); await pg.wait_for_timeout(200)
  mods=await pg.inner_text('#vSelM'); check('Hogar' in mods and 'Bodega' in mods and 'Inventario' in mods,f'[{W}] el selector ofrece Hogar, Inventario y Bodega')
  await pg.evaluate('()=>document.querySelector("#vSelM [data-vsm=\'ho\']").click()'); await pg.wait_for_timeout(150); r=await pg.inner_text('#vSelR')
  check('Cambiar filtro Z' in r and 'Secreto' not in r,f'[{W}] el filtro Hogar muestra actividades y nunca las privadas')
  await pg.evaluate('()=>{$("#vSelC").click();cerrar()}')
  # abrir desde la relación y ver el panel en Hogar
  await pg.evaluate('()=>abrirItem("ho:hz")'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('$("#dlg").open&&!!$("#hoTit")&&$("#hoTit").value==="Cambiar filtro Z"'),f'[{W}] «Ver ›» abre la actividad en el editor de Hogar')
  check(await pg.evaluate('!!$("#relBox")&&$("#relBox").dataset.key==="ho:hz"') and 'Nota Z' in await pg.inner_text('#relBox'),f'[{W}] el editor de Hogar trae «Relacionado con» con la nota')
  await pg.evaluate('()=>{window.confirm=()=>true;cerrar()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>abrirItem("bu:uz")'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('$("#dlg").open') and 'Malbec Z' in await pg.inner_text('#dlg'),f'[{W}] una unidad de Bodega abre la ficha de su producto')
  await pg.evaluate('()=>cerrar()')
  # quitar un vínculo no borra la actividad
  await pg.evaluate('()=>desligar("d:nz","ho:hz")')
  check(await pg.evaluate('!!S.hogar.find(x=>x.id==="hz")') and await pg.evaluate('ligados("d:nz").length')==4,f'[{W}] quitar el vínculo no borra la actividad')
DATOS='''{vinculos:[{id:"vb1",a:"d:nz",b:"ho:hz",no:false,nota:"",creado:"2026-12-24T10:00:00.000Z"},{id:"vb2",a:"d:nz",b:"bu:uz",no:false,nota:"",creado:"2026-12-24T10:00:00.000Z"}],compatVer:3}'''
async def versionA(pg,W):
  await pg.evaluate(SEM)
  r=await pg.evaluate('''()=>{const st=Object.assign(structuredClone(S),'''+DATOS+''');const m=migrar(st);return [m.vinculos.map(v=>v.id).sort().join(),ligados("d:nz").length,COMPAT.nuevo]}''')
  check(r[0]=='vb1,vb2',f'[{W}] la versión A conserva los vínculos de Hogar y Bodega al cargar {r[0]}')
  check(isinstance(r[2],dict) and r[2].get('compat')==3,f'[{W}] la versión A detecta datos más nuevos (compatVer 3) {r[2]}')
  s=await pg.evaluate('''async()=>{let llamado=false;const f=window.fetch;window.fetch=async(...a)=>{llamado=true;throw new Error("sin red")};try{await dbxSync("manual")}catch(e){}window.fetch=f;return llamado}''')
  check(not s,f'[{W}] la versión A no sincroniza con Dropbox mientras no se actualice')
correr(8973,nueva,(412,1280))
tmp=tempfile.mkdtemp(prefix='memphis_ref_');data=subprocess.run(['git','archive',REF],cwd=base.ROOT,capture_output=True,check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
try: correr(8974,versionA,(412,))
except SystemExit: pass
base.ROOT=raiz
