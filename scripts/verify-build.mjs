import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = path.join(root, 'dist')
const base = '/english-verb-trainer/'
const origin = 'https://diegonais.github.io'
const start = new URL(base, origin)
const html = await readFile(path.join(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(path.join(dist, 'manifest.webmanifest'), 'utf8'))
const worker = await readFile(path.join(dist, 'sw.js'), 'utf8')
const precache = new Set([...worker.matchAll(/url:"([^"]+)"/g)].map((match) => match[1]))

async function localResource(reference) {
  const url = new URL(reference, start)
  assert.equal(url.origin, origin, 'No se permiten recursos externos en la aplicación')
  assert.ok(
    url.pathname.startsWith(base),
    'El recurso queda fuera de la ruta del proyecto: ' + reference,
  )
  const relative = decodeURIComponent(url.pathname.slice(base.length))
  const target = path.resolve(dist, relative)
  assert.ok(target.startsWith(dist + path.sep), 'Ruta de recurso inválida')
  assert.ok((await stat(target)).isFile(), 'Recurso ausente: ' + reference)
  return { target, relative }
}

assert.equal(manifest.id, base)
assert.equal(manifest.start_url, base)
assert.equal(manifest.scope, base)
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.lang, 'es')
assert.ok(manifest.icons.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any'))
assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any'))
assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable'))

for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const { relative } = await localResource(match[1])
  assert.ok(precache.has(relative), 'Recurso HTML fuera de la precaché: ' + relative)
}
for (const icon of manifest.icons) {
  const { target, relative } = await localResource(icon.src)
  assert.ok(precache.has(relative), 'Icono fuera de la precaché')
  const png = await readFile(target)
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  const [width, height] = icon.sizes.split('x').map(Number)
  assert.equal(png.readUInt32BE(16), width)
  assert.equal(png.readUInt32BE(20), height)
}
for (const reference of precache) await localResource(reference)
assert.ok(precache.has('index.html'))
assert.ok(precache.has('manifest.webmanifest'))
assert.ok(
  worker.includes(base + 'index.html'),
  'Falta la navegación de respaldo bajo la ruta del proyecto',
)

const assets = await readdir(path.join(dist, 'assets'))
const javascript = (
  await Promise.all(
    assets
      .filter((name) => name.endsWith('.js'))
      .map((name) => readFile(path.join(dist, 'assets', name), 'utf8')),
  )
).join('\n')
assert.ok(
  javascript.includes(base + 'sw.js'),
  'El registro del service worker debe respetar la ruta base',
)
for (const name of assets) {
  assert.ok(precache.has('assets/' + name), 'Recurso de aplicación fuera de la precaché: ' + name)
}
for (const font of ['fraunces', 'instrument-sans', 'jetbrains-mono']) {
  assert.ok(
    assets.some((name) => name.startsWith(font) && name.endsWith('.woff2')),
    'Fuente local ausente: ' + font,
  )
}
const verbs = JSON.parse(await readFile(path.join(root, 'src/data/verbs.json'), 'utf8'))
assert.equal(verbs.length, 223)
for (const verb of verbs)
  assert.ok(javascript.includes(verb.baseForm), 'Verbo ausente de la compilación: ' + verb.id)
const metadata = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
assert.equal(metadata.license, 'MIT')
console.log(
  `Compilación verificada: ${precache.size} recursos locales, iconos válidos, tres fuentes y 223 verbos bajo ${base} (versión ${metadata.version}).`,
)
