-- Migración 0012: liga masculina y liga femenina.
-- Las dos ligas comparten tablas; cada fila lleva la liga a la que pertenece ('masculina' o 'femenina').
-- Todo lo que ya había (jugadores, jornadas, ajustes e historial) pasa a la liga masculina; la femenina
-- empieza vacía. Los ids no cambian, así que los comentarios y las fotos siguen en su sitio.
--
-- Compatible con la versión anterior de la web (todo lo que hace cae en la masculina), así que se puede
-- aplicar antes de publicar la nueva.
--
-- Los nombres de jugador y el nº de partido de cada jornada pasan a ser únicos dentro de cada liga.
-- SQLite no puede cambiar una restricción UNIQUE, así que se rehacen las tablas. Las nuevas se enlazan
-- entre sí antes de borrar las antiguas, para que en ningún momento falte un jugador al que apunte un partido.

CREATE TABLE individual_jugadores_nueva (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    liga   TEXT NOT NULL DEFAULT 'masculina' CHECK (liga IN ('masculina', 'femenina')),
    nombre TEXT NOT NULL,
    orden  INTEGER NOT NULL DEFAULT 0,   -- orden inicial que fija el administrador (jornada 1 y último desempate)
    UNIQUE (liga, nombre)
);

INSERT INTO individual_jugadores_nueva (id, liga, nombre, orden)
    SELECT id, 'masculina', nombre, orden FROM individual_jugadores;

CREATE TABLE individual_partidos_nueva (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    liga             TEXT NOT NULL DEFAULT 'masculina' CHECK (liga IN ('masculina', 'femenina')),
    jornada          INTEGER NOT NULL,
    orden            INTEGER NOT NULL,                                             -- nº de partido dentro de la jornada
    local1_id        INTEGER NOT NULL REFERENCES individual_jugadores_nueva(id),   -- 1º del grupo
    local2_id        INTEGER NOT NULL REFERENCES individual_jugadores_nueva(id),   -- 3º del grupo
    visitante1_id    INTEGER NOT NULL REFERENCES individual_jugadores_nueva(id),   -- 2º del grupo
    visitante2_id    INTEGER NOT NULL REFERENCES individual_jugadores_nueva(id),   -- 4º del grupo
    completado       INTEGER NOT NULL DEFAULT 0,
    set1_local       INTEGER, set1_visitante INTEGER,
    set2_local       INTEGER, set2_visitante INTEGER,
    set3_local       INTEGER, set3_visitante INTEGER,
    puntos_local     INTEGER,
    puntos_visitante INTEGER,
    UNIQUE (liga, jornada, orden)
);

INSERT INTO individual_partidos_nueva (id, liga, jornada, orden, local1_id, local2_id, visitante1_id, visitante2_id,
        completado, set1_local, set1_visitante, set2_local, set2_visitante, set3_local, set3_visitante,
        puntos_local, puntos_visitante)
    SELECT id, 'masculina', jornada, orden, local1_id, local2_id, visitante1_id, visitante2_id,
        completado, set1_local, set1_visitante, set2_local, set2_visitante, set3_local, set3_visitante,
        puntos_local, puntos_visitante
    FROM individual_partidos;

DROP TABLE individual_partidos;
DROP TABLE individual_jugadores;
-- Al renombrar, las referencias de los partidos pasan a apuntar a individual_jugadores
ALTER TABLE individual_jugadores_nueva RENAME TO individual_jugadores;
ALTER TABLE individual_partidos_nueva RENAME TO individual_partidos;

-- Ajustes (súper tie-break): una fila por liga. La masculina conserva id = 1 para que la versión
-- anterior de la web (que lee "WHERE id = 1") siga funcionando hasta que se publique la nueva.
CREATE TABLE individual_config_nueva (
    liga           TEXT PRIMARY KEY CHECK (liga IN ('masculina', 'femenina')),
    id             INTEGER UNIQUE,
    super_tiebreak INTEGER NOT NULL DEFAULT 0
);
INSERT INTO individual_config_nueva (liga, id, super_tiebreak)
    SELECT 'masculina', 1, COALESCE((SELECT super_tiebreak FROM individual_config WHERE id = 1), 0);
INSERT INTO individual_config_nueva (liga, id, super_tiebreak) VALUES ('femenina', 2, 0);
DROP TABLE individual_config;
ALTER TABLE individual_config_nueva RENAME TO individual_config;

-- Historial: las ligas archivadas hasta ahora son de la masculina
ALTER TABLE individual_historial ADD COLUMN liga TEXT NOT NULL DEFAULT 'masculina' CHECK (liga IN ('masculina', 'femenina'));
CREATE INDEX IF NOT EXISTS idx_historial_liga ON individual_historial (liga, archivada_en);
