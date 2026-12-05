# Diseño — English Verb Trainer

> Fuente de verdad del diseño visual. Si un cambio de UI contradice este documento, se actualiza primero este documento (con acuerdo del usuario) y después el código.
> Referencia visual navegable: [`docs/design-reference.html`](./design-reference.html) (ábrelo en el navegador).

## 1. Concepto: «cuaderno corregido»

La app se comporta como un cuaderno de estudio que un profesor corrige. Cada color es una herramienta real de escritorio y tiene **un único significado**:

| Herramienta         | Significado en la app                                   | Token                            |
| ------------------- | ------------------------------------------------------- | -------------------------------- |
| Tinta negra         | Contenido impreso: verbos, títulos, acciones primarias  | `ink`                            |
| Bolígrafo azul      | Lo que escribe el usuario (sus respuestas) y el foco    | `pen-blue`                       |
| Resaltador amarillo | Lo que hay que completar ahora / la opción seleccionada | `marker`                         |
| Bolígrafo rojo      | Errores y la corrección del profesor                    | `pen-red`                        |
| Bolígrafo verde     | Respuesta correcta / dominio                            | `pen-green`                      |
| Papel               | Fondos y superficies                                    | `paper`, `sheet`, `paper-sunken` |

Regla de oro: **no se usa un color fuera de su significado**. Nada de rojo decorativo, nada de verde para botones genéricos, nada de amarillo como fondo de página.

### Lo que este diseño evita a propósito (anti «IA genérica»)

- Degradados morados/azules, glassmorphism, blobs, brillos de neón.
- Rejillas de 3 tarjetas idénticas con icono + título + texto.
- Emojis como iconografía; iconos decorativos que no aportan información. Solo se usan iconos funcionales de línea (ver «Icono» en §4), siempre junto a texto visible.
- Sombras grandes difusas y `rounded-2xl` en todo.
- Textos de marketing («¡Domina el inglés con IA!»). El tono es de profesor: breve y concreto.
- Usar una sola familia sans para todo.

## 2. Tokens

Se implementan como variables CSS en `src/styles/index.css` mediante `@theme` de Tailwind CSS v4. **Nunca** se escriben valores hex sueltos en componentes; siempre clases o variables del tema.

```css
@import 'tailwindcss';

@theme {
  /* Papel */
  --color-paper: #f4f0e6; /* fondo de la app */
  --color-paper-sunken: #ebe5d7; /* zonas hundidas, segmentados, chips */
  --color-sheet: #fbf9f4; /* hoja elevada: ejercicio, paneles */
  --color-rule: #ddd5c3; /* líneas de cuaderno, bordes */
  --color-rule-strong: #c9bfa9; /* bordes de inputs, separadores fuertes */

  /* Tinta */
  --color-ink: #1c1b18; /* texto principal, botón primario */
  --color-ink-soft: #57534a; /* texto secundario (AA sobre paper y sheet) */
  --color-ink-faint: #8f8879; /* solo decoración/metadatos grandes, nunca texto pequeño */

  /* Bolígrafos y resaltador */
  --color-pen-blue: #2447a8; /* respuestas del usuario, foco, enlaces */
  --color-pen-red: #b42f1a; /* error, corrección */
  --color-pen-red-wash: #f6dfd8; /* fondo suave de error */
  --color-pen-green: #2d6a48; /* acierto */
  --color-pen-green-wash: #dceadf; /* fondo suave de acierto */
  --color-marker: #f6d84a; /* resaltador: campo actual / selección */

  /* Tipografía */
  --font-display: 'Fraunces Variable', 'Fraunces', Georgia, serif;
  --font-sans: 'Instrument Sans Variable', 'Instrument Sans', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace;

  /* Forma */
  --radius-sm: 3px;
  --radius-md: 6px;
  --shadow-sheet: 0 1px 0 var(--color-rule), 0 18px 32px -24px rgb(28 27 24 / 0.35);

  /* Movimiento */
  --ease-pen: cubic-bezier(0.2, 0.7, 0.2, 1);
}
```

Contraste comprobado (WCAG AA texto normal ≥ 4.5:1) sobre `paper` y `sheet`: `ink`, `ink-soft`, `pen-blue`, `pen-red`, `pen-green`. `ink-faint` **no** cumple para texto pequeño: solo para decoración, líneas o números ≥ 24 px.

Modo oscuro: fuera del alcance de v1. Los tokens están centralizados para poder añadir una variante «pizarra» más adelante sin tocar componentes.

## 3. Tipografía

Tres familias, cada una con un trabajo:

| Familia                        | Uso                                                                                           | Notas                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Fraunces** (serif, variable) | El verbo protagonista, títulos de pantalla, puntuaciones, y las respuestas escritas (cursiva) | Pesos 400–600. Cursiva para lo «manuscrito»: respuestas del usuario y correcciones. |
| **Instrument Sans**            | Interfaz: botones, etiquetas, descripciones, párrafos                                         | Pesos 400–600.                                                                      |
| **JetBrains Mono**             | Metadatos: contadores, ids, página del PDF, sonido `/t/ /d/ /Id/`, atajos de teclado          | Siempre en mayúsculas pequeñas o tamaño reducido con `tracking` amplio.             |

Fuentes **autoalojadas** con `@fontsource-variable/*` (o `@fontsource/*` si no existe variante variable). No usar Google Fonts por CDN en la app: rompe el funcionamiento offline de la PWA. (La hoja de referencia HTML sí usa CDN porque es solo un documento.)

Escala (móvil → escritorio):

| Rol                   | Clase orientativa                                                           |
| --------------------- | --------------------------------------------------------------------------- |
| Verbo del ejercicio   | `font-display text-6xl md:text-8xl font-medium leading-none tracking-tight` |
| Título de pantalla    | `font-display text-4xl md:text-5xl`                                         |
| Respuesta del usuario | `font-display italic text-2xl md:text-3xl text-pen-blue`                    |
| Etiqueta de campo     | `font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft`           |
| Texto de interfaz     | `font-sans text-base` (mínimo 16 px en inputs para evitar zoom en iOS)      |

**Verbos largos.** El `baseForm` es literal y a veces largo («Be/ am, are, is», «Do (Does)», «Understand»). El tamaño del verbo baja según su longitud para que quepa en una o dos líneas sin cortar palabras: ≤ 6 caracteres → `text-6xl`/`md:text-8xl`; 7–10 → `text-5xl`/`md:text-7xl`; > 10 → `text-4xl`/`md:text-6xl`. Nunca truncar con «…».

## 4. Componentes base

Inventario cerrado para v1. Si hace falta uno nuevo, se añade aquí primero.

- **Sheet (hoja)**: superficie `bg-sheet` con `shadow-sheet`, `rounded-md`, borde `rule`. En la pantalla de ejercicio lleva líneas de cuaderno (`repeating-linear-gradient` con `rule`) y una línea de margen vertical en `pen-red` al 25 % de opacidad. No anidar hojas.
- **Campo de respuesta**: sin caja; solo una línea inferior `rule-strong` sobre el renglón. El texto del usuario va en Fraunces cursiva `pen-blue`. El campo activo se marca con un trazo de resaltador `marker` detrás de la etiqueta. Foco visible: línea inferior `pen-blue` de 2 px.
- **Estados de corrección**:
  - Correcto: palabra en `pen-green` + marca ✓ dibujada (SVG con trazo), fondo opcional `pen-green-wash`.
  - Incorrecto: respuesta del usuario tachada en `pen-red` y la respuesta correcta escrita al lado en Fraunces cursiva `pen-red`. Se muestran **todas** las variantes válidas del dataset (p. ej. «Borne / Born»).
  - Nunca se comunica el estado solo con color: siempre hay tachado, ✓ o texto.
- **Botón primario**: `bg-ink text-paper`, `rounded-sm`, altura ≥ 48 px, texto sans semibold. Acompaña un atajo en mono (`Enter`) en escritorio. Uno por pantalla.
- **Botón secundario**: botón con borde `rule-strong` 1 px y fondo `sheet`, que pasa a borde `ink` y fondo `paper-sunken` al pasar el puntero; texto sans `text-sm` medio, altura ≥ 44 px e icono funcional opcional a la izquierda (`SecondaryButton`). Se usa para volver, salir, escuchar, limpiar y acciones de avisos. No hay botones que sean solo texto subrayado; el subrayado queda para enlaces (p. ej. el del pie de página). El título de pantalla va siempre primero: la acción de volver se coloca a su derecha, alineada con la base del bloque del título, y pasa debajo de la descripción cuando no cabe (móvil).
- **Icono**: SVG de línea propio (`Icon`) en una rejilla de 24 px, trazo 1,75 y `currentColor`; reproducir y detener van rellenos. Inventario: volver (←), reproducir, detener, cerrar (×), buscar, actualizar y confirmar (✓). Solo acompaña a un texto visible, nunca decora ni sustituye la etiqueta. Sin librerías de iconos.
- **Panel**: hoja ligera (`Panel`) para agrupar información relacionada: `bg-sheet`, borde `rule`, `rounded-md`, sin sombra y con relleno `p-5`/`md:p-6`. Título opcional en mono. No lleva líneas de cuaderno ni se anida en otra hoja. Las fichas de una lista (respuestas de Resultados, verbos de Progreso) usan la misma superficie.
- **Mensaje de corrección**: debajo de la hoja del ejercicio, bloque `rounded-sm` de al menos 48 px: `pen-green-wash` con texto `pen-green` si todo es correcto, `pen-red-wash` con texto `pen-red` si hay errores y `paper-sunken` con `ink-soft` antes de comprobar. El texto siempre explica el estado.
- **Lista de modos**: filas tipo ficha de índice (número mono `01`, título en serif, descripción sans, contador mono a la derecha), separadas por `rule`. La seleccionada lleva resaltador detrás del título y un marcador lateral `ink`. Nunca tarjetas con iconos.
  - **Opción no disponible**: texto atenuado (`opacity-50`), cursor no permitido y la descripción se sustituye por el motivo escrito (p. ej. «No disponible con Sonido -ed: solo regulares»). El estado nunca se comunica solo con la opacidad.
- **Acceso directo**: botón secundario de bloque para ir a otra pantalla desde Inicio (Mi progreso, Listado de verbos). Borde `ink` 1 px, `rounded-sm`, fondo transparente que pasa a `paper-sunken` al pasar el puntero, altura ≥ 64 px. Título en Fraunces `text-xl`, un dato real en mono debajo (p. ej. «223 verbos», «3 sesiones · 80 %») y una flecha `→` tipográfica a la derecha. Sin iconos ni hojas.
- **Panel de sesión**: columna lateral de escritorio con dos paneles: el primero con el contador, el tally y las cifras en Fraunces con etiquetas mono; el segundo con los atajos de teclado como teclas (`kbd` con borde `rule-strong`). En móvil y tablet su contenido esencial (contador y tally) se mantiene encima de la hoja.
- **Segmentado** (10 / 20 / 50, Formas / Traducción): contenedor `paper-sunken`, opción activa `bg-ink text-paper`.
- **Marcas de progreso (tally)**: una raya vertical por ejercicio de la sesión. Pendiente `rule-strong`, actual `marker`, acierto `pen-green`, error `pen-red`. Sustituye a la barra de progreso.
- **Chip de metadato**: mono, `paper-sunken`, para `IRREGULAR`, `REGULAR`, `/t/`, `PÁG. 3`.
- **Resumen de progreso**: cifras grandes en Fraunces con su etiqueta debajo, dentro de un panel (en Inicio, «Tu cuaderno» en tres columnas; en Progreso, rejilla de dos). Niveles de dominio en otro panel y cada verbo practicado en su ficha, con el nivel escrito. Sin gráficos decorativos.
- **Selector fonético**: variante del campo de respuesta mediante `select` nativo, con opciones `/t/`, `/d/` y `/Id/`, etiqueta y foco visibles.
- **Acción de pronunciación**: botón secundario con icono de reproducir («Escuchar forma base», «Escuchar pasado»…), disponible tras responder; aviso en un bloque `paper-sunken` cuando no haya una voz inglesa disponible. En el listado de consulta, cada fila tiene un «Escuchar» que lee forma base, pasado y participio palabra por palabra, a velocidad 0,8, con una pausa corta entre palabras de la misma forma y otra mayor entre formas; la palabra que suena se resalta con `marker` y subrayado, y el botón pasa a «Detener» (icono de detener, borde `ink`) mientras lee. La voz se elige entre las del dispositivo priorizando inglés de EE. UU./R. U. y voces naturales (Natural, Neural, Google, Enhanced…), con velocidad 0,9; sin conexión solo se usan voces locales. No se usan servicios de voz externos.
- **Aviso PWA**: panel en flujo normal con el texto `ink-soft` a la izquierda y botones secundarios a la derecha («Actualizar ahora» con icono y borde `ink`, «Más tarde», «Entendido» con ✓). En Inicio informa de la disponibilidad offline o de una nueva versión; actualizar requiere una acción explícita y no interrumpe ejercicios. Sin modal ni superposición.
- **Buscador de consulta**: input de búsqueda con etiqueta visible, icono de lupa dentro, borde `rule-strong` (`pen-blue` con foco), texto `pen-blue`, un ejemplo como placeholder y botón secundario «Limpiar» con icono × a su lado. Usa el segmentado para Todos / Regulares / Irregulares y un contador anunciado como estado.
- **Listado de consulta**: tabla dentro de un panel, con cabecera `paper-sunken` y filas separadas por `rule` que pasan a `paper` al pasar el puntero o mientras suenan; en móvil, filas apiladas con etiquetas. Formas en Fraunces y contenido literal en `ink`; tipo y fonética como chips de metadato. Mensaje textual cuando no hay coincidencias.
- **Selector de verbos**: pantalla «Elegir verbos» que se abre desde Inicio con la opción «Personalizado» de la lista de modos. Reutiliza el buscador de consulta y su segmentado. Cada verbo es una fila con casilla nativa (`accent-ink`, objetivo ≥ 44 px): forma base en Fraunces, pasado y participio en sans `ink-soft` y chip de tipo; la fila elegida lleva resaltador `marker` detrás de la forma base y marcador lateral `ink`, como la lista de modos. Encima, un contador mono anunciado como estado («25 elegidos») y botones secundarios «Elegir los visibles» y «Quitar todos». La selección se guarda al momento en el dispositivo y el botón primario «Listo» vuelve a Inicio. Una sesión personalizada practica todos los verbos elegidos, así que el segmentado 10 / 20 / 50 se sustituye por un texto que lo explica.
- **Pie de página**: línea final centrada con borde superior `rule`, texto pequeño `ink-soft` y el enlace al autor en `pen-blue` subrayado, como el resto de enlaces. Visible en todas las pantallas salvo durante el ejercicio, para no distraer.

## 5. Layout

- **Mobile-first.** Diseñar a 360–390 px y escalar. Márgenes laterales `px-5` en móvil, `px-8` desde `md`.
- **Escala en pantallas grandes.** Todos los tamaños van en `rem`, y el tamaño raíz sube a 17 px desde 1280 px y a 18 px desde 1536 px, de modo que texto, controles y contenedores crecen juntos. En el ejercicio, los campos se reparten en dos columnas desde `xl`.
- Tres comportamientos según el ancho:

  | Dispositivo       | Ancho                                | Contenedor                    | Composición                                                                                                 |
  | ----------------- | ------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------- |
  | Móvil             | < 768 px                             | `max-w-xl`                    | Una columna. Acción primaria fija abajo.                                                                    |
  | Tablet            | `md` (768–1023 px)                   | `max-w-3xl`                   | Una columna más ancha; controles cortos por pares en dos columnas. Acción primaria en el flujo.             |
  | Escritorio        | `lg` (≥ 1024 px)                     | `max-w-6xl`                   | Dos columnas por pantalla: contenido principal + columna secundaria fija al desplazar (`sticky`).           |
  | Escritorio amplio | `xl` (≥ 1280 px) / `2xl` (≥ 1536 px) | `max-w-7xl` / `max-w-[90rem]` | Misma composición en dos columnas, con márgenes `px-12` y más separación para aprovechar pantallas grandes. |

- Columnas de escritorio por pantalla: **Inicio** (título, accesos directos y resumen del cuaderno | configuración de la sesión); **Ejercicio** (hoja | panel de sesión); **Resultados** (puntuación y acciones | respuestas); **Progreso** (cifras y niveles | verbos practicados); **Listado** (buscador y filtros en una fila, tabla a todo el ancho); **Elegir verbos** (igual que Listado, con las filas en dos o tres columnas).
- Acción primaria al alcance del pulgar: en móvil, fija en la parte inferior con `pb-[env(safe-area-inset-bottom)]`.
- Una tarea por pantalla: Inicio (elegir modo) → Ejercicio → Resultados; progreso, listado y selector de verbos se abren desde Inicio. La columna secundaria acompaña la tarea; no es un menú lateral ni un dashboard con gráficos.

Los modos Práctica, Examen, Errores y Revisiones usan el segmentado existente. En examen, no se revelan soluciones, marcas de acierto/error ni pronunciación hasta terminar.

## 6. Interacción y movimiento

- Flujo con teclado completo: `Enter` comprueba; `Enter` otra vez pasa al siguiente. `Tab` recorre los campos en orden.
- El foco va automáticamente al primer campo oculto al cargar cada ejercicio.
- Duraciones 120–220 ms con `--ease-pen`. Animaciones permitidas: trazo del ✓ y del tachado, aparición de la corrección, avance de la marca de progreso. Nada de rebotes, confeti ni transiciones de página largas.
- Respetar `prefers-reduced-motion`: sin animaciones de trazo, cambios instantáneos.
- Objetivos táctiles ≥ 44 × 44 px.

## 7. Voz y textos

- Interfaz en **español**; contenido de verbos en inglés tal como viene del PDF.
- Frases cortas, imperativas y concretas: «Completa las formas», «Comprobar», «Siguiente», «Repasar 3 errores».
- Mostrar el contenido del dataset **literal** (mayúsculas, barras, paréntesis: «Be/ am, are, is», «Do (Does)»).
