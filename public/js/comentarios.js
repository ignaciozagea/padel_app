// ==================== COMENTARIOS EN LOS PARTIDOS ====================
// Lo usa liga.js. Requiere i18n.js, api.js y ui.js.
//
//   iniciarComentarios('liga', id => 'Título del partido')   // una vez, al cargar la página
//   zonaComentarios(id)               // hueco dentro de cada partido (con el último comentario)
//   zonaComentarios(id, { compacta })  // solo un botón con el número (cuadro del torneo)
//   pintarZonasComentarios()          // después de pintar los partidos

const CLAVE_COMENTARISTA = 'padelgo.comentarista';   // nombre y código guardados en este dispositivo
const comentariosEstado = { tipo: null, activos: false, partidos: {}, tituloDe: null };

async function iniciarComentarios(tipo, tituloDe) {
    comentariosEstado.tipo = tipo;
    comentariosEstado.tituloDe = tituloDe;
    await cargarConteoComentarios();
}

async function cargarConteoComentarios() {
    try {
        const data = await apiFetch(`/api/comentarios?action=getConteo&tipo=${comentariosEstado.tipo}`);
        if (data.success) {
            comentariosEstado.activos = data.data.activos;
            comentariosEstado.partidos = data.data.partidos;
        }
    } catch (error) {
        console.error('Error cargando comentarios:', error);
    }
    pintarZonasComentarios();
}

// Hueco que se rellena con pintarZonasComentarios()
function zonaComentarios(partidoId, { compacta = false } = {}) {
    return `<div class="zona-comentarios ${compacta ? 'compacta' : ''}" data-partido="${Number(partidoId)}"></div>`;
}

function pintarZonasComentarios() {
    document.querySelectorAll('.zona-comentarios[data-partido]').forEach(zona => {
        const id = Number(zona.dataset.partido);
        const info = comentariosEstado.partidos[id];
        const total = info?.total || 0;

        // Desactivados y sin comentarios: no se muestra nada (salvo al administrador, que puede escribir)
        if (!comentariosEstado.activos && !total && !esAdmin()) {
            zona.innerHTML = '';
            return;
        }

        const etiqueta = total === 1 ? t('{n} comentario', { n: total }) : t('{n} comentarios', { n: total });
        if (zona.classList.contains('compacta')) {
            zona.innerHTML = `
                <button class="btn-comentarios" onclick="abrirComentarios(${id})" title="${etiqueta}" aria-label="${etiqueta}">
                    ${icono('mensaje')}${total ? `<span>${total}</span>` : ''}
                </button>`;
            return;
        }

        // Sin comentarios: botón para empezar la conversación
        if (!info) {
            zona.innerHTML = `
                <button class="btn-zona-comentarios sin-comentarios" onclick="abrirComentarios(${id})" aria-label="${t('Comentar el partido')}">
                    ${icono('mensaje')}<span>${t('Comentar el partido')}</span>
                </button>`;
            return;
        }

        // Con comentarios: burbuja con el número, el último mensaje y cuándo se escribió.
        // Los de las últimas 24 horas se marcan como nuevos.
        const reciente = info.ultimo_en && Date.now() - info.ultimo_en < 24 * 60 * 60 * 1000;
        zona.innerHTML = `
            <button class="btn-zona-comentarios con-comentarios ${reciente ? 'reciente' : ''}" onclick="abrirComentarios(${id})"
                    aria-label="${etiqueta}. ${t('Ver y escribir comentarios')}">
                <span class="burbuja">${icono('mensaje')}<span class="total">${total}</span></span>
                <span class="ultimo">
                    <span class="ultimo-cabecera">
                        <strong>${escapeHtml(info.ultimo_autor)}</strong>
                        ${info.ultimo_en ? `<span class="cuando">${haceCuanto(info.ultimo_en)}</span>` : ''}
                        ${reciente ? `<span class="nuevo">${t('Nuevo')}</span>` : ''}
                    </span>
                    <span class="ultimo-texto">${escapeHtml(info.ultimo_texto)}</span>
                </span>
                <span class="ver">${t('Ver')}${icono('desplegar')}</span>
            </button>`;
    });
}

// ---------- Ventana con la conversación de un partido ----------
function haceCuanto(ms) {
    const segundos = Math.round((Date.now() - ms) / 1000);
    if (segundos < 60) return t('ahora');
    const min = Math.round(segundos / 60);
    if (min < 60) return t('hace {n} min', { n: min });
    const horas = Math.round(min / 60);
    if (horas < 24) return t('hace {n} h', { n: horas });
    return new Date(ms).toLocaleString(LOCALE, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function leerComentarista() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_COMENTARISTA)) || {};
    } catch {
        return {};
    }
}

function guardarComentarista(datos) {
    localStorage.setItem(CLAVE_COMENTARISTA, JSON.stringify({ ...leerComentarista(), ...datos }));
}

async function abrirComentarios(partidoId) {
    const titulo = comentariosEstado.tituloDe?.(partidoId) || t('Comentarios');
    await abrirVentana({
        titulo,
        iconoTitulo: 'mensaje',
        ancho: 560,
        html: `
            <div class="comentarios-lista" aria-live="polite"><p class="info-text">${t('Cargando…')}</p></div>
            <div class="comentarios-formulario"></div>`,
        botones: [{ texto: t('Cerrar'), valor: null }],
        alAbrir: ventana => {
            pintarFormularioComentario(ventana, partidoId);
            cargarHilo(ventana, partidoId);
        }
    });
    // Al cerrar, actualizar el número y el último comentario de los partidos
    cargarConteoComentarios();
}

async function cargarHilo(ventana, partidoId) {
    const lista = ventana.querySelector('.comentarios-lista');
    try {
        const data = await apiFetch(`/api/comentarios?action=getComentarios&tipo=${comentariosEstado.tipo}&partido=${Number(partidoId)}`);
        if (!data.success) throw new Error(data.error);
        const anterior = comentariosEstado.activos;
        comentariosEstado.activos = data.data.activos;
        if (anterior !== comentariosEstado.activos) pintarFormularioComentario(ventana, partidoId);

        const comentarios = data.data.comentarios;
        lista.innerHTML = comentarios.length
            ? comentarios.map(c => `
                <div class="comentario">
                    <div class="comentario-cabecera">
                        ${avatar(c.autor, { tam: 'sm' })}
                        <strong>${escapeHtml(c.autor)}</strong>
                        <span class="fecha" title="${new Date(c.creado_en).toLocaleString(LOCALE)}">${haceCuanto(c.creado_en)}</span>
                        ${esAdmin() ? `<button class="btn-ico peligro" title="${t('Borrar comentario')}" aria-label="${t('Borrar comentario')}"
                                               data-borrar="${Number(c.id)}">${icono('papelera')}</button>` : ''}
                    </div>
                    <p class="comentario-texto"></p>
                </div>`).join('')
            : `<p class="info-text" style="margin: 0;">${t('Todavía no hay comentarios.')}</p>`;

        // El texto se pone como texto (no HTML): así nunca se interpreta lo que escriba nadie
        lista.querySelectorAll('.comentario-texto').forEach((p, i) => { p.textContent = comentarios[i].texto; });
        lista.querySelectorAll('[data-borrar]').forEach(boton => {
            boton.addEventListener('click', () => borrarComentario(ventana, partidoId, Number(boton.dataset.borrar)));
        });
        lista.scrollTop = lista.scrollHeight;
    } catch (error) {
        console.error('Error cargando comentarios:', error);
        lista.innerHTML = `<p class="info-text" style="color: #f87171; margin: 0;">${t('No se han podido cargar los comentarios.')}</p>`;
    }
}

function pintarFormularioComentario(ventana, partidoId) {
    const zona = ventana.querySelector('.comentarios-formulario');
    const admin = esAdmin();
    if (!comentariosEstado.activos && !admin) {
        zona.innerHTML = `<p class="info-text" style="margin-bottom: 0;">${t('Los comentarios están desactivados.')}</p>`;
        return;
    }

    const guardado = leerComentarista();
    zona.innerHTML = `
        <form class="form-comentario" novalidate>
            <div class="form-comentario-fila">
                <input class="ui-input" name="autor" placeholder="${t('Tu nombre')}" maxlength="40" autocomplete="nickname" aria-label="${t('Tu nombre')}">
                ${admin ? '' : `<input class="ui-input" name="codigo" type="password" placeholder="${t('Código de jugadores')}" maxlength="40"
                                       autocomplete="off" aria-label="${t('Código de jugadores')}">`}
            </div>
            <textarea class="ui-input" name="texto" rows="3" maxlength="500" placeholder="${t('Escribe un comentario…')}" aria-label="${t('Comentario')}"></textarea>
            <div class="form-comentario-pie">
                <span class="contador">0/500</span>
                <button type="submit" class="btn btn-primary btn-sm">${icono('mensaje')}${t('Publicar')}</button>
            </div>
            ${admin ? `<p class="info-text" style="margin: 0;">${t('Como administrador puedes comentar sin código.')}</p>` : ''}
        </form>`;

    const form = zona.querySelector('form');
    form.autor.value = guardado.autor || '';
    if (form.codigo) form.codigo.value = guardado.codigo || '';
    const contador = form.querySelector('.contador');
    form.texto.addEventListener('input', () => { contador.textContent = `${form.texto.value.length}/500`; });
    // Ctrl/Cmd + Enter publica
    form.texto.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            form.requestSubmit();
        }
    });
    form.addEventListener('submit', e => {
        e.preventDefault();
        publicarComentario(ventana, partidoId, form);
    });
    // Si ya conocemos el nombre (y el código), el cursor va directo al comentario
    if (form.autor.value && (!form.codigo || form.codigo.value)) setTimeout(() => form.texto.focus(), 0);
}

async function publicarComentario(ventana, partidoId, form) {
    const autor = form.autor.value.trim();
    const texto = form.texto.value.trim();
    const codigo = form.codigo ? form.codigo.value.trim() : undefined;
    if (!autor) { notificar(t('Escribe tu nombre'), 'error'); form.autor.focus(); return; }
    if (form.codigo && !codigo) { notificar(t('Escribe el código de jugadores (está en el grupo)'), 'error'); form.codigo.focus(); return; }
    if (!texto) { notificar(t('Escribe el comentario'), 'error'); form.texto.focus(); return; }

    const boton = form.querySelector('button[type="submit"]');
    boton.disabled = true;
    try {
        const data = await apiFetch('/api/comentarios?action=comentar', {
            method: 'POST',
            body: { tipo: comentariosEstado.tipo, partido_id: partidoId, autor, texto, codigo }
        });
        if (data.success) {
            guardarComentarista(codigo === undefined ? { autor } : { autor, codigo });
            form.texto.value = '';
            form.querySelector('.contador').textContent = '0/500';
            notificar(t('Comentario publicado'));
            await cargarHilo(ventana, partidoId);
        } else {
            if (/código|code/i.test(data.error || '') && form.codigo) {   // el error ya viene traducido
                guardarComentarista({ codigo: '' });
                form.codigo.value = '';
                form.codigo.focus();
            }
            notificar(data.error || t('No se ha podido publicar'), 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        notificar(t('Error de conexión con el servidor'), 'error');
    } finally {
        boton.disabled = false;
    }
}

async function borrarComentario(ventana, partidoId, id) {
    if (!await confirmar(t('¿Borrar este comentario?'), { titulo: t('Borrar comentario'), textoAceptar: t('Borrar'), iconoAceptar: 'papelera', peligro: true })) return;
    if (await enviarAccion('/api/comentarios?action=borrarComentario', { id }, { ok: t('Comentario borrado'), error: t('No se ha podido borrar') })) {
        await cargarHilo(ventana, partidoId);
    }
}

window.abrirComentarios = abrirComentarios;
