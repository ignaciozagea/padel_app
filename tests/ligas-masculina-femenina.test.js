// Liga masculina y liga femenina: mismas reglas, datos separados (?liga=masculina|femenina)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearApp, MIGRACIONES, nuevaBaseDeDatos, aplicarMigracion } from './helpers/d1.js';

const ruta = (liga, accion) => `individual?action=${accion}&liga=${liga}`;
const estado = async (app, liga) => (await app.call(ruta(liga, 'getEstado'))).data;

async function inscribir(app, liga, nombres) {
    for (const nombre of nombres) assert.equal((await app.post(ruta(liga, 'addJugador'), { nombre })).success, true);
}

test('cada liga tiene sus jugadores, jornadas, ajustes e historial', async () => {
    const app = crearApp();
    await app.login();
    await inscribir(app, 'masculina', ['Hugo', 'Iván', 'Juan', 'Luis']);
    await inscribir(app, 'femenina', ['Ana', 'Bea', 'Carla', 'Diana', 'Elena', 'Fátima', 'Gema', 'Hugo']);

    // El mismo nombre puede estar en las dos ligas, pero no repetido en una
    assert.equal((await app.post(ruta('femenina', 'addJugador'), { nombre: 'ana' })).status, 409);

    await app.post(ruta('femenina', 'generarJornada'));
    await app.post(ruta('femenina', 'configurar'), { super_tiebreak: true });

    const m = await estado(app, 'masculina');
    const f = await estado(app, 'femenina');
    assert.equal(m.liga, 'masculina');
    assert.deepEqual(m.jugadores.map(j => j.nombre), ['Hugo', 'Iván', 'Juan', 'Luis']);
    assert.equal(f.jugadores.length, 8);
    assert.equal(m.empezada, false, 'generar en la femenina no toca la masculina');
    assert.equal(f.jornadaActual, 1);
    assert.equal(f.partidos.length, 2);
    assert.deepEqual([m.superTiebreak, f.superTiebreak], [false, true]);

    // La masculina empieza su propia jornada 1
    await app.post(ruta('masculina', 'generarJornada'));
    assert.equal((await estado(app, 'masculina')).partidos.length, 1);

    // Un partido o un jugador de una liga no se toca desde la otra
    const partidoF = f.partidos[0];
    assert.equal((await app.post(ruta('masculina', 'guardarResultado'), { id: partidoF.id, set1_local: 6, set1_visitante: 1, set2_local: 6, set2_visitante: 1 })).status, 404);
    assert.equal((await app.post(ruta('masculina', 'renameJugador'), { id: f.jugadores[0].id, nombre: 'X' })).status, 404);

    // Archivar la femenina deja la masculina como estaba
    await app.post(ruta('femenina', 'guardarResultado'), { id: partidoF.id, set1_local: 6, set1_visitante: 1, set2_local: 6, set2_visitante: 1 });
    assert.equal((await app.post(ruta('femenina', 'archivarLiga'), { nombre: 'Femenina 1' })).success, true);
    assert.equal((await estado(app, 'femenina')).partidos.length, 0);
    assert.equal((await estado(app, 'masculina')).partidos.length, 1);

    const histF = (await app.call(ruta('femenina', 'getHistorial'))).data;
    assert.deepEqual(histF.map(h => h.nombre), ['Femenina 1']);
    assert.deepEqual((await app.call(ruta('masculina', 'getHistorial'))).data, []);
    assert.equal((await app.call(`${ruta('masculina', 'getLigaArchivada')}&id=${histF[0].id}`)).status, 404);
    assert.equal((await app.post(ruta('masculina', 'borrarLigaArchivada'), { id: histF[0].id })).status, 404);

    // Resetear una no borra la otra
    await app.post(ruta('masculina', 'resetIndividual'));
    assert.equal((await estado(app, 'masculina')).partidos.length, 0);
    assert.equal((await app.call(ruta('femenina', 'getHistorial'))).data.length, 1);
});

test('sin indicar la liga se usa la masculina; una liga desconocida da error', async () => {
    const app = crearApp();
    await app.login();
    await app.post('individual?action=addJugador', { nombre: 'Sin liga' });
    assert.deepEqual((await estado(app, 'masculina')).jugadores.map(j => j.nombre), ['Sin liga']);
    assert.equal((await app.call(ruta('mixta', 'getEstado'))).status, 400);
});

test('0012 pasa la liga que había a la masculina sin perder nada', () => {
    const db = nuevaBaseDeDatos();
    for (const m of MIGRACIONES.filter(m => m < '0012')) aplicarMigracion(db, m);
    db.exec(`
        INSERT INTO individual_jugadores (id, nombre, orden) VALUES (5, 'A', 0), (6, 'B', 1), (7, 'C', 2), (8, 'D', 3);
        INSERT INTO individual_partidos (id, jornada, orden, local1_id, local2_id, visitante1_id, visitante2_id, completado,
            set1_local, set1_visitante, set2_local, set2_visitante, puntos_local, puntos_visitante)
            VALUES (40, 1, 0, 5, 7, 6, 8, 1, 6, 2, 6, 3, 3, 0);
        UPDATE individual_config SET super_tiebreak = 1 WHERE id = 1;
        INSERT INTO individual_historial (nombre, archivada_en, jornadas, num_jugadores, clasificacion, partidos)
            VALUES ('Vieja', 1, 10, 4, '[]', '[]');
        INSERT INTO comentarios (tipo, partido_id, autor, texto, creado_en) VALUES ('individual', 40, 'Ana', 'Hola', 1);
    `);
    aplicarMigracion(db, '0012_liga_masculina_femenina.sql');

    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
    assert.deepEqual(db.prepare('SELECT id, liga, nombre FROM individual_jugadores ORDER BY id').all().map(j => [j.id, j.liga, j.nombre]),
        [[5, 'masculina', 'A'], [6, 'masculina', 'B'], [7, 'masculina', 'C'], [8, 'masculina', 'D']]);
    const p = db.prepare('SELECT * FROM individual_partidos').get();
    assert.deepEqual([p.id, p.liga, p.local1_id, p.puntos_local], [40, 'masculina', 5, 3], 'mismo id: los comentarios siguen enlazados');
    assert.deepEqual(db.prepare('SELECT liga, super_tiebreak FROM individual_config ORDER BY liga').all().map(c => [c.liga, c.super_tiebreak]),
        [['femenina', 0], ['masculina', 1]]);
    assert.equal(db.prepare('SELECT liga FROM individual_historial').get().liga, 'masculina');

    // Los partidos siguen enlazados a los jugadores (claves foráneas) y los ids nuevos no chocan
    assert.throws(() => db.exec("INSERT INTO individual_partidos (jornada, orden, local1_id, local2_id, visitante1_id, visitante2_id) VALUES (2, 0, 99, 5, 6, 7)"));
    db.exec("INSERT INTO individual_jugadores (liga, nombre) VALUES ('femenina', 'A')");
    assert.equal(db.prepare("SELECT id FROM individual_jugadores WHERE liga = 'femenina'").get().id, 9);
});
