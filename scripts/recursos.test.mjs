import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// El paquete incluye un decodificador de recursos para entornos sin fromBase64.
// La otra suite carga el mismo Worker con las capacidades normales del entorno.
async function cargarWorker() {
  const anterior = Object.getOwnPropertyDescriptor(Uint8Array, "fromBase64");
  try {
    Object.defineProperty(Uint8Array, "fromBase64", { configurable: true, value: undefined });
    return (await import("../dist/worker.mjs")).default;
  } finally {
    if (anterior) Object.defineProperty(Uint8Array, "fromBase64", anterior);
    else Reflect.deleteProperty(Uint8Array, "fromBase64");
  }
}
const worker = await cargarWorker();
const origen = "https://rifa.interna";
const env = { CLAVE_MARCO: "demo", DB: { prepare: () => ({ first: async () => null }) } };
const solicitar = (ruta, opciones = {}, entorno = env) =>
  worker.fetch(new Request(new URL(ruta, origen), opciones), entorno);
const enviar = (ruta, body) =>
  solicitar(ruta, {
    method: "POST",
    body,
    headers: { Origin: origen, Authorization: "Basic " + btoa("marco:demo") },
  });

test("El alias conserva los parámetros y los recursos devuelven solo cabeceras en HEAD", async () => {
  const alias = await solicitar("https://marco-rifa.bartoligerman497.workers.dev/?origen=prueba");
  assert.equal(alias.status, 302);
  assert.equal(
    alias.headers.get("Location"),
    "https://marco-sorteo.bartoligerman497.workers.dev/?origen=prueba",
  );
  for (const ruta of [
    "/",
    "/portada-social.jpg",
    "/marco-rifa-social.jpg",
    "/marco-fondo-gris-social.jpg",
    "/favicon.svg",
  ]) {
    const r = await solicitar(ruta, { method: "HEAD" });
    assert.equal(r.status, 200);
    assert.ok(r.headers.has("content-type"));
    assert.equal(await r.text(), "");
  }
  assert.equal((await solicitar("/inexistente")).status, 404);
});
test("La portada, los estilos y las descargas conservan contenido y tipos de respuesta", async () => {
  for (const [ruta, tipo] of [
    ["/", "text/html"],
    ["/favicon.svg", "image/svg+xml"],
    ["/solaz.svg", "image/svg+xml"],
    ["/pista.css", "text/css"],
    ["/estilos.css", "text/css"],
    ["/descargas.js", "text/javascript"],
  ]) {
    const r = await solicitar(ruta);
    assert.equal(r.status, 200);
    assert.ok(r.headers.get("content-type").startsWith(tipo), ruta);
    const contenido = await r.text();
    assert.ok(contenido.length > 20);
    if (ruta === "/") assert.doesNotMatch(contenido, /<!--GANADORES-->/);
  }
  for (const [ruta, archivo] of [
    ["/marco.webp", "src/marco.webp"],
    ["/dm-sans.woff2", "originales/fuentes/dm-sans.woff2"],
    ["/portada-social.jpg", "originales/portada-social.jpg"],
  ]) {
    const r = await solicitar(ruta);
    assert.deepEqual(
      Buffer.from(await r.arrayBuffer()),
      readFileSync(new URL("../" + archivo, import.meta.url)),
    );
  }
});
test("La portada admite solo las personalizaciones presentes", async (t) => {
  const cambios = new Map();
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "HTMLRewriter");
  class Reescritor {
    on(selector, funciones) {
      funciones.element({ setInnerContent: (texto) => cambios.set(selector, texto) });
      return this;
    }
    transform(respuesta) {
      return respuesta;
    }
  }
  Object.defineProperty(globalThis, "HTMLRewriter", { value: Reescritor, configurable: true });
  t.after(() => {
    if (anterior) Object.defineProperty(globalThis, "HTMLRewriter", anterior);
    else Reflect.deleteProperty(globalThis, "HTMLRewriter");
  });
  const DB = {
    prepare: () => ({
      first: async () => ({ encabezado: "Prueba", destacado: "", historia: "Recorrido" }),
    }),
  };
  assert.equal((await solicitar("/", {}, { DB })).status, 200);
  assert.deepEqual(
    [...cambios],
    [
      ["#portada h1 span", "Prueba"],
      [".historia > div > p", "Recorrido"],
    ],
  );
  const sinPortada = await solicitar(
    "/",
    {},
    {
      DB: {
        prepare: () => ({
          first: async () => {
            throw Error("Sin edición");
          },
        }),
      },
    },
  );
  assert.equal(sinPortada.status, 200);
});
test("La reproducción del video conserva el rango y el estado del origen", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, opciones) => {
    assert.ok(url.endsWith("/entrenar.mp4"));
    if (opciones.method === "HEAD") return new Response(null, { status: 404 });
    assert.equal(opciones.headers.Range, "bytes=0-2");
    return new Response("abc", { status: 206, headers: { "Content-Range": "bytes 0-2/10" } });
  });
  const video = await solicitar("/videos/entrenar.mp4", { headers: { Range: "bytes=0-2" } });
  assert.equal(video.status, 206);
  assert.equal(video.headers.get("Content-Type"), "video/mp4");
  assert.equal(video.headers.get("Content-Range"), "bytes 0-2/10");
  assert.equal(await video.text(), "abc");
  assert.equal((await solicitar("/videos/entrenar.mp4", { method: "HEAD" })).status, 404);
});
test("El panel protege las escrituras y rechaza acciones, sorteos y cuerpos inválidos", async () => {
  assert.equal(
    (await solicitar("/api/reservas", { method: "POST", headers: { Origin: "https://otro.test" } }))
      .status,
    403,
  );
  for (const cuerpo of ["{", '{"premio":6}'])
    assert.equal((await enviar("/admin/ganadores", cuerpo)).status, 400);
  for (const cuerpo of ["{", '{"accion":"otra"}', '{"accion":"pagar","numero":1}'])
    assert.equal((await enviar("/admin/actualizar", cuerpo)).status, 400);
  for (const ruta of ["/admin", "/admin/ganadores"]) {
    const r = await solicitar(ruta, { headers: { Authorization: "Basic " + btoa("marco:demo") } });
    assert.equal(r.status, 200);
    assert.match(r.headers.get("Content-Type"), /text\/html/);
  }
});
test("Los fallos internos no exponen los detalles de la base", async (t) => {
  const avisos = t.mock.method(console, "error", () => {});
  const r = await solicitar(
    "/api/tablero",
    {},
    {
      DB: {
        prepare() {
          throw Error("detalle privado");
        },
      },
    },
  );
  assert.equal(r.status, 500);
  assert.doesNotMatch(await r.text(), /detalle privado/);
  assert.equal(avisos.mock.callCount(), 1);
});
