# Compatibilidad de 🍷 Bodega entre versiones, con datos sintéticos.
# Versión anterior = la publicada antes de Bodega (main al crear la rama). Comprueba:
#  · la versión anterior conserva las colecciones bodega/bodegaU al cargar, avisa y NO sincroniza (compatVer 2);
#  · la versión nueva abre datos anteriores sin bodega y no cambia equipos, documentos ni vencimientos.
import os, sys, subprocess, tempfile, tarfile, io
import base
from base import *
REF=os.environ.get('BODEGA_REF','e0c718a')
DATOS=r'''{bodega:[{id:"pz",nombre:"Malbec Z",cat:"vino",ml:750,ean:"0077012345678",quien:"Z"}],bodegaU:[{id:"lz",prod:"pz",cant:6,estado:"cerrado",hist:[{t:"2026-12-01T10:00:00Z",a:"alta",d:"Alta"}]}],compatVer:2}'''
async def vieja(pg,W):
  r=await pg.evaluate('''()=>{const st=Object.assign(structuredClone(S),'''+DATOS+''');const m=migrar(st);window.__m=m;return [Array.isArray(m.bodega)&&m.bodega.length,Array.isArray(m.bodegaU)&&m.bodegaU.length,(m.bodega||[])[0]&&m.bodega[0].ean,COMPAT.ver,!!COMPAT.nuevo]}''')
  check(r[0]==1 and r[1]==1 and r[2]=='0077012345678',f'[{W}] la versión anterior conserva bodega y bodegaU al cargar {r[:3]}')
  check(r[3]==1 and r[4],f'[{W}] la versión anterior detecta datos más nuevos (compatVer 2 > {r[3]})')
  s=await pg.evaluate('''async()=>{let llamado=false;const f=window.fetch;window.fetch=async(...a)=>{llamado=true;throw new Error("sin red")};try{await dbxSync("manual")}catch(e){}window.fetch=f;return [llamado,(document.querySelector("#status")||{}).textContent||""]}''')
  check(not s[0],f'[{W}] la versión anterior no sincroniza con Dropbox mientras no se actualice')
async def nueva(pg,W):
  r=await pg.evaluate('''()=>{const st=structuredClone(S);delete st.bodega;delete st.bodegaU;st.inventario=[{id:"iz",nombre:"Nevera Z",garantia:"2027-01-01",valor:1000}];st.documentos=[{id:"dz",tipo:"soat",vence:"2027-02-01"}];
    const m=migrar(st);return [m.bodega.length,m.bodegaU.length,(()=>{const a={...normIn(st.inventario[0])},b={...m.inventario[0]};delete a.creado;delete b.creado;return JSON.stringify(a)===JSON.stringify(b)})(),m.documentos[0].vence,m.compatVer,!!COMPAT.nuevo]}''')
  check(r[0]==0 and r[1]==0,f'[{W}] la versión nueva abre datos anteriores sin bodega')
  check(r[2] and r[3]=='2027-02-01',f'[{W}] equipos y documentos no cambian')
  check(r[4]==3 and not r[5],f'[{W}] la versión nueva marca la compatibilidad actual (3) sin avisar de nada')
# versión anterior desde git, en una carpeta temporal
tmp=tempfile.mkdtemp(prefix='memphis_ref_');data=subprocess.run(['git','archive',REF],cwd=base.ROOT,capture_output=True,check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
try: correr(8971,vieja,(412,))
except SystemExit: pass
base.ROOT=raiz
correr(8972,nueva,(412,))
