// La validación del navegador (js/api.js) debe coincidir con la del servidor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const codigo = readFileSync(new URL('../public/js/api.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../public/js/i18n.js', import.meta.url), 'utf8');   // api.js usa t()
const ctx = vm.createContext({ sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
vm.runInContext(i18n, ctx);
vm.runInContext(codigo, ctx);
const validar = sets => ctx.validarResultado(sets.concat([[null, null], [null, null]]).slice(0, 3));

test('acepta resultados válidos de pádel', () => {
    assert.deepEqual(
        { ...validar([[6, 0], [6, 4]]) },
        { setsLocal: 2, setsVisitante: 0, haySet3: false }
    );
    assert.deepEqual(
        { ...validar([[7, 6], [5, 7], [6, 7]]) },
        { setsLocal: 1, setsVisitante: 2, haySet3: true }
    );
});

test('rechaza resultados no válidos', () => {
    const casos = [
        [[6, 2], [3, 6]],             // 1-1 sin tercer set
        [[6, 2], [6, 3], [6, 1]],     // tercer set sobrante
        [[6, 6], [6, 3]],             // empate
        [[6, 5], [6, 3]],             // 6-5
        [[7, 4], [6, 3]],             // 7-4
        [[5, 3], [6, 3]],             // set sin terminar
        [[8, 6], [6, 3]],             // fuera de rango
        [[null, 6], [6, 3]],          // set incompleto
        [[6, 2], [3, 6], [6, null]]   // set 3 incompleto
    ];
    for (const sets of casos) {
        assert.ok(validar(sets).error, `debería rechazar ${JSON.stringify(sets)}`);
    }
});

test('súper tie-break en el tercer set (misma regla que el servidor)', () => {
    const stb = sets => ctx.validarResultado(sets.concat([[null, null]]).slice(0, 3), { superTiebreak: true });
    assert.deepEqual({ ...stb([[6, 4], [3, 6], [10, 8]]) }, { setsLocal: 2, setsVisitante: 1, haySet3: true });
    assert.deepEqual({ ...stb([[6, 4], [3, 6], [9, 11]]) }, { setsLocal: 1, setsVisitante: 2, haySet3: true });
    for (const s3 of [[10, 9], [9, 7], [13, 10], [7, 5], [31, 29], [10, 10]]) {
        assert.ok(stb([[6, 4], [3, 6], s3]).error, `debería rechazar ${s3}`);
    }
    // Los dos primeros sets siguen siendo sets normales
    assert.ok(stb([[10, 8], [6, 3]]).error);
    // Sin la opción, 10-8 en el tercer set no vale
    assert.ok(validar([[6, 4], [3, 6], [10, 8]]).error);
});

test('escapeHtml protege también dentro de atributos', () => {
    assert.equal(ctx.escapeHtml('<b>"Ana" & \'Bea\'</b>'), '&lt;b&gt;&quot;Ana&quot; &amp; &#39;Bea&#39;&lt;/b&gt;');
    assert.equal(ctx.escapeHtml(null), '');
    assert.equal(ctx.escapeHtml(0), '0');
});

test('avatares: iniciales y color estable (js/ui.js)', () => {
    // ui.js depende de api.js; se cargan los dos en un contexto con lo mínimo del navegador
    const ui = vm.createContext({ sessionStorage: ctx.sessionStorage, navigator: {}, window: {} });
    vm.runInContext(i18n, ui);
    vm.runInContext(codigo, ui);
    vm.runInContext(readFileSync(new URL('../public/js/ui.js', import.meta.url), 'utf8'), ui);

    assert.equal(ui.iniciales('García/López'), 'GL');
    assert.equal(ui.iniciales('Ana Martín Ruiz'), 'AM');
    assert.equal(ui.iniciales('Ángela'), 'Á');
    assert.equal(ui.iniciales('  '), '?');
    assert.equal(ui.tonoDe('Ana'), ui.tonoDe('Ana'), 'el mismo nombre, el mismo color');

    const sinFoto = ui.avatar('Ana/Bea', { tipo: 'pareja', id: 3, fotoV: null, tam: 'sm' });
    assert.match(sinFoto, /avatar-sm/);
    assert.match(sinFoto, />AB</);
    assert.doesNotMatch(sinFoto, /<img/);
    const conFoto = ui.avatar('Ana/Bea', { tipo: 'pareja', id: 3, fotoV: 123 });
    assert.ok(conFoto.includes('<img src="/api/fotos?action=ver&tipo=pareja&id=3&v=123"'), conFoto);
    assert.ok(!ui.avatar('<script>').includes('<script'), 'las iniciales solo toman letras y números');
});
