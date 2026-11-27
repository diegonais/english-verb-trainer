# English Verb Trainer

Aplicación para practicar verbos regulares e irregulares en inglés, con interfaz en español.
Incluye práctica, examen, repaso de errores, revisiones, clasificación fonética y progreso local.

[Abrir la aplicación](https://diegonais.github.io/english-verb-trainer/).

## Desarrollo

Requiere Node 24 y npm. La versión de Node está definida en `.nvmrc`.

```sh
npm ci
npm run dev
```

Abrir [la aplicación local](http://localhost:5173/english-verb-trainer/).

## Calidad y compilación

```sh
npm run format:check
npm run lint
npm run test
npm run build
npm run verify:build
```

`verify:build` comprueba rutas, manifiesto, dimensiones de iconos, precaché, fuentes
y presencia del dataset en la compilación antes de publicar.

Para probar la PWA, ejecutar `npm run preview`. Consultar
[instalación y caché](docs/PWA.md), [reglas del progreso](docs/PROGRESS.md)
y [procedimiento de despliegue](docs/DEPLOYMENT.md).

## Licencia y material de clase

El código tiene licencia MIT, a nombre de diegonais.
El dataset de 223 registros es material de clase de sus autores y queda
**excluido de la licencia MIT**. Se conserva literalmente, incluidas variantes,
clasificaciones y posibles errores del material original. Consultar [LICENSE](LICENSE).

El progreso se guarda en el navegador y dispositivo utilizados; no hay cuentas,
backend ni sincronización entre dispositivos.
