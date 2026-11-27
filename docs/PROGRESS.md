# Progreso y modos de práctica

Reglas confirmadas con el usuario para el seguimiento local.

- El progreso se registra al completar una sesión. Salir o recargar durante una sesión no registra sus intentos.
- Las preferencias se guardan al cambiar los controles de inicio.
- Se usan las claves `evt:v1:preferences` y `evt:v1:progress`, exclusivamente desde `src/lib/storage.ts`. Los datos inválidos vuelven a los valores iniciales; los fallos de escritura muestran un aviso y permiten continuar en memoria.
- El progreso pertenece a este dispositivo y origen web. Borrar los datos del sitio lo elimina.

## Modos

- **Práctica:** corrección después de cada respuesta.
- **Examen:** sesiones de 10, 20 o 50; corrección y pronunciación solo al terminar. Las marcas de avance no revelan aciertos ni errores.
- **Errores:** verbos cuyo último intento fue incorrecto. Un intento correcto los retira del repaso.
- **Revisiones:** verbos practicados cuya fecha de revisión ya llegó. No incluye verbos nuevos. Se respetan los filtros y se utilizan todos los disponibles cuando hay menos que el tamaño elegido.

El botón de repaso en los resultados reutiliza los ejercicios incorrectos de esa sesión.

## Dominio y revisiones

Se evalúa un intento por verbo: todas sus respuestas deben ser correctas.

| Nivel         | Regla                            |
| ------------- | -------------------------------- |
| Sin practicar | Sin intentos registrados         |
| Por repasar   | Último intento incorrecto        |
| En práctica   | Uno o dos aciertos consecutivos  |
| Aprendido     | Tres o más aciertos consecutivos |

Un error reinicia la racha y deja el verbo disponible para revisión inmediata.
Los aciertos consecutivos programan la siguiente revisión a 1, 3, 7, 14 y 30 días;
las rachas posteriores mantienen 30 días. Cada día equivale a 24 horas desde el
último intento. No hay notificaciones externas.

El dominio corresponde a los ejercicios respondidos del verbo; no garantiza haber practicado todas sus formas ni sus significados.

## Fonética y pronunciación

La clasificación fonética se practica solo con verbos regulares, eligiendo
`/t/`, `/d/` o `/Id/`. Se conserva la clasificación literal del dataset, aunque
el material de clase tenga posibles errores.

La pronunciación usa Web Speech API y las voces inglesas disponibles. Solo se
ofrece tras corregir una respuesta o en los resultados del examen. Si no hay
voces, se informa sin bloquear la práctica. La reproducción sin conexión depende
de las voces del dispositivo.
