-- Migración 0011: historial de ligas.
-- Al archivar una liga se guarda una copia fija de cómo terminó: la clasificación final y todos los
-- resultados, con los nombres de ese momento (aunque después se renombre o se borre a un jugador).
-- Las jornadas se vacían para empezar otra liga con los mismos jugadores.
-- Solo añade una tabla: compatible con el código anterior.

CREATE TABLE IF NOT EXISTS individual_historial (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL,
    archivada_en  INTEGER NOT NULL,       -- ms desde epoch
    jornadas      INTEGER NOT NULL,       -- jornadas que se llegaron a jugar
    terminada     INTEGER NOT NULL DEFAULT 0,  -- 1 si se jugaron todas
    num_jugadores INTEGER NOT NULL,
    campeon       TEXT,                   -- podio, para listar el historial sin leer el JSON
    subcampeon    TEXT,
    tercero       TEXT,
    clasificacion TEXT NOT NULL,          -- JSON: clasificación final
    partidos      TEXT NOT NULL           -- JSON: todos los partidos con sus resultados
);
