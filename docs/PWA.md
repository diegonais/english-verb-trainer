# Instalación y funcionamiento sin conexión

La PWA se genera en la compilación de producción. En desarrollo (`npm run dev`)
no se registra un service worker, para evitar que la caché oculte cambios.

## Comprobación local

1. Ejecutar `npm run build`.
2. Ejecutar `npm run preview -- --host 127.0.0.1 --port 4173`.
3. Abrir `http://127.0.0.1:4173/english-verb-trainer/`.
4. Esperar el aviso «La aplicación está lista para practicar sin conexión».
5. Instalar desde la opción del navegador cuando esté disponible.
6. Cerrar y volver a abrir; desconectar la red y completar una sesión.

En producción se necesita HTTPS. La excepción de desarrollo es localhost.
La instalación depende del navegador y del sistema operativo; en iOS se realiza
desde Safari mediante «Añadir a pantalla de inicio».

## Recursos y actualizaciones

- Manifiesto, identificador, inicio y ámbito bajo `/english-verb-trainer/`.
- Iconos PNG de 192 y 512 px, icono adaptable de 512 px y Apple Touch de 180 px.
  Se regeneran en Windows con `./scripts/generate-icons.ps1`, usando el símbolo del favicon existente.
- Precaché de HTML, JavaScript, CSS, fuentes locales, iconos y manifiesto.
  El dataset literal está incorporado en el JavaScript de la aplicación.
- La navegación de la aplicación vuelve al HTML de la caché dentro de su ámbito.
- Las nuevas versiones se anuncian en Inicio y requieren «Actualizar ahora».
  El aviso no se muestra durante un ejercicio. «Más tarde» permite continuar.
- Se buscan actualizaciones al recuperar el foco, cambiar la visibilidad y cada hora.
  Si no se puede contactar al servidor, se conserva la versión guardada.
- La limpieza de cachés antiguas no modifica las claves de progreso de LocalStorage.
- Las voces de pronunciación dependen del dispositivo y pueden necesitar internet.
- El navegador puede eliminar la caché al liberar espacio; el primer acceso y una
  nueva preparación offline requieren conexión.

Implementación basada en la [documentación oficial de Vite PWA para React](https://vite-pwa-org.netlify.app/frameworks/react)
y su [gestión de recursos estáticos](https://vite-pwa-org.netlify.app/guide/static-assets).

## Evidencia local

- Compilación: manifiesto y service worker generados; 29 recursos en precaché,
  aproximadamente 761 KiB.
- Navegador integrado: aviso de preparación offline visible; servidor detenido y
  conexión HTTP comprobada como fallida; recarga correcta desde caché, sesión
  completa (1 acierto y 9 errores), nueva recarga y progreso conservado.
- Actualización: recompilación con un cambio temporal en el favicon; aviso de
  versión nueva visible, oculto durante la práctica; actualización explícita
  realizada y progreso conservado. El favicon original se restaura al finalizar.
- Chrome de Windows reconoce la aplicación y muestra «Instalar English Verb Trainer».
- Sitio publicado: recarga con perfil Offline de Chrome, recursos servidos por
  el service worker y ejercicio corregido correctamente sin conexión.
- Pendientes: completar instalación y reapertura en ventana independiente;
  prueba en modo avión en Android/iOS.

## Dependencias de compilación

`npm audit` reporta cuatro hallazgos moderados en la cadena
`vite-plugin-pwa → workbox-build → glob → minimatch`.
La corrección automática propuesta cambia la versión principal del plugin;
no se aplica sin revisar compatibilidad con Vite 8. Estas dependencias se usan
para compilar y no forman parte del código de la aplicación servido al usuario.
