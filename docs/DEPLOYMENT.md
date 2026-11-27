# Publicación en GitHub Pages

## Flujo preparado

El workflow `.github/workflows/pages.yml` valida formato, lint, pruebas,
compilación y recursos. Las solicitudes de cambio solo ejecutan validaciones.
Los envíos a `main` y las ejecuciones manuales desde `main` pueden publicar.

Node se toma de `.nvmrc` (24). Las acciones oficiales están fijadas a commits
verificados. El trabajo de compilación tiene lectura del repositorio; solo el
de publicación recibe `pages: write` e `id-token: write`.
Se publica exclusivamente `dist/`, nunca el repositorio completo.

## Activación y primera publicación

1. En GitHub, abrir Settings → Pages → Build and deployment.
2. Seleccionar **GitHub Actions** como origen.
3. Registrar los cambios y enviarlos a `main` cuando el usuario lo autorice.
4. Seguir la ejecución «Validar y publicar en GitHub Pages» en Actions.
5. Comprobar que los trabajos de validación y publicación terminan correctamente.
6. Abrir la URL devuelta por el trabajo de publicación.

URL prevista: [English Verb Trainer](https://diegonais.github.io/english-verb-trainer/).
Su publicación y disponibilidad deben comprobarse después del despliegue.

## Comprobación en el sitio publicado

- Abrir desde una sesión de navegador sin caché previa.
- Confirmar que JavaScript, CSS, fuentes e iconos responden correctamente.
- Verificar manifiesto, registro y ámbito del service worker bajo `/english-verb-trainer/`.
- Esperar el aviso de preparación offline, recargar y completar una sesión sin conexión.
- Comprobar preferencias y progreso después de cerrar y volver a abrir.
- Revisar inicio, ejercicios y resultados en móvil y escritorio.
- Registrar la URL final, SHA publicado, versión del paquete, ejecución de Actions y resultados.

La instalación real, pruebas Android/iOS y reproducción de voz siguen pendientes;
el usuario ha aplazado la instalación expresamente.

## Estado de preparación

- Versión del paquete: `0.0.0` (aún sin versión pública registrada).
- Base remota comprobada: commit `fcbbae4`.
- Ruta de Vite y PWA: `/english-verb-trainer/`.
- Configuración y verificador de compilación preparados localmente.
- Instalación limpia con `npm ci` y controles de formato, lint, 29 pruebas,
  compilación y verificación de recursos completados correctamente.
- El verificador rechaza un manifiesto cuyo ámbito sale de la ruta del proyecto;
  la compilación original se restauró y volvió a pasar la comprobación.
- Publicación, ejecución de Actions y comprobaciones en URL final pendientes.
- Auditoría previa: cuatro hallazgos moderados en dependencias de compilación de
  Workbox; cero al excluir dependencias de desarrollo. Detalles en [PWA.md](PWA.md).

Referencias: [workflows de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
y [origen de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
