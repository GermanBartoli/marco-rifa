import estilo from "./ganadores.css";
import interaccion from "./revelacion.html";

const sitio = "https://marco-sorteo.bartoligerman497.workers.dev";
const premios = [
  ["Plan de 3 meses", "Solaz Club", "club.webp"],
  ["5 kg de asado", "La Granja de Tello", "tello-mercado.png"],
  ["Prenda a elección", "UEME", "remera-gris.webp"],
  ["Proteína + creatina", "MAG Suplementos", "deportista-creatina-mag.png"],
  ["Desayuno o merienda", "Lo de Lola", "desayuno-lola.webp"],
];

function seccion(panel: boolean) {
  const filas = premios.map(([nombre, marca, imagen], i) => `<li data-premio="${i+1}">
    <div class="puesto"><span>${i+1}</span><small>PREMIO</small></div>
    <img width="76" height="64" loading="lazy" alt="" src="${sitio}/${imagen}">
    <div class="premio-nombre"><strong>${nombre}</strong><small>${marca}</small></div>
    <div class="resultado-premio"><span class="boleto" hidden></span><strong class="titular">Por sortear</strong></div>
    ${panel ? '<button class="accion-sorteo" disabled></button>' : ""}
  </li>`).join("");
  return `<style>${estilo}</style><section id="ganadores" data-panel="${panel}" aria-labelledby="titulo-ganadores">
    ${panel ? "" : `<dialog class="celebracion" aria-labelledby="nombre-celebrado" aria-describedby="premio-celebrado numero-celebrado">
      <div class="lluvia" aria-hidden="true"></div>
      <div class="presentacion"><p class="premio-en-vivo" id="premio-celebrado"></p>
      <strong class="nombre-en-vivo" id="nombre-celebrado"></strong><span class="numero-en-vivo" id="numero-celebrado"></span></div>
      <form method="dialog"><button autofocus>Cerrar</button></form></dialog>`}
    <div class="escenario"><div class="marcador"><h2 id="titulo-ganadores">Ganadores<span>.</span></h2>
    <p class="anuncio" aria-live="polite">Los cinco premios del sorteo de Marco.</p><p class="avance">Resultados en vivo</p></div></div>
    <div class="acta">${panel ? `<details open><summary>Reglas del sorteo</summary><p>Cada número vendido participa una vez. Identificamos a cada persona por su WhatsApp. Al ganar se excluyen sus demás números. Podés sortear los premios en cualquier orden. Eliminar un resultado lo retira de la página y vuelve a habilitar los números vendidos de esa persona.</p></details>` : ""}
    <ol>${filas}</ol><p class="mensaje-sorteo" role="status"></p>
    <details><summary>Cómo se elige el número ganador</summary><p>El servidor genera un valor aleatorio con Web Crypto. Mediante muestreo por rechazo descarta los valores que darían ventaja a algún número. Así, cada número habilitado tiene la misma probabilidad de salir.</p></details>
    ${panel ? '<button class="exportar" disabled>Exportar resultados (JSON)</button>' : ""}</div></section>${interaccion}`;
}

export const seccionGanadores = seccion(false);
export const panelGanadores = `<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ganadores · Panel de Marco</title>
<link rel="stylesheet" href="${sitio}/estilos.css"><main><nav aria-label="Panel del sorteo"><a href="/panel/rifa">Volver al panel de la rifa</a> · <a href="${sitio}/#ganadores" target="_blank" rel="noopener">Abrir transmisión</a></nav>${seccion(true)}</main></html>`;
