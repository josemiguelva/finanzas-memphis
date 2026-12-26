from base import *
import base, os, subprocess, tempfile, tarfile, io
# Campos nuevos de tareas (amb, hist, repDesde, subsF): se validan y una versión anterior los conserva. Datos sintéticos.
REG='''{id:"zt_ho1",titulo:"Limpiar filtro sintético",tipo:"t_aseo",fecha:"2026-12-20",rep:{n:15,u:"d"},subs:[{id:"zt_s1",t:"Cambiar el agua",ok:false},{id:"zt_s2",t:"Secar",ok:false}],
  amb:"per",repDesde:"hecha",hist:[{f:"2026-12-05T10:00:00.000Z",q:"Yo",n:"estaba sucio",ref:"dZT_N1"}],subsF:{zt_s1:{f:"2026-12-21",h:"08:00",av:30},zt_mal:{f:"2026-12-22"},zt_s2:{f:"no"}},
  creado:"2026-12-01T00:00:00.000Z",editado:"2026-12-01T00:00:00.000Z"}'''
async def nuevo(pg,W):
  r=await pg.evaluate('(()=>{const x=normHo('+REG+');return JSON.stringify({amb:x.amb,priv:x.priv,rd:x.repDesde,h:x.hist,sf:x.subsF,rep:x.rep,subs:x.subs.length})})()')
  check('"amb":"per"' in r and '"priv":true' in r and '"rd":"hecha"' in r,f'[{W}] ámbito, privacidad forzada y «desde que la hice» se guardan {r}')
  check('"zt_s1":{"f":"2026-12-21","h":"08:00","av":30}' in r and 'zt_mal' not in r and 'zt_s2' not in r,f'[{W}] fecha y aviso de subtarea válidos; los de subtareas inexistentes o con fecha mala se descartan')
  check('"n":"estaba sucio"' in r and '"ref":"dZT_N1"' in r,f'[{W}] el historial se guarda')
  r=await pg.evaluate('(()=>{const x=normHo({id:"zt_ho2",titulo:"Sin nada nuevo",creado:"2026-12-01T00:00:00.000Z"});return ["amb","hist","repDesde","subsF"].filter(k=>k in x).join(",")+"|"+huellaHo(x).endsWith("}]")})()')
  check(r=="|false",f'[{W}] un recordatorio sin campos nuevos queda igual que antes (ni campos ni huella cambian) {r}')
  r=await pg.evaluate('(()=>{const x=normHo({id:"zt_ho3",titulo:"Ámbito raro",amb:"<script>",hist:[{f:"ayer",n:"x"}],repDesde:"siempre",creado:"2026-12-01T00:00:00.000Z"});return JSON.stringify([x.amb||"",x.hist||[],x.repDesde||"",x.priv])})()')
  check(r=='["",[],"",false]',f'[{W}] valores inválidos se descartan {r}')
correr(8932,nuevo,(412,))
# --- versión anterior publicada: debe conservar los campos nuevos al cargar
ref="respaldo/memphis-claude-lugar1"
tmp=tempfile.mkdtemp();data=subprocess.run(["git","-C",base.ROOT,"archive","origin/"+ref],capture_output=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
async def vieja(pg,W):
  # así lo guarda la versión nueva: con priv:true (las tareas con ámbito nunca se comparten, tampoco desde una versión vieja)
  r=await pg.evaluate('(()=>{const st=migrar({formato:FORMATO,hogar:[Object.assign('+REG+',{priv:true})]});const x=st.hogar.find(y=>y.id==="zt_ho1");return JSON.stringify({amb:x.amb,rd:x.repDesde,h:(x.hist||[]).length,sf:x.subsF,priv:x.priv})})()')
  check('"amb":"per"' in r and '"rd":"hecha"' in r and '"h":1' in r and '"zt_s1"' in r and '"priv":true' in r,f'[vieja {W}] la versión anterior conserva ámbito, historial, «desde que la hice» y fechas de subtareas {r}')
try: correr(8931,vieja,(412,))
finally: base.ROOT=raiz
