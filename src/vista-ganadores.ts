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
    ${panel ? '<button class="accion-sorteo" hidden disabled>Sortear premio</button><div class="contacto-ganador" hidden><a class="contactar" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a><button class="copiar-mensaje" type="button">Copiar mensaje</button><textarea aria-label="Mensaje para copiar" readonly hidden></textarea><small role="status"></small></div>' : ""}
  </li>`).join("");
  return `<style>${estilo}</style><section id="ganadores" data-panel="${panel}" aria-labelledby="titulo-ganadores">
    <dialog class="celebracion" aria-labelledby="nombre-celebrado" aria-describedby="premio-celebrado numero-celebrado">
      <div class="lluvia" aria-hidden="true"></div>
      <div class="presentacion"><p class="premio-en-vivo" id="premio-celebrado"></p>
      <strong class="nombre-en-vivo" id="nombre-celebrado"></strong><span class="numero-en-vivo" id="numero-celebrado"></span></div>
      <form method="dialog"><button autofocus>Cerrar</button></form></dialog>
    <div class="escenario"><div class="marcador"><h2 id="titulo-ganadores">Ganadores<span>.</span></h2>
    <p class="anuncio" aria-live="polite">Los cinco premios del sorteo de Marco.</p><p class="avance">Resultados en vivo</p></div></div>
    <div class="acta">${panel ? `<div class="info-sorteo"><strong>Reglas del sorteo</strong><p>Cada número vendido participa una vez. Identificamos a cada persona por su WhatsApp. Al ganar se excluyen sus demás números. Los resultados publicados son definitivos.</p></div>` : ""}
    <ol>${filas}</ol><p class="mensaje-sorteo" role="status"></p>
    <div class="info-sorteo"><strong>Cómo se elige el número ganador</strong><p>El servidor genera un valor aleatorio con Web Crypto. Mediante muestreo por rechazo descarta los valores que darían ventaja a algún número. Así, cada número habilitado tiene la misma probabilidad de salir.</p></div>
    ${panel ? '<div class="descargas-ganadores"><button data-formato="excel" disabled>Descargar Excel</button><button data-formato="pdf" disabled>Descargar PDF</button></div>' : ""}</div></section>${interaccion}`;
}

export const seccionGanadores = seccion(false);
export const panelGanadores = `<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ganadores · Panel de Marco</title>
<link rel="stylesheet" href="${sitio}/estilos.css"><main><nav aria-label="Panel del sorteo"><a href="/panel/rifa">Volver al panel de la rifa</a> · <a href="${sitio}/#ganadores" target="_blank" rel="noopener">Abrir transmisión</a></nav>${seccion(true)}</main></html>`;
