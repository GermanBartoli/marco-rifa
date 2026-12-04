import esquemaGanadores from "../db/ganadores.sql";

const basesPreparadas = new WeakSet<D1Database>();
async function preparar(db: D1Database) {
  if (basesPreparadas.has(db)) return;
  const existe = await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='marco_rifa_ganadores'").first();
  if (!existe) await db.prepare(esquemaGanadores.trim()).run();
  basesPreparadas.add(db);
}

const camposPublicos = "premio, numero, nombre, id, participantes_numeros AS numerosHabilitados, fecha";
const responder = (valor: unknown, status = 200) =>
  Response.json(valor, { status, headers: { "Cache-Control": "no-store" } });

export async function resultados(db: D1Database) {
  await preparar(db);
  const filas = await db.prepare("SELECT " + camposPublicos + " FROM marco_rifa_ganadores ORDER BY premio").all();
  return responder(filas.results);
}

export async function operarSorteo(req: Request, db: D1Database) {
  const datos = await req.json<{ premio: number; accion: string; id?: string }>().catch(() => null);
  if (!datos || !Number.isInteger(datos.premio) || datos.premio < 1 || datos.premio > 5)
    return responder("Elegí uno de los cinco premios.", 400);
  await preparar(db);
  const { premio, accion, id } = datos;
  if (accion === "eliminar" && typeof id === "string") {
    const borrado = await db.prepare("DELETE FROM marco_rifa_ganadores WHERE premio=? AND id=?").bind(premio, id).run();
    return borrado.meta.changes ? responder("Resultado eliminado.") : responder("El resultado ya cambió.", 409);
  }
  if (accion !== "sortear") return responder("Acción inválida.", 400);
  // La selección y la exclusión de ganadores se resuelven en una única escritura.
  const consulta = db.prepare(`WITH elegibles AS MATERIALIZED (
    SELECT numero, contacto, trim(nombre || ' ' || coalesce(apellido,'')) nombre,
           row_number() OVER (ORDER BY numero)-1 posicion, count(*) OVER () cantidad
    FROM marco_rifa_numeros n WHERE edicion=1 AND estado='pagado' AND contacto!=''
    AND NOT EXISTS (SELECT 1 FROM marco_rifa_ganadores g WHERE g.contacto=n.contacto OR g.numero=n.numero)
  )
  INSERT INTO marco_rifa_ganadores (premio, numero, contacto, nombre, id, participantes_numeros, fecha)
  SELECT ?1, numero, contacto, nombre, ?2, cantidad, strftime('%Y-%m-%dT%H:%M:%fZ','now')
  FROM elegibles WHERE posicion=(?3 % cantidad) AND ?3 < 4294967296 - (4294967296 % cantidad)
  AND NOT EXISTS (SELECT 1 FROM marco_rifa_ganadores WHERE premio=?1)`);
  for (;;) {
    const muestra = crypto.getRandomValues(new Uint32Array(1))[0];
    const cambio = await consulta.bind(premio, crypto.randomUUID(), muestra).run();
    if (cambio.meta.changes) return responder("Ganador publicado.", 201);
    if (await db.prepare("SELECT 1 FROM marco_rifa_ganadores WHERE premio=?").bind(premio).first())
      return responder("Este premio ya tiene ganador.", 409);
    if (!(await db.prepare(`SELECT 1 FROM marco_rifa_numeros n WHERE edicion=1 AND estado='pagado' AND contacto!=''
      AND NOT EXISTS (SELECT 1 FROM marco_rifa_ganadores g WHERE g.contacto=n.contacto OR g.numero=n.numero) LIMIT 1`).first()))
      return responder("No quedan números vendidos habilitados.", 409);
  }
}
