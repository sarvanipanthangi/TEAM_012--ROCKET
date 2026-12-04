// Build with esbuild.
//   node scripts/build.mjs           -> dist/ (hashed assets)
//   node scripts/build.mjs --serve   -> dev server with rebuild on request
//   node scripts/build.mjs --single  -> dist-single/nexora.html (everything inlined)
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serve = process.argv.includes('--serve');
const single = process.argv.includes('--single');
const outdir = path.join(root, single ? 'dist-single' : 'dist');
const loader = single ? 'dataurl' : 'file';

const options = {
  absWorkingDir: root,
  entryPoints: { app: 'src/main.jsx' },
  bundle: true,
  outdir,
  format: 'iife',
  jsx: 'automatic',
  target: ['es2020', 'chrome100', 'safari15.4', 'firefox100'],
  loader: { '.webp': loader, '.woff': loader },
  assetNames: 'assets/[name]-[hash]',
  minify: !serve,
  sourcemap: serve,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': JSON.stringify(serve ? 'development' : 'production') },
  logLevel: 'info',
};

await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });

if (serve) {
  await cp(path.join(root, 'index.html'), path.join(outdir, 'index.html'));
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: outdir, port: 5173 });
  console.log(`\nNEXORA dev server: http://localhost:${port}\n`);
} else {
  await esbuild.build(options);
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  if (!single) {
    await writeFile(path.join(outdir, 'index.html'), html);
  } else {
    const css = await readFile(path.join(outdir, 'app.css'), 'utf8');
    const js = (await readFile(path.join(outdir, 'app.js'), 'utf8')).replace(/<\/script/gi, '<\\/script');
    const page = html
      .replace('<link rel="stylesheet" href="./app.css" />', () => `<style>${css}</style>`)
      .replace('<script src="./app.js" defer></script>', () => `<script>${js}</script>`);
    await writeFile(path.join(outdir, 'nexora.html'), page);
    await rm(path.join(outdir, 'app.js'));
    await rm(path.join(outdir, 'app.css'));
    console.log(`dist-single/nexora.html  ${(page.length / 1024 / 1024).toFixed(2)} MB`);
  }
}
