<p align="center"><img src="src/favicon.svg" alt="Sorteo de Marco" width="104" /></p>

<h1 align="center">Sorteo de Marco</h1>

<p align="center"><strong>Tablero del sorteo a beneficio de Marco con 200 números.</strong></p>

<p align="center">
  <a href="https://github.com/GermanBartoli/marco-rifa/releases"><img src="https://img.shields.io/github/v/release/GermanBartoli/marco-rifa?label=versi%C3%B3n&amp;style=flat-square&amp;color=26588d" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Tecnolog%C3%ADa-TypeScript%20%2B%20Cloudflare%20Workers-26588d?style=flat-square" alt="Tecnología · TypeScript + Cloudflare Workers" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-200%20n%C3%BAmeros-26588d?style=flat-square" alt="Función · 200 números" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Reservas-26588d?style=flat-square" alt="Función · Reservas" />
</p>

<p align="center">
  <a href="https://marco-sorteo.bartoligerman497.workers.dev/">Abrir el sitio</a> ·
  <a href="#desarrollo">Desarrollo</a> ·
  <a href="#administración">Administración</a>
</p>

![Sorteo de Marco](originales/portada-social.jpg)

La dirección pública es https://marco-sorteo.bartoligerman497.workers.dev/. El Worker de esa dirección reenvía las solicitudes al servicio existente mediante el enlace privado SORTEO.

## Desarrollo

Node.js 24 y TypeScript. Ejecutar `npm ci`, `npm run build` y `npm test`. El Worker sirve la interfaz y consulta Cloudflare D1. Cada push a main ejecuta el flujo de publicación con el secreto de GitHub `CLOUDFLARE_API_TOKEN`.

## Administración

El panel `/admin` abre Bóveda Bartoli. Cloudflare Access verifica el correo. Luego Marco ingresa con el usuario y la contraseña de la rifa, y el panel comprueba su permiso antes de consultar las reservas mediante un enlace privado entre Workers. La inicialización autenticada aplica `db/inicial.sql` de forma idempotente en la D1 dedicada `marco-rifa`. Todas las tablas propias llevan el prefijo marco_rifa_.

Para actualizar una base anterior a la versión 1.12, aplicar una vez `db/actualizacion-estados.sql` antes de publicar. Las bases nuevas ya incorporan estas columnas.

Mientras la edición esté abierta, se puede reservar a cualquier hora. Cada WhatsApp puede tener hasta 80 números ocupados. Los apartados vencen en 24 horas. Al revisar un comprobante o confirmar una reserva, Marco conserva los números hasta liberarlos o marcarlos vendidos. El tablero público muestra únicamente los estados y las iniciales enmascaradas.

Germán puede editar los textos de portada y la apertura e instrucciones de la edición desde [Panel Bartoli](https://panel-bartoli.bartoligerman497.workers.dev/panel/edicion). Marco usa el módulo de reservas y pagos. Los campos de portada vacíos conservan la redacción original.
