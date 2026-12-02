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

URL publicada: [English Verb Trainer](https://diegonais.github.io/english-verb-trainer/).

## Comprobación en el sitio publicado

- Abrir desde una sesión de navegador sin caché previa.
- Confirmar que JavaScript, CSS, fuentes e iconos responden correctamente.
- Verificar manifiesto, registro y ámbito del service worker bajo `/english-verb-trainer/`.
- Esperar el aviso de preparación offline, recargar y completar una sesión sin conexión.
- Comprobar preferencias y progreso después de cerrar y volver a abrir.
- Revisar inicio, ejercicios y resultados en móvil y escritorio.
- Registrar la URL final, SHA publicado, versión del paquete, ejecución de Actions y resultados.

La instalación real, el uso sin conexión y la voz audible se comprobaron en Android
el 1 de diciembre de 2026. iOS queda sin probar por falta de dispositivo.

## Publicación y evidencia

- Versión del paquete publicada: `1.0.0` (primera publicación: `0.0.0`).
- Primera publicación: commit `bfa07e2`, el 27 de noviembre de 2026.
- [Ejecución de Actions](https://github.com/diegonais/english-verb-trainer/actions/runs/46069780641):
  validación, compilación, verificación de recursos y publicación correctas.
  La primera publicación se adelantó a la habilitación de Pages y falló;
  se habilitó GitHub Actions como origen y el segundo intento terminó correctamente.
- Ruta de Vite y PWA: `/english-verb-trainer/`.
- Configuración y verificador de compilación preparados localmente.
- Instalación limpia con `npm ci` y controles de formato, lint, 29 pruebas,
  compilación y verificación de recursos completados correctamente.
- El verificador rechaza un manifiesto cuyo ámbito sale de la ruta del proyecto;
  la compilación original se restauró y volvió a pasar la comprobación.
- Sitio y 23 recursos únicos de precaché responden con HTTP 200. Manifiesto,
  inicio, ámbito y rutas comprobados bajo la ruta del proyecto.
- Sesión pública de 10 ejercicios completada, con 1 acierto y 9 errores;
  progreso conservado tras recargar. Vista móvil de 390×844 revisada y consola sin errores.
- Chrome de Windows, perfil de red Offline: recarga servida por el service worker
  (HTML, JS, CSS, fuentes e iconos) y ejercicio corregido correctamente sin conexión.
  Se restauró el perfil No throttling al finalizar.
- Instalación real, uso sin conexión y voz audible comprobados después en Android
  (ver «Versión 1.0.0»). iOS sin probar.
- Auditoría previa: cuatro hallazgos moderados en dependencias de compilación de
  Workbox; cero al excluir dependencias de desarrollo. Detalles en [PWA.md](PWA.md).

## Versión 1.0.0

- Fecha: 1 de diciembre de 2026. Primera versión completa: práctica, examen, repaso,
  progreso, listado con pronunciación, PWA instalable y diseño para móvil, tablet y escritorio.
- Android (Samsung Galaxy A55, Chrome 158): instalación como aplicación, apertura
  independiente, recarga sin conexión desde el service worker y voz inglesa audible.
- Pendiente no bloqueante: comprobar el aviso de actualización en el móvil con la
  siguiente publicación y probar en iOS cuando haya un dispositivo.

Referencias: [workflows de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
y [origen de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
