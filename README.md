# English Verb Trainer

Practica conjugaciones y significados de verbos en inglés con ejercicios escritos,
corrección de respuestas y seguimiento de tu progreso. La interfaz está en español
y está pensada para estudiantes hispanohablantes, tanto en computadora como en celular.

El proyecto nació a partir de un listado de clase: **223 registros, 154 irregulares y
69 regulares**. La aplicación convierte ese material en sesiones de estudio y puede
funcionar sin conexión después de preparar su caché.

**[Probar la aplicación](https://diegonais.github.io/english-verb-trainer/)** ·
[Ejecutar localmente](#ejecutar-localmente) ·
[Probar la PWA](#probar-la-compilación-de-producción-y-la-pwa) ·
[Documentación](#documentación)

## Cómo funciona

1. Elige un modo de sesión y filtra verbos regulares, irregulares o ambos.
2. Selecciona qué practicar: formas verbales, traducción o sonido de la terminación `-ed`.
3. Elige una sesión de 10, 20 o 50 verbos.
4. Completa los campos ocultos o elige un sonido. La aplicación admite las variantes del material de clase.
5. Consulta las correcciones y los resultados. Al completar la sesión, se registra tu progreso.

En la práctica escrita, `Enter` comprueba la respuesta y vuelve a avanzar después
de la corrección. `Tab` permite recorrer los campos.

## Modos y actividades

| Modo           | Qué hace                                                     |
| -------------- | ------------------------------------------------------------ |
| **Práctica**   | Muestra la corrección después de cada respuesta.             |
| **Examen**     | Guarda las respuestas y revela las correcciones al terminar. |
| **Errores**    | Recupera los verbos cuyo último intento fue incorrecto.      |
| **Revisiones** | Selecciona los verbos que ya tienen una revisión pendiente.  |

Las actividades disponibles son:

- **Formas:** completar la forma base, el pasado simple o el participio pasado.
- **Traducción:** practicar significados del inglés al español y del español al inglés.
- **Sonido -ed:** clasificar verbos regulares como `/t/`, `/d/` o `/Id/`, según el listado de clase.

Si hay menos verbos disponibles que el tamaño seleccionado, se utilizan todos los
disponibles. Los modos Errores y Revisiones necesitan intentos previos registrados;
para empezar desde cero, usa Práctica o Examen.

## Progreso, corrección y pronunciación

Las respuestas toleran mayúsculas, espacios sobrantes y, en las traducciones,
tildes. Se acepta cualquiera de las variantes admitidas y las soluciones muestran
el contenido literal del dataset.

El progreso incluye aciertos, errores y niveles de dominio por verbo. Tres aciertos
consecutivos lo marcan como aprendido; un error reinicia la racha. Las revisiones se
programan a 1, 3, 7, 14 y 30 días según el desempeño.

Las preferencias y el progreso se guardan en **LocalStorage**, en el navegador y
dispositivo utilizados. No hay cuentas, backend ni sincronización. El progreso se
registra al **terminar una sesión**: salir o recargar durante ella no registra sus
intentos. Borrar los datos del sitio elimina lo guardado. La versión local y el sitio
publicado tienen almacenamientos independientes.

La pronunciación utiliza las voces inglesas disponibles en el navegador. Se ofrece
después de responder o al terminar el examen; si no hay una voz disponible, se informa
sin bloquear la práctica. Su funcionamiento sin conexión depende del dispositivo.

## Ejecutar localmente

### Requisitos

- **Git**, para clonar el repositorio.
- **Node.js 24.x**, la versión definida en `.nvmrc` y utilizada en GitHub Actions.
- **npm**, incluido con Node.js. El proyecto utiliza `package-lock.json`.

Puedes comprobar tu entorno con:

```sh
node --version
npm --version
```

### Instalación y servidor de desarrollo

```sh
git clone https://github.com/diegonais/english-verb-trainer.git
cd english-verb-trainer
npm ci
npm run dev
```

Abre **[http://localhost:5173/english-verb-trainer/](http://localhost:5173/english-verb-trainer/)**.
Si el puerto está ocupado, utiliza la URL que Vite indique en la terminal.

No necesitas configurar variables de entorno, claves de API ni una base de datos.
Para detener el servidor, pulsa `Ctrl+C` en la terminal.

El servidor de desarrollo actualiza la interfaz al guardar cambios. **No registra
el service worker**: para comprobar caché y funcionamiento offline, utiliza la
compilación de producción.

## Probar la compilación de producción y la PWA

Desde la carpeta del proyecto, con las dependencias instaladas:

```sh
npm run build
npm run verify:build
npm run preview -- --host 127.0.0.1 --port 4173
```

Abre **[http://127.0.0.1:4173/english-verb-trainer/](http://127.0.0.1:4173/english-verb-trainer/)**.

`build` comprueba TypeScript y genera `dist/`, incluido el manifiesto y el service
worker. `verify:build` comprueba rutas, iconos, fuentes, precaché y presencia del
dataset. `preview` sirve ese resultado localmente; no publica nada en internet.

Para comprobar el uso sin conexión:

1. Abre la aplicación con el servidor de vista previa en ejecución.
2. Espera el aviso **«La aplicación está lista para practicar sin conexión»**.
3. Detén el servidor con `Ctrl+C` y recarga la página en el mismo navegador.
4. Inicia una sesión y comprueba que puedes responder y consultar las correcciones.

La instalación se ofrece desde el navegador cuando es compatible. En producción
se necesita HTTPS; localhost permite la comprobación local. La instalación real y
las pruebas en dispositivos Android/iOS siguen pendientes de verificación.

Si hay una versión nueva, la aplicación muestra un aviso en Inicio. Puedes elegir
**Actualizar ahora** o **Más tarde**; el aviso no interrumpe los ejercicios.

## Comandos disponibles

| Comando                | Uso                                                                |
| ---------------------- | ------------------------------------------------------------------ |
| `npm ci`               | Instalar las dependencias del archivo de bloqueo.                  |
| `npm run dev`          | Iniciar el servidor de desarrollo.                                 |
| `npm run build`        | Comprobar TypeScript y generar `dist/`.                            |
| `npm run preview`      | Servir la compilación de producción localmente.                    |
| `npm run verify:build` | Verificar los recursos generados; requiere ejecutar `build` antes. |
| `npm run typecheck`    | Comprobar los tipos de TypeScript.                                 |
| `npm run test`         | Ejecutar las pruebas de la lógica con Vitest.                      |
| `npm run test:watch`   | Ejecutar las pruebas en modo observación.                          |
| `npm run lint`         | Analizar el código con oxlint.                                     |
| `npm run format:check` | Comprobar el formato con Prettier.                                 |
| `npm run format`       | Aplicar el formato con Prettier.                                   |

## Tecnologías y estructura

Frontend con **React 19, TypeScript y Vite**, estilos con **Tailwind CSS v4** y PWA
con **vite-plugin-pwa**. Las fuentes se sirven localmente. La lógica se verifica
con **Vitest** y la calidad del código con **oxlint y Prettier**.

```text
src/
  components/ui/   Componentes de interfaz reutilizables
  data/verbs.json  Dataset literal del material de clase
  features/       Inicio, práctica, resultados, progreso y avisos PWA
  lib/            Validación, sesiones, progreso y almacenamiento
  styles/         Estilos y tokens del diseño
  types/          Tipos del dominio
docs/             Diseño, reglas de progreso y guías de publicación
scripts/          Verificación de compilación y generación de iconos
.github/workflows/ Validación y despliegue automático
```

El diseño sigue el concepto de **«cuaderno corregido»**: contenido en tinta negra,
respuestas en azul, selección en amarillo y correcciones en rojo o verde.

## Publicación en GitHub Pages

La aplicación se publica desde `main` mediante GitHub Actions. El workflow instala
dependencias con Node 24, comprueba formato, lint y pruebas, compila y verifica los
recursos antes de publicar **únicamente `dist/`**. Las solicitudes de cambio ejecutan
las validaciones sin publicar.

La ruta base es `/english-verb-trainer/`. Para desplegar una copia del proyecto en
otro repositorio, revisa también las rutas de inicio, ámbito y navegación de la PWA
en `vite.config.ts`, y la ruta esperada en `scripts/verify-build.mjs`.

La configuración de Pages y los pasos de comprobación están en la
[guía de despliegue](docs/DEPLOYMENT.md).

## Documentación

- [Diseño visual](docs/DESIGN.md) y [referencia de pantallas](docs/design-reference.html).
- [Reglas de progreso, dominio y revisiones](docs/PROGRESS.md).
- [Instalación, caché y actualización de la PWA](docs/PWA.md).
- [Publicación y evidencias del despliegue](docs/DEPLOYMENT.md).
- [Convenciones para trabajar en el repositorio](AGENTS.md).

## Licencia y material de clase

El código tiene licencia MIT, a nombre de diegonais.
El dataset de 223 registros es material de clase de sus autores y queda
**excluido de la licencia MIT**. Se conserva literalmente, incluidas variantes,
clasificaciones y posibles errores del material original. Consultar [LICENSE](LICENSE).
