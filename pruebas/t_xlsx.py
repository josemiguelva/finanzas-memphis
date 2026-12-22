from base import *
async def c(pg,W):
  check(await pg.evaluate('typeof XLSX==="undefined"'),f'[{W}] la librería de Excel no se carga al abrir')
  async with pg.expect_download() as d: await pg.evaluate('exportXlsx()')
  dl=await d.value; check(dl.suggested_filename.endswith('.xlsx'),f'[{W}] exportar a Excel la carga y descarga {dl.suggested_filename}')
correr(8849,c,(1280,))
