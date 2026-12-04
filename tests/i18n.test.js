// Idioma (js/i18n.js): todo lo que se ve en la web tiene traducción al inglés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const leer = ruta => readFileSync(new URL(`../public/${ruta}`, import.meta.url), 'utf8');

// Carga i18n.js como si el usuario hubiera elegido un idioma
function cargar(idioma) {
    const ctx = vm.createContext({ localStorage: { getItem: () => idioma, setItem() {} } });
    vm.runInContext(leer('js/i18n.js'), ctx);
    return ctx;
}
const en = cargar('en');
const es = cargar('es');

// Variables {x} de un texto, ordenadas
const variables = texto => [...texto.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();

test('t() traduce al inglés, rellena variables y en español deja el texto igual', () => {
    assert.equal(en.t('Jornada {n}', { n: 3 }), 'Round 3');
    assert.equal(es.t('Jornada {n}', { n: 3 }), 'Jornada 3');
    assert.equal(en.t('Texto sin traducir'), 'Texto sin traducir', 'sin traducción se queda en español');
    assert.equal(cargar(null).t('Liga'), 'Liga', 'por defecto, español');
    assert.equal(cargar('fr').t('Liga'), 'Liga', 'un idioma desconocido no rompe nada');
});

test('ordinales en los dos idiomas', () => {
    assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101].map(n => en.ordinal(n)),
        ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st']);
    assert.equal(es.ordinal(3), '3º');
});

test('cada t("...") del código tiene traducción con las mismas variables', () => {
    const archivos = readdirSync(new URL('../public/js/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'i18n.js');
    let total = 0;
    for (const archivo of archivos) {
        const codigo = leer(`js/${archivo}`);
        for (const m of codigo.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) {
            const texto = m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'");
            total++;
            assert.ok(en.tieneTraduccion(texto), `${archivo}: falta traducir "${texto}"`);
            assert.deepEqual(variables(en.t(texto)), variables(texto), `${archivo}: las variables no coinciden en "${texto}"`);
        }
    }
    assert.ok(total > 150, `se esperaban muchos textos y hay ${total}`);
});

test('los textos fijos del HTML tienen traducción', () => {
    // Nombres propios y símbolos que se dejan igual en los dos idiomas
    const igual = new Set(['Pádel GO', 'Android', 'Chrome', 'Safari', '.', '⋮', 'Español', 'English']);
    for (const pagina of ['index.html', 'clasificacion.html', 'calendario.html']) {
        const html = leer(pagina).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
        const textos = html.split(/<[^>]+>/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
        const atributos = [...html.matchAll(/\s(?:title|aria-label|placeholder)="([^"]+)"/g)].map(m => m[1]);
        const descripcion = html.match(/<meta name="description" content="([^"]+)"/)[1];
        for (const texto of [...textos, ...atributos, descripcion]) {
            if (igual.has(texto)) continue;
            assert.ok(en.tieneTraduccion(texto), `${pagina}: falta traducir "${texto}"`);
        }
    }
});

test('los mensajes de error del servidor se traducen, también los que llevan números', () => {
    assert.equal(en.traducirServidor('Partido no encontrado'), 'Match not found');
    assert.equal(en.traducirServidor('Contraseña incorrecta (1 intento restante)'), 'Wrong password (1 attempt left)');
    assert.equal(en.traducirServidor('Código de jugadores incorrecto (3 intentos restantes)'), 'Wrong player code (3 attempts left)');
    assert.equal(en.traducirServidor('Demasiados intentos fallidos. Prueba de nuevo en 5 minutos.'), 'Too many failed attempts. Try again in 5 minutes.');
    assert.equal(en.traducirServidor('Faltan resultados de la jornada 4'), 'Results from round 4 are missing');
    assert.equal(en.traducirServidor('El set 2 (6-5) no es un resultado válido: debe ser 6-0 a 6-4, 7-5 o 7-6'),
        'Set 2 (6-5) is not a valid result: it must be 6-0 to 6-4, 7-5 or 7-6');
    assert.equal(en.traducirServidor('Un mensaje nuevo'), 'Un mensaje nuevo', 'si no se conoce, se deja como viene');
    assert.equal(es.traducirServidor('Partido no encontrado'), 'Partido no encontrado');
});

test('los mensajes fijos del servidor (functions/api) están en el diccionario', () => {
    const api = readFileSync(new URL('../functions/api/[[path]].js', import.meta.url), 'utf8');
    // Solo los de lo que usa la web: login, liga individual, comentarios y fotos (no los de la liga por parejas ni el torneo)
    const propios = ['Ya hay un jugador con ese nombre', 'No hay ninguna jornada que deshacer', 'Los comentarios no están activados',
        'La foto es demasiado grande', 'Partido no encontrado', 'Acción no válida', 'El servidor no tiene configurada la contraseña de administrador'];
    for (const mensaje of propios) {
        assert.ok(api.includes(`'${mensaje}'`), `el servidor ya no dice "${mensaje}": actualiza i18n.js`);
        assert.ok(en.tieneTraduccion(mensaje), `falta traducir "${mensaje}"`);
    }
});
