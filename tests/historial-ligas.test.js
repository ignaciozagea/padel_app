// Historial de ligas: archivar la liga (clasificación y resultados) y empezar otra con los mismos jugadores.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearApp } from './helpers/d1.js';

const estado = async app => (await app.call('individual?action=getEstado')).data;
const historial = async app => (await app.call('individual?action=getHistorial')).data;

const GANA_LOCAL_2_0 = { set1_local: 6, set1_visitante: 2, set2_local: 6, set2_visitante: 3 };

// Liga de 4 jugadores con la jornada 1 jugada (J1 y J3 ganan a J2 y J4)
async function ligaJugada() {
    const app = crearApp();
    await app.login();
    for (const nombre of ['J1', 'J2', 'J3', 'J4']) await app.post('individual?action=addJugador', { nombre });
    await app.post('individual?action=generarJornada');
    const partido = (await estado(app)).partidos[0];
    assert.equal((await app.post('individual?action=guardarResultado', { id: partido.id, ...GANA_LOCAL_2_0 })).success, true);
    return app;
}

test('archivar guarda la clasificación y los resultados y vacía las jornadas', async () => {
    const app = await ligaJugada();
    const r = await app.post('individual?action=archivarLiga', { nombre: '  Liga de otoño  ' });
    assert.equal(r.success, true);
    assert.equal(r.nombre, 'Liga de otoño');

    // La liga actual vuelve a empezar con los mismos jugadores
    const e = await estado(app);
    assert.equal(e.empezada, false);
    assert.equal(e.partidos.length, 0);
    assert.deepEqual(e.jugadores.map(j => j.nombre), ['J1', 'J2', 'J3', 'J4']);

    // En el historial, con el podio
    const lista = await historial(app);
    assert.equal(lista.length, 1);
    const h = lista[0];
    assert.equal(h.nombre, 'Liga de otoño');
    assert.equal(h.jornadas, 1);
    assert.equal(h.terminada, 0);
    assert.equal(h.num_jugadores, 4);
    assert.deepEqual([h.campeon, h.subcampeon], ['J1', 'J3'], 'ganaron J1 y J3; empatan y desempata el orden inicial');
    assert.equal(h.clasificacion, undefined, 'la lista no lleva el detalle');

    // El detalle tiene la clasificación final y los partidos
    const d = (await app.call(`individual?action=getLigaArchivada&id=${h.id}`)).data;
    assert.deepEqual(d.clasificacion.map(j => [j.nombre, j.puntos]), [['J1', 3], ['J3', 3], ['J2', 0], ['J4', 0]]);
    assert.equal(d.partidos.length, 1);
    assert.deepEqual([d.partidos[0].local1, d.partidos[0].set1_local, d.partidos[0].puntos_local], ['J1', 6, 3]);
    assert.equal(d.terminada, false);
});

test('el historial no cambia aunque después se renombre o se borre a un jugador', async () => {
    const app = await ligaJugada();
    await app.post('individual?action=archivarLiga', {});
    const j1 = (await estado(app)).jugadores.find(j => j.nombre === 'J1');
    await app.post('individual?action=renameJugador', { id: j1.id, nombre: 'Otro nombre' });
    await app.post('individual?action=deleteJugador', { id: j1.id });

    const h = (await historial(app))[0];
    assert.equal(h.campeon, 'J1');
    const d = (await app.call(`individual?action=getLigaArchivada&id=${h.id}`)).data;
    assert.equal(d.clasificacion[0].nombre, 'J1');
});

test('sin nombre se usa uno con la fecha; las ligas se listan de la más reciente a la más antigua', async () => {
    const app = await ligaJugada();
    const r = await app.post('individual?action=archivarLiga', {});
    assert.match(r.nombre, /^Liga masculina \d{1,2}\/\d{1,2}\/\d{4}$/);

    await app.post('individual?action=generarJornada');
    const partido = (await estado(app)).partidos[0];
    await app.post('individual?action=guardarResultado', { id: partido.id, ...GANA_LOCAL_2_0 });
    await app.post('individual?action=archivarLiga', { nombre: 'Segunda' });
    assert.deepEqual((await historial(app)).map(h => h.nombre), ['Segunda', r.nombre]);
});

test('no se puede archivar una liga sin resultados', async () => {
    const app = crearApp();
    await app.login();
    const r = await app.post('individual?action=archivarLiga', {});
    assert.equal(r.status, 409);
    assert.match(r.error, /No hay resultados que guardar/);

    // Tampoco con la jornada generada pero sin jugar
    for (const nombre of ['A', 'B', 'C', 'D']) await app.post('individual?action=addJugador', { nombre });
    await app.post('individual?action=generarJornada');
    assert.equal((await app.post('individual?action=archivarLiga', {})).status, 409);
    assert.equal((await estado(app)).partidos.length, 1, 'no se ha borrado nada');
});

test('borrar una liga archivada y permisos', async () => {
    const app = await ligaJugada();
    assert.equal((await app.post('individual?action=archivarLiga', { nombre: 'x'.repeat(61) })).status, 400, 'nombre demasiado largo');
    await app.post('individual?action=archivarLiga', { nombre: 'Para borrar' });
    const { id } = (await historial(app))[0];

    assert.equal((await app.call('individual?action=getLigaArchivada&id=999')).status, 404);

    // Sin sesión se puede ver, pero no archivar ni borrar
    const token = app.getToken();
    app.setToken(null);
    assert.equal((await app.call(`individual?action=getLigaArchivada&id=${id}`)).success, true);
    assert.equal((await app.post('individual?action=archivarLiga', {})).status, 401);
    assert.equal((await app.post('individual?action=borrarLigaArchivada', { id })).status, 401);
    app.setToken(token);

    assert.equal((await app.post('individual?action=borrarLigaArchivada', { id })).success, true);
    assert.equal((await historial(app)).length, 0);
    assert.equal((await app.post('individual?action=borrarLigaArchivada', { id })).status, 404);
});
