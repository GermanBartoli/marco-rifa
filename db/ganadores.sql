CREATE TABLE IF NOT EXISTS marco_rifa_ganadores (
  premio INTEGER PRIMARY KEY CHECK (premio BETWEEN 1 AND 5),
  numero INTEGER NOT NULL UNIQUE,
  contacto TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  id TEXT NOT NULL UNIQUE,
  participantes_numeros INTEGER NOT NULL,
  fecha TEXT NOT NULL
);
