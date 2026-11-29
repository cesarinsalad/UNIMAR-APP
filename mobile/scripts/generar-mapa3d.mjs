/**
 * Empaqueta `src/features/mapa/escena3d/visor.ts` + `three` en un HTML 100 %
 * offline (sin URLs externas) y lo exporta como cadena TypeScript en
 * `src/features/mapa/escena3d/visor.generated.ts`.
 */
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRADA = join(RAIZ, 'src', 'features', 'mapa', 'escena3d', 'visor.ts');
const DESTINO = join(RAIZ, 'src', 'features', 'mapa', 'escena3d', 'visor.generated.ts');

async function construirHtml() {
  const res = await esbuild.build({
    entryPoints: [ENTRADA],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    target: ['es2020', 'chrome90', 'safari14'],
    logLevel: 'silent',
  });
  const jsCrudo = res.outputFiles[0]?.text ?? '';
  const jsSeguro = jsCrudo.replace(/<\/script/gi, '<\\/script');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  html, body, #app {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #ECF4E8;
    user-select: none;
    -webkit-user-select: none;
  }
</style>
</head>
<body>
<div id="app"></div>
<script>${jsSeguro}</script>
</body>
</html>`;
}

async function main() {
  const modoCheck = process.argv.includes('--check');
  const html = await construirHtml();
  const salida = `/* eslint-disable */
// GENERADO por scripts/generar-mapa3d.mjs — NO EDITAR A MANO.
// Regenerar: cd mobile && npm run mapa3d:gen

export const VISOR_MAPA_3D_HTML = ${JSON.stringify(html)};
`;

  if (modoCheck) {
    if (!existsSync(DESTINO)) {
      console.error('Falta visor.generated.ts. Ejecuta npm run mapa3d:gen.');
      process.exit(1);
    }
    const actual = readFileSync(DESTINO, 'utf8');
    if (actual !== salida) {
      console.error('visor.generated.ts está desactualizado. Ejecuta npm run mapa3d:gen.');
      process.exit(1);
    }
    console.log(`OK: visor 3D al día (${Math.round(Buffer.byteLength(html) / 1024)} KB).`);
    return;
  }

  writeFileSync(DESTINO, salida, 'utf8');
  console.log(`Generado visor 3D (${Math.round(Buffer.byteLength(html) / 1024)} KB) en ${DESTINO}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
