import { build } from "esbuild";
const descargas = await build({
  entryPoints: ["src/descargas.mjs"],
  bundle: true,
  minify: true,
  write: false,
  format: "esm",
  target: "es2022",
});
await build({
  define: { MODULO_DESCARGAS: JSON.stringify(descargas.outputFiles[0].text) },
  entryPoints: ["src/servidor.ts"],
  outfile: "dist/worker.mjs",
  bundle: true,
  format: "esm",
  target: "es2022",
  loader: {
    ".sql": "text",
    ".css": "text",
    ".html": "text",
    ".webp": "binary",
    ".png": "binary",
    ".woff2": "binary",
    ".jpg": "binary",
    ".svg": "text",
  },
});
