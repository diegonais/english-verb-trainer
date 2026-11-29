# AGENTS.md — English Verb Trainer

Instrucciones para cualquier agente o herramienta de IA que trabaje en este repositorio (Claude Code, Codex, Cursor, Copilot, Gemini, etc.). **Este archivo es la única fuente de reglas para agentes.** Los archivos específicos de cada herramienta (`CLAUDE.md`, etc.) solo deben apuntar aquí; no añadas en ellos reglas propias que puedan contradecir este documento.

## 1. Qué es el proyecto

PWA para practicar verbos regulares e irregulares en inglés a partir de un PDF de clase. El usuario ve un verbo con una o varias formas ocultas, escribe sus respuestas, recibe corrección y continúa. Frontend puro: sin backend, sin base de datos, sin cuentas.

- Usuarios: hispanohablantes aprendiendo inglés. Interfaz en español.
- Uso en celular y computadora con una sola base de código; instalable y usable offline.

## 2. Fuentes de verdad

| Tema                      | Dónde                                                                                           | Regla                                                                                   |
| ------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Alcance y funcionalidades | Notion · página `english-verb-trainer`                                                          | No añadir funcionalidades fuera del alcance sin que el usuario lo pida.                 |
| Fases, tareas y bitácora  | Notion · subpágina `desarrollo`                                                                 | Trabajar solo en la fase actual. Ver §4.                                                |
| Dataset de verbos         | Notion · subpágina `dataset_json` → `src/data/verbs.json`                                       | Copia literal. Ver §5.                                                                  |
| Diseño visual             | [`docs/DESIGN.md`](docs/DESIGN.md) + [`docs/design-reference.html`](docs/design-reference.html) | Obligatorio para cualquier cambio de UI. Ver §7.                                        |
| Reglas para agentes       | Este archivo                                                                                    | Si algo aquí está desactualizado, proponlo al usuario y actualízalo en el mismo cambio. |

Si una fuente contradice a otra, **para y pregunta al usuario**; no elijas por tu cuenta.

## 3. Stack (cerrado)

| Pieza              | Elección                                                                               |
| ------------------ | -------------------------------------------------------------------------------------- |
| UI                 | React 19 + TypeScript (modo `strict`)                                                  |
| Build              | Vite                                                                                   |
| Estilos            | Tailwind CSS v4 con `@tailwindcss/vite`; tokens vía `@theme` en `src/styles/index.css` |
| PWA                | `vite-plugin-pwa`                                                                      |
| Persistencia       | `localStorage` (claves versionadas, ver §6)                                            |
| Voz                | Web Speech API (`speechSynthesis`), con degradación si no hay voces                    |
| Tests              | Vitest para la lógica pura (`src/lib`)                                                 |
| Calidad            | oxlint (linter de la plantilla de Vite, `.oxlintrc.json`) + Prettier                   |
| Gestor de paquetes | **npm** (un solo `package-lock.json`; no usar pnpm/yarn/bun)                           |
| Node               | LTS actual (24.x); fijar en `.nvmrc` y en GitHub Actions                               |
| Hosting            | GitHub Pages vía GitHub Actions; `base: '/english-verb-trainer/'` en `vite.config.ts`  |
| Fuentes            | Autoalojadas con `@fontsource-variable/*` (nunca CDN en la app)                        |

No añadas dependencias fuera de esta tabla sin preguntar. En particular, **no** introducir: librerías de estado global (Redux, Zustand…), librerías de componentes (MUI, shadcn, Chakra…), librerías de animación (Framer Motion…), CSS-in-JS, ni React Router mientras baste con estado local. Si llegara a hacer falta enrutado, usar `HashRouter` (GitHub Pages es hosting estático).

## 4. Forma de trabajo por fases

Las fases están en Notion › `desarrollo`: 1 Inicialización · 2 Interfaz y práctica principal · 3 Progreso y modos adicionales · 4 PWA · 5 Pruebas y despliegue. La sección 6 define la mejora posterior «Listado de verbos», solicitada por el usuario.

- Trabaja **solo** en la fase que el usuario indique. No adelantes trabajo de fases posteriores (p. ej. no configures el service worker durante la fase 2).
- Cada fase tiene un criterio de cierre en Notion. No la des por terminada sin cumplirlo.
- **No marques tareas como completadas sin evidencia** (comando ejecutado, test pasado, captura o enlace). Si tienes acceso a Notion, actualiza la checklist y la bitácora de `desarrollo` al terminar; si no, deja al usuario un resumen listo para pegar.
- Cambios pequeños y revisables. Un commit por unidad lógica.

## 5. Dataset — reglas estrictas

El contenido de `src/data/verbs.json` es una **copia literal** del PDF de clase (223 registros: 154 irregulares, 69 regulares). Por decisión del usuario:

- **No corregir, normalizar ni ampliar** formas, traducciones, mayúsculas, ortografía o clasificaciones fonéticas. Ejemplos que se conservan tal cual: `"Be/ am, are, is"`, `"Do (Does)"`, `"Planed"`, `"Oir"`, `["Retar","Retar"]`, `"Traer Llevar"`.
- **No eliminar duplicados** entre listas: `Learn` (id 70 irregular y id 207 regular) y `Show` (id 100 y id 218) existen dos veces a propósito.
- Cualquier transformación necesaria para comparar respuestas se hace **en tiempo de ejecución** en `src/lib`, nunca editando el JSON.
- Si detectas un posible error en los datos, menciónalo al usuario; no lo arregles.

Forma del registro (tipar en `src/types/verb.ts`):

```ts
type VerbType = 'regular' | 'irregular'
type EdSound = '/Id/' | '/t/' | '/d/'

interface Verb {
  id: number // 1..223, único
  type: VerbType
  baseForm: string // texto literal del PDF
  simplePast: string[] // variantes válidas, ≥ 1
  pastParticiple: string[] // variantes válidas, ≥ 1
  translations: string[] // ≥ 1
  edSound: EdSound | null // solo regulares
  sourcePage: number // página del PDF (1–5)
}
```

### Validación de respuestas (lógica en `src/lib`, con tests)

- Comparación tolerante: `trim`, espacios internos colapsados, sin distinguir mayúsculas.
- Una respuesta es correcta si coincide con **cualquiera** de las variantes del array.
- Al mostrar la solución, enseñar **todas** las variantes.
- Decisiones acordadas con el usuario: aceptar cada forma base compuesta por separado (be/am/are/is, do/does); ignorar tildes en traducciones; aceptar cada significado por separado en cadenas como «Traer Llevar». Mantener expresiones completas como «Dar zancadas» y mostrar siempre las soluciones literales del dataset.

## 6. Arquitectura y convenciones de código

Estructura objetivo (crear carpetas solo cuando se necesiten):

```
src/
  data/verbs.json        # dataset literal
  types/verb.ts          # tipos del dominio
  lib/                   # lógica pura y testeable: normalize, validate, session, storage
  features/<pantalla>/   # home, practice, results… (componentes + hooks de cada pantalla)
  components/ui/         # componentes base de docs/DESIGN.md §4
  styles/index.css       # Tailwind + tokens @theme
  App.tsx, main.tsx
```

- La lógica de negocio va en `src/lib` como funciones puras sin React; los componentes solo orquestan.
- Estado con `useState`/`useReducer` y hooks propios. Sin contexto global salvo necesidad real.
- `localStorage` solo a través de `src/lib/storage.ts`, con claves prefijadas y versionadas (`evt:v1:<clave>`) y lectura defensiva (JSON inválido → valores por defecto).
- Aleatoriedad inyectable (pasar el generador como parámetro) para poder testear.
- Identificadores, código y comentarios en **inglés**; textos de interfaz y documentación en **español**.
- Componentes en `PascalCase.tsx`, utilidades en `camelCase.ts`. Exportaciones con nombre (sin `export default`, salvo donde la herramienta lo exija).
- Nada de `any`; nada de `// @ts-ignore` sin comentario que lo justifique.

## 7. Diseño — obligatorio

Lee [`docs/DESIGN.md`](docs/DESIGN.md) antes de tocar cualquier UI. Resumen no negociable:

- Concepto «cuaderno corregido»: tinta negra = contenido, azul = lo que escribe el usuario, amarillo = lo que hay que completar, rojo = error/corrección, verde = acierto. Ningún color fuera de su significado.
- Tres familias: Fraunces (verbos y respuestas), Instrument Sans (interfaz), JetBrains Mono (metadatos).
- Usa solo los tokens del tema (`bg-paper`, `text-ink`, `text-pen-red`…). **Prohibido** hex sueltos, colores por defecto de Tailwind (`blue-500`, `gray-200`…) y estilos en línea para color/tipografía.
- Usa los componentes de `DESIGN.md §4`. Si necesitas uno nuevo, añádelo primero al documento.
- Mobile-first, accesible (AA, foco visible, estado nunca solo por color, objetivos ≥ 44 px), flujo completo con teclado y `prefers-reduced-motion`.
- Evita la estética genérica de IA (degradados, glass, rejillas de tarjetas con iconos, emojis, sombras difusas). Ver `DESIGN.md §1`.

## 8. Comandos

```bash
npm install
npm run dev            # servidor local (http://localhost:5173/english-verb-trainer/)
npm run build          # tsc -b + build de producción en dist/
npm run preview        # servir dist/
npm run lint           # oxlint
npm run typecheck      # tsc -b sin build
npm run test           # vitest run
npm run test:watch     # vitest en modo observación
npm run format         # prettier --write .
npm run format:check   # prettier --check .
```

Antes de dar por terminado un cambio de código: `npm run format:check`, `npm run lint`, `npm run test` y `npm run build` deben pasar sin errores. Si alguno falla, dilo explícitamente con la salida.

## 9. Git

- Rama principal: `main`. Despliegue automático desde `main` (fase 5).
- Mensajes con Conventional Commits completos y en español:
  - Título `tipo(ámbito): descripción`, siempre con ámbito. Ejemplos: `feat(practice): selección de modo regular/irregular`, `fix(validation): …`, `docs(design): …`, `test(lib): …`, `chore(deps): …`.
  - Cuerpo con una línea de propósito y una lista de lo realizado.
  - Describe qué se hizo, nunca la fase o etapa de planificación (nada de «fase 1», «sprint», etc.).
  - Sin firmas ni líneas `Co-Authored-By` de herramientas de IA.
- Autor de los commits: `diegonais` (configurado en el `git config` local del repositorio; no cambiarlo).
- No hacer commit ni push salvo que el usuario lo pida.
- No subir secretos, `.env`, datos personales ni el PDF original.

## 9.1 Licencia

- El código está bajo licencia MIT ([`LICENSE`](LICENSE)), a nombre de diegonais.
- El dataset de verbos es **material de clase**: pertenece a sus autores y queda excluido de la licencia MIT (ver la sección «Contenido excluido» de `LICENSE`). No cambies la licencia ni elimines esa exclusión, y no presentes el dataset como contenido propio del proyecto (README, `package.json`, manifiesto PWA, etc.).
- `package.json` debe declarar `"license": "MIT"`.

## 10. Límites

- No añadir backend, autenticación, analítica, Supabase ni servicios externos (previsto solo como posible futuro).
- No cambiar el stack, la estructura del dataset ni el sistema de diseño sin acuerdo del usuario.
- Ante ambigüedad en alcance, datos o diseño: preguntar antes de implementar.
