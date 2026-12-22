#!/usr/bin/env bash
# Corre todas las pruebas de Memphis (Playwright + Chrome). Necesita un archivo de datos de DEMOSTRACIÓN (nunca los reales):
#   MEMPHIS_DEMO=/ruta/demo.json MEMPHIS_DEMO_CLAVE='clave de la demo' bash pruebas/correr_todo.sh
cd "$(dirname "$0")"; f=0
for t in t_*.py; do r=$(timeout 600 python3 "$t" 2>&1 | grep -E '^FAIL|RESULTADO'); echo "$t: $(echo "$r" | tail -1)"; echo "$r" | grep '^FAIL' && f=1; done
exit $f
