# Listado de verbos

Implementa LV-01 a LV-08 de Notion › desarrollo §6. Acceso desde Inicio y retorno al menú sin crear ejercicios ni escribir en localStorage. El buscador y el filtro viven únicamente en el estado de la pantalla y se reinician al salir.

La búsqueda parcial recorre infinitivo, pasado, participio y traducciones, ignorando mayúsculas, tildes y espacios exteriores. Conserva el orden del PDF, todos los registros y sus variantes literales. No modifica el dataset ni las reglas de validación de ejercicios.

La tabla de escritorio se adapta a filas con etiquetas en móvil. Se amplía el contenedor solo en esta pantalla. Los controles usan etiquetas visibles, foco del tema, botones nativos y contador con `role="status"`.

## Evidencias locales — 28 de noviembre de 2026

- `npm run format:check`, `npm run lint`, `npm run test` (33 tests), `npm run build`, `npm run verify:build` y `git diff --check`: correctos.
- Pruebas de búsqueda: go/went/gone, quemar, sonar; filtros 223/69/154; Learn y Show en ambas categorías; estado vacío; Planed y /t/ de Use sin correcciones. Dataset sin cambios.
- Navegador integrado sobre producción: Inicio → Listado → Inicio; filtros y búsqueda combinados, limpiar conserva el filtro. Burn muestra Burnt / Burned en ambas conjugaciones.
- Revisión visual con viewport 390 × 844 y 1280 × 900: filas apiladas y tabla respectivamente; todas las formas visibles. Foco de búsqueda visible y filtro activado con Enter.
- Tras consultar, estadísticas en cero y 223 verbos sin practicar. Inicio de una sesión existente comprobado: ejercicio 1/10, foco automático en pasado simple. La pantalla de consulta no recibe funciones de escritura de progreso ni preferencias.
- Offline: servidor de producción detenido y conexión HTTP rechazada; recarga correcta desde la PWA, apertura del listado, búsqueda sonar → Dream / Soñar y filtro regular → 69 registros. Consola sin errores ni advertencias.

La configuración PWA y de despliegue no cambia; el listado y dataset forman parte del JavaScript precacheado (29 entradas en esta compilación). No hay dependencias nuevas, commit, push ni publicación de esta mejora.

Instalación real, pruebas Android/iOS y audio audible siguen pendientes. La ejecución local usó Node 26.5.0 disponible en el entorno; `.nvmrc` y CI conservan Node 24.
