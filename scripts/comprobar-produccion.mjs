import assert from "node:assert/strict";

async function consultar(url) {
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

async function comprobarAcceso(url) {
  const respuesta = await consultar(url);
  assert.equal(respuesta.status, 302, "Cloudflare Access debe verificar el acceso al panel");
  const destino = new URL(respuesta.headers.get("location"));
  assert.equal(destino.origin, "https://super-lab-0072.cloudflareaccess.com");
  assert.equal(destino.pathname, "/cdn-cgi/access/login/" + new URL(url).hostname);
}

const ganadores = await consultar("https://marco-sorteo.bartoligerman497.workers.dev/api/ganadores");
assert.equal(ganadores.status, 200);
assert.ok(Array.isArray(await ganadores.json()), "La tabla de ganadores debe estar disponible");

const panel = "https://panel-rifa-marco.bartoligerman497.workers.dev/panel/rifa";
const entrada = await consultar("https://marco-sorteo.bartoligerman497.workers.dev/admin");
assert.equal(entrada.status, 303);
assert.equal(entrada.headers.get("location"), panel);
await comprobarAcceso(panel);

const respuesta = await consultar("https://marco-sorteo.bartoligerman497.workers.dev/api/tablero");
assert.equal(respuesta.status, 200);
const { numeros } = await respuesta.json();
assert.deepEqual(numeros.map(fila => fila.numero).sort((a, b) => a - b), Array.from({ length: 200 }, (_, i) => i + 1), "El tablero debe contener cada número del 1 al 200");
