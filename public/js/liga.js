// ==================== LIGA ====================
// Cada jugador puntúa por su cuenta. En cada jornada se hacen grupos de 4 por orden (jornada 1: orden que
// fija el administrador; después: clasificación) y en cada grupo el 1º y el 3º juegan contra el 2º y el 4º.
// Lo usan dos páginas: clasificacion.html (tabla y jugadores) y calendario.html (jornadas y resultados), en
// public/ligas/. Se sirven como /masculina/... y /femenina/...: cada liga tiene sus jugadores y jornadas.
// Cada parte solo se pinta si su contenedor está en la página.
    const API_URL = '/api/individual';
    const LIGA = ligaDeLaPagina();
    const NOMBRE_LIGA = t(LIGA === 'femenina' ? 'Liga femenina' : 'Liga masculina');

    let isAdmin = false;
    let estado = null;          // respuesta de getEstado
    const editando = new Set(); // ids de partidos con el formulario de resultado abierto
    let jornadaVista = null;    // jornada elegida en los botones del calendario (null: la que está en juego)

    const url = action => `${API_URL}?action=${action}&liga=${LIGA}`;
    const $ = id => document.getElementById(id);

    // ==================== INICIALIZACIÓN ====================
    function init() {
        isAdmin = esAdmin();
        pintarSelectorLiga();
        document.getElementById('adminPanel').style.display = isAdmin ? 'block' : 'none';
        document.getElementById('adminBadge').style.display = isAdmin ? 'flex' : 'none';

        $('shareStandingsBtn')?.addEventListener('click', compartirClasificacion);
        if (isAdmin) {
            // Clasificación: jugadores
            $('addPlayerBtn')?.addEventListener('click', agregarJugador);
            $('playerName')?.addEventListener('keypress', e => {
                if (e.key === 'Enter') agregarJugador();
            });
            // Calendario: jornadas
            $('generateRoundBtn')?.addEventListener('click', generarJornada);
            $('undoRoundBtn')?.addEventListener('click', deshacerJornada);
            $('archiveLeagueBtn')?.addEventListener('click', archivarLiga);
            $('resetIndividualBtn')?.addEventListener('click', resetear);
            $('superTiebreakIndividual')?.addEventListener('change', cambiarSuperTiebreak);
        }
        // Los comentarios van en los partidos, que solo están en el calendario
        if ($('matchesContainer')) iniciarComentarios('individual', tituloPartido);
        cargar();
    }

    // Título de la ventana de comentarios de un partido
    function tituloPartido(id) {
        const p = estado?.partidos.find(x => x.id === id);
        return p
            ? t('{local} vs {visitante} · Jornada {j}', { local: `${p.local1}/${p.local2}`, visitante: `${p.visitante1}/${p.visitante2}`, j: p.jornada })
            : t('Comentarios');
    }

    async function cargar() {
        try {
            const data = await apiFetch(url('getEstado'));
            if (data.success) {
                estado = data.data;
                pintar();
            }
        } catch (error) {
            console.error('Error cargando la liga:', error);
            ($('standingsContainer') || $('matchesContainer')).innerHTML =
                `<p class="info-text" style="color: #f87171;">${t('Error de conexión con el servidor')}</p>`;
        }
    }

    function pintar() {
        mostrarJugadores();
        mostrarPanelJornadas();
        mostrarClasificacion();
        mostrarJornadas();
    }

    // ==================== JUGADORES (administración) ====================
    function mostrarJugadores() {
        if (!isAdmin || !$('playersList')) return;
        const lista = document.getElementById('playersList');
        const info = document.getElementById('playersInfo');
        const jugadores = estado.jugadores;
        const bloqueado = estado.empezada;

        if (jugadores.length === 0) {
            lista.innerHTML = '';
            info.textContent = t('Añade a los jugadores y ordénalos: ese orden decide las parejas de la jornada 1.');
            return;
        }

        lista.innerHTML = jugadores.map((j, i) => `
            <li>
                <span class="num">${ordinal(i + 1)}</span>
                <span class="nombre-jugador con-avatar">${avatarJugador(j.id, j.nombre, 'xs')}<span>${escapeHtml(j.nombre)}</span></span>
                ${bloqueado ? '' : `
                    <button class="btn-ico" title="${t('Subir')}" aria-label="${t('Subir a {nombre}', { nombre: escapeHtml(j.nombre) })}" ${i === 0 ? 'disabled' : ''}
                            onclick="moverJugador(${Number(j.id)}, -1)">${icono('subir')}</button>
                    <button class="btn-ico" title="${t('Bajar')}" aria-label="${t('Bajar a {nombre}', { nombre: escapeHtml(j.nombre) })}" ${i === jugadores.length - 1 ? 'disabled' : ''}
                            onclick="moverJugador(${Number(j.id)}, 1)">${icono('desplegar')}</button>`}
                <button class="btn-ico" title="${t('Foto')}" aria-label="${t('Foto de {nombre}', { nombre: escapeHtml(j.nombre) })}" onclick="fotoJugador(${Number(j.id)})">${icono('camara')}</button>
                <button class="btn-ico" title="${t('Cambiar nombre')}" aria-label="${t('Cambiar nombre')}" onclick="renombrarJugador(${Number(j.id)})">${icono('editar')}</button>
                ${bloqueado ? '' : `<button class="btn-ico peligro" title="${t('Eliminar')}" aria-label="${t('Eliminar a {nombre}', { nombre: escapeHtml(j.nombre) })}" onclick="eliminarJugador(${Number(j.id)})">${icono('papelera')}</button>`}
            </li>
        `).join('');

        const n = jugadores.length;
        if (bloqueado) {
            info.textContent = t('{n} jugadores. La liga ya ha empezado: para cambiar jugadores u orden hay que resetearla.', { n });
        } else if (n >= 4 && n % 4 === 0) {
            info.textContent = t('{n} jugadores: listo para empezar. El orden de la lista decide las parejas de la jornada 1.', { n });
        } else {
            const faltan = 4 - (n % 4);
            info.textContent = t('{n} jugadores. Tienen que ser múltiplo de 4: faltan {faltan} para llegar a {total}.', { n, faltan, total: n + faltan });
        }
    }

    async function agregarJugador() {
        const input = document.getElementById('playerName');
        const nombre = input.value.trim();
        if (!nombre) {
            notificar(t('Escribe el nombre del jugador'), 'error');
            return;
        }
        if (await enviarAccion(url('addJugador'), { nombre }, { ok: t('"{nombre}" añadido', { nombre }), error: t('Error al añadir') })) {
            input.value = '';
            input.focus();
            await cargar();
        }
    }

    async function moverJugador(id, delta) {
        const ids = estado.jugadores.map(j => j.id);
        const i = ids.indexOf(id);
        const destino = i + delta;
        if (i < 0 || destino < 0 || destino >= ids.length) return;
        [ids[i], ids[destino]] = [ids[destino], ids[i]];
        if (await enviarAccion(url('ordenarJugadores'), { ids }, { error: t('Error al ordenar') })) {
            await cargar();
        }
    }

    async function renombrarJugador(id) {
        const jugador = estado.jugadores.find(j => j.id === id);
        if (!jugador) return;
        const nombre = await pedirTexto(t('Nuevo nombre del jugador:'), jugador.nombre, { titulo: t('Cambiar nombre') });
        if (!nombre || nombre === jugador.nombre) return;
        if (await enviarAccion(url('renameJugador'), { id, nombre }, { ok: t('Ahora se llama "{nombre}"', { nombre }), error: t('Error al renombrar') })) {
            await cargar();
        }
    }

    async function eliminarJugador(id) {
        const jugador = estado.jugadores.find(j => j.id === id);
        if (!await confirmar(t('¿Eliminar a "{nombre}" de la liga?', { nombre: jugador?.nombre }), {
            titulo: t('Eliminar jugador'), textoAceptar: t('Eliminar'), iconoAceptar: 'papelera', peligro: true
        })) return;
        if (await enviarAccion(url('deleteJugador'), { id }, { ok: t('Jugador eliminado'), error: t('Error al eliminar') })) {
            await cargar();
        }
    }

    // ==================== JORNADAS (administración) ====================
    function mostrarPanelJornadas() {
        const progreso = estado.empezada ? t('Jornada {j} de {total}', { j: estado.jornadaActual, total: estado.totalJornadas }) : t('Sin empezar');
        if ($('progresoLiga')) $('progresoLiga').textContent = estado.terminada ? t('Liga terminada') : progreso;
        if (!isAdmin || !$('generateRoundBtn')) return;

        const n = estado.jugadores.length;
        const siguiente = estado.jornadaActual + 1;
        const boton = document.getElementById('generateRoundBtn');
        boton.querySelector('span').textContent = estado.empezada ? t('Generar jornada {n}', { n: siguiente }) : t('Empezar liga (jornada 1)');
        boton.disabled = !estado.puedeGenerar;
        boton.style.display = estado.terminada ? 'none' : '';
        document.getElementById('undoRoundBtn').style.display = estado.empezada ? '' : 'none';
        document.getElementById('superTiebreakIndividual').checked = estado.superTiebreak;

        // Archivar: en cuanto hay algún resultado; al terminar la liga pasa a ser la acción principal
        const archivar = $('archiveLeagueBtn');
        archivar.style.display = estado.partidos.some(p => p.completado) ? '' : 'none';
        archivar.classList.toggle('btn-primary', estado.terminada);
        archivar.classList.toggle('btn-secondary', !estado.terminada);

        let titulo;
        let detalle = '';
        if (estado.terminada) {
            titulo = t('Liga terminada ({n} jornadas)', { n: estado.totalJornadas });
            detalle = t('Archívala para guardarla en el historial y empezar otra con los mismos jugadores.');
        } else if (!estado.empezada) {
            titulo = t('Sin empezar');
            detalle = t('Liga de {n} jornadas.', { n: estado.totalJornadas });
        } else {
            titulo = t('Jornada {j} de {total}', { j: estado.jornadaActual, total: estado.totalJornadas });
        }
        document.getElementById('estadoLiga').innerHTML = `${escapeHtml(titulo)}${detalle ? `<small>${escapeHtml(detalle)}</small>` : ''}`;

        let pista = '';
        if (!estado.puedeGenerar && !estado.terminada) {
            if (!estado.empezada) {
                pista = n < 4 ? t('Hacen falta al menos 4 jugadores.') : t('Hacen falta 4, 8, 12, 16… jugadores (ahora hay {n}).', { n });
            } else {
                const pendientes = estado.partidos.filter(p => p.jornada === estado.jornadaActual && !p.completado).length;
                pista = pendientes === 1
                    ? t('Para generar la jornada {siguiente} falta 1 resultado de la jornada {actual}.', { siguiente, actual: estado.jornadaActual })
                    : t('Para generar la jornada {siguiente} faltan {n} resultados de la jornada {actual}.', { siguiente, n: pendientes, actual: estado.jornadaActual });
            }
        } else if (estado.puedeGenerar && estado.empezada) {
            pista = t('La jornada {n} se formará con la clasificación actual.', { n: siguiente });
        }
        document.getElementById('generateHint').textContent = pista;
    }

    async function generarJornada() {
        const siguiente = estado.jornadaActual + 1;
        const texto = estado.empezada
            ? t('Se formarán las parejas de la jornada {siguiente} con la clasificación actual. Después ya no se podrán corregir los resultados de la jornada {actual}.', { siguiente, actual: estado.jornadaActual })
            : t('Se formarán las parejas de la jornada 1 con el orden de la lista de jugadores. Después ya no se podrán añadir, quitar ni reordenar jugadores.');
        if (!await confirmar(texto, { titulo: t('Generar jornada {n}', { n: siguiente }), iconoTitulo: 'calendario', textoAceptar: t('Generar') })) return;

        const data = await enviarAccion(url('generarJornada'), {}, { ok: t('Jornada {n} generada', { n: siguiente }), error: t('Error al generar la jornada') });
        if (data) {
            jornadaVista = data.jornada;
            await cargar();
        }
    }

    async function deshacerJornada() {
        const j = estado.jornadaActual;
        if (!await confirmar(t('¿Borrar la jornada {n}? Solo se puede si todavía no tiene resultados.', { n: j }), {
            titulo: t('Deshacer jornada'), iconoTitulo: 'volver', textoAceptar: t('Borrar jornada'), peligro: true
        })) return;
        if (await enviarAccion(url('deshacerJornada'), {}, { ok: t('Jornada {n} borrada', { n: j }), error: t('No se ha podido deshacer') })) {
            await cargar();
        }
    }

    // Guarda la liga en el historial (clasificación y resultados) y vacía las jornadas
    async function archivarLiga() {
        const sugerido = `${NOMBRE_LIGA} ${new Date().toLocaleDateString(LOCALE)}`;
        const nombre = await pedirTexto(
            t('Se guardarán la clasificación y los resultados en el historial y se vaciarán las jornadas para empezar otra liga con los mismos jugadores. Nombre de la liga:'),
            sugerido, { titulo: t('Archivar liga'), iconoTitulo: 'archivar', textoAceptar: t('Archivar') });
        if (nombre === null) return;
        const data = await enviarAccion(url('archivarLiga'), { nombre }, { error: t('Error al archivar') });
        if (data) {
            editando.clear();
            jornadaVista = null;
            await cargar();
            notificar(t('«{nombre}» guardada en el historial', { nombre: data.nombre }));
        }
    }

    async function resetear() {
        if (!await confirmar(t('¿Resetear la liga?\nSe borrarán todas las jornadas y resultados. Los jugadores y su orden se conservan.'), {
            titulo: t('Resetear liga'), iconoTitulo: 'reiniciar', textoAceptar: t('Resetear'), peligro: true
        })) return;
        if (await enviarAccion(url('resetIndividual'), {}, { ok: t('Liga reseteada'), error: t('Error al resetear') })) {
            editando.clear();
            jornadaVista = null;
            await cargar();
        }
    }

    async function cambiarSuperTiebreak(e) {
        const activar = e.target.checked;
        const ok = await enviarAccion(url('configurar'), { super_tiebreak: activar }, {
            ok: activar ? t('El tercer set será un súper tie-break') : t('El tercer set vuelve a ser un set normal'),
            error: t('Error al cambiar la opción')
        });
        if (!ok) {
            e.target.checked = !activar;
            return;
        }
        estado.superTiebreak = activar;
        mostrarJornadas();
    }

    // ==================== CLASIFICACIÓN ====================
    const conSigno = n => (n > 0 ? `+${n}` : `${n}`);
    const difSets = e => e.sets_favor - e.sets_contra;
    const difJuegos = e => e.juegos_favor - e.juegos_contra;

    function mostrarClasificacion() {
        const container = $('standingsContainer');
        if (!container) return;
        const tabla = estado.clasificacion;

        if (tabla.length === 0) {
            container.innerHTML = `<p class="info-text">${t('Todavía no hay jugadores inscritos.')}</p>`;
            return;
        }

        const signo = n => `<span class="${n > 0 ? 'positivo' : n < 0 ? 'negativo' : ''}">${conSigno(n)}</span>`;
        container.innerHTML = `
            <div class="standings-wrapper"><table class="standings-table">
                <thead><tr>
                    <th>#</th><th>${t('Jugador')}</th><th title="${t('Partidos jugados')}">${t('PJ')}</th><th title="${t('Partidos ganados')}">${t('PG')}</th>
                    <th title="${t('Perdidos 2-1')}">${t('PP1')}</th><th title="${t('Perdidos 2-0')}">${t('PP0')}</th>
                    <th title="${t('Diferencia de sets')}">${t('DS')}</th><th title="${t('Diferencia de juegos')}">${t('DJ')}</th><th>Pts</th>
                </tr></thead>
                <tbody>
                    ${tabla.map((j, idx) => `
                        <tr>
                            <td><span class="pos ${idx < 3 && estado.empezada ? `pos-${idx + 1}` : ''}">${idx + 1}</span></td>
                            <td><span class="con-avatar">${avatarJugador(j.id, j.nombre, 'sm')}<button class="ui-enlace" title="${t('Ver partidos')}" onclick="verJugador(${Number(j.id)})">${escapeHtml(j.nombre)}</button></span></td>
                            <td>${j.pj}</td>
                            <td>${j.pg}</td>
                            <td>${j.pp1}</td>
                            <td>${j.pp0}</td>
                            <td>${signo(difSets(j))}</td>
                            <td>${signo(difJuegos(j))}</td>
                            <td class="col-pts">${j.puntos}</td>
                        </tr>`).join('')}
                </tbody>
            </table></div>
            <p class="info-text" style="margin-top: 0.5rem; font-size: 0.75rem;">
                ${t('Cada jugador suma los puntos de su pareja en cada partido (3 por victoria, 1 por derrota 2-1). Desempates: diferencia de sets, diferencia de juegos y sets a favor. Pulsa en un jugador para ver sus partidos.')}
            </p>`;
    }

    // ==================== JORNADAS ====================
    function setsGanados(p) {
        let local = 0;
        let visitante = 0;
        for (let n = 1; n <= 3; n++) {
            const l = p[`set${n}_local`];
            const v = p[`set${n}_visitante`];
            if (l === null || l === undefined || v === null || v === undefined) continue;
            if (l > v) local++; else visitante++;
        }
        return { local, visitante };
    }

    function textoSets(p, desdeVisitante = false) {
        const partes = [];
        for (let n = 1; n <= 3; n++) {
            const l = p[`set${n}_local`];
            const v = p[`set${n}_visitante`];
            if (l === null || l === undefined || v === null || v === undefined) continue;
            partes.push(desdeVisitante ? `${v}-${l}` : `${l}-${v}`);
        }
        return partes.join(', ');
    }

    function partidosPorJornada() {
        const jornadas = {};
        for (const p of estado.partidos) (jornadas[p.jornada] ??= []).push(p);
        return jornadas;
    }

    function mostrarJornadas() {
        const container = $('matchesContainer');
        if (!container) return;
        if (!estado.empezada) {
            container.innerHTML = `<p class="info-text">${isAdmin
                ? t('La liga todavía no ha empezado: añade a los jugadores (múltiplo de 4), ordénalos y pulsa «Empezar liga».')
                : t('La liga todavía no ha empezado.')}</p>`;
            return;
        }

        let html = estado.superTiebreak
            ? `<div class="aviso-liga">${icono('pelota')}<span>${t('El tercer set se juega como <strong>súper tie-break</strong> (a 10 puntos, diferencia de 2).')}</span></div>`
            : '';

        const jornadas = partidosPorJornada();
        if (!jornadas[jornadaVista]) jornadaVista = estado.jornadaActual;
        const jornada = jornadaVista;

        // Un botón por jornada (1 a 10): las jugadas, la que está en juego y las que aún no se han generado
        const total = Math.max(estado.totalJornadas, ...Object.keys(jornadas).map(Number));
        html += `<div class="selector-jornadas" role="tablist" aria-label="${t('Jornadas')}">`;
        for (let n = 1; n <= total; n++) {
            const ps = jornadas[n];
            const clase = !ps ? 'futura'
                : ps.every(p => p.completado) ? 'jugada'
                : 'en-juego';
            const titulo = !ps ? t('Jornada {n}: todavía no se ha generado', { n })
                : clase === 'jugada' ? t('Jornada {n}: jugada', { n })
                : t('Jornada {n}: en juego', { n });
            html += `<button class="btn-jornada ${clase}" role="tab" aria-selected="${n === jornada}" title="${titulo}" aria-label="${titulo}"
                        ${ps ? `onclick="verJornada(${n})"` : 'disabled'}>${n}</button>`;
        }
        html += '</div>';

        const partidos = jornadas[jornada];
        const jugados = partidos.filter(p => p.completado).length;
        html += `
            <div class="jornada" data-jornada="${jornada}" role="tabpanel">
                <div class="jornada-header">
                    <span class="jornada-titulo">
                        ${icono('calendario')} ${t('Jornada {n}', { n: jornada })}
                        <span class="jornada-progreso">${t('{jugados}/{total} jugados', { jugados, total: partidos.length })}</span>
                    </span>
                    <span class="jornada-acciones">
                        <button class="btn-ico" title="${t('Compartir jornada')}" aria-label="${t('Compartir la jornada {n}', { n: jornada })}"
                                onclick="compartirJornada(${jornada})">${icono('compartir')}</button>
                    </span>
                </div>
                <div class="jornada-partidos">
                    ${partidos.map(p => mostrarPartido(p)).join('')}
                </div>
            </div>`;
        container.innerHTML = html;
        pintarZonasComentarios();
    }

    function nombrePareja(id1, nombre1, id2, nombre2) {
        return `<span class="con-avatar"><span class="avatares">${avatarJugador(id1, nombre1, 'xs')}${avatarJugador(id2, nombre2, 'xs')}</span><span class="pareja">`
            + `<button class="ui-enlace" onclick="verJugador(${Number(id1)})">${escapeHtml(nombre1)}</button>`
            + `<span class="separador">/</span>`
            + `<button class="ui-enlace" onclick="verJugador(${Number(id2)})">${escapeHtml(nombre2)}</button>`
            + `</span></span>`;
    }

    function filaMarcador(p, lado, sets) {
        const esLocal = lado === 'local';
        const otro = esLocal ? 'visitante' : 'local';
        const ganador = !!p.completado && (esLocal ? sets.local > sets.visitante : sets.visitante > sets.local);
        const pareja = esLocal
            ? nombrePareja(p.local1_id, p.local1, p.local2_id, p.local2)
            : nombrePareja(p.visitante1_id, p.visitante1, p.visitante2_id, p.visitante2);

        const juegos = [];
        if (p.completado) {
            for (let n = 1; n <= 3; n++) {
                const a = p[`set${n}_${lado}`];
                const b = p[`set${n}_${otro}`];
                if (a === null || a === undefined || b === null || b === undefined) continue;
                juegos.push(`<span class="juego ${a > b ? 'gana' : ''}">${Number(a)}</span>`);
            }
        }
        const puntos = p.completado ? Number(esLocal ? p.puntos_local : p.puntos_visitante) : null;
        return `
            <div class="marcador-fila ${ganador ? 'ganador' : ''}">
                ${pareja}
                <span class="juegos">${juegos.join('')}</span>
                <span class="puntos">${puntos === null ? '' : `${puntos} pt${puntos === 1 ? '' : 's'}`}</span>
            </div>`;
    }

    function mostrarPartido(p) {
        const sets = setsGanados(p);
        const grupo = `<span class="grupo">${t('Grupo {desde}-{hasta}', { desde: ordinal(p.orden * 4 + 1), hasta: ordinal(p.orden * 4 + 4) })}</span>`;
        const marcador = `<div class="marcador">${filaMarcador(p, 'local', sets)}${filaMarcador(p, 'visitante', sets)}</div>`;
        const editable = isAdmin && p.jornada === estado.jornadaActual;

        if (editable && editando.has(p.id)) {
            return `<div class="partido en-edicion">${grupo}${marcador}${formularioResultado(p)}</div>`;
        }

        let pie = p.completado
            ? `<span class="estado">${icono('check-circulo')} ${t('Jugado')}</span>`
            : `<span class="estado">${icono('reloj')} ${t('Pendiente')}</span>`;
        if (editable) {
            pie += p.completado
                ? `<span class="acciones">
                       <button class="btn btn-secondary btn-sm" onclick="editarResultado(${Number(p.id)})">${icono('editar')}${t('Corregir')}</button>
                       <button class="btn btn-danger btn-sm" onclick="anularResultado(${Number(p.id)})">${icono('papelera')}${t('Anular')}</button>
                   </span>`
                : `<span class="acciones">
                       <button class="btn btn-primary btn-sm" onclick="editarResultado(${Number(p.id)})">${icono('mas')}${t('Resultado')}</button>
                   </span>`;
        }

        return `
            <div class="partido ${p.completado ? 'jugado' : 'pendiente'}">
                ${grupo}
                ${marcador}
                <div class="partido-pie">${pie}</div>
                ${zonaComentarios(p.id)}
            </div>`;
    }

    function formularioResultado(p) {
        const valor = v => (p.completado && v !== null && v !== undefined) ? `value="${Number(v)}"` : '';
        const local = `${p.local1} / ${p.local2}`;
        const visitante = `${p.visitante1} / ${p.visitante2}`;
        const setInput = n => {
            const esStb = n === 3 && estado.superTiebreak;
            const etiqueta = esStb ? t('Súper tie-break (si 1-1)') : n === 3 ? t('Set 3 (si 1-1)') : t('Set {n}', { n });
            const max = esStb ? 30 : 7;
            const marca = n === 3 ? '' : '0';
            return `
            <div class="set-card">
                <label for="set${n}_local_${p.id}">${etiqueta}</label>
                <div class="set-inputs">
                    <input type="number" inputmode="numeric" id="set${n}_local_${p.id}" placeholder="${marca}" min="0" max="${max}" step="1"
                           aria-label="${etiqueta}: ${escapeHtml(local)}" ${valor(p[`set${n}_local`])}>
                    <span>-</span>
                    <input type="number" inputmode="numeric" id="set${n}_visit_${p.id}" placeholder="${marca}" min="0" max="${max}" step="1"
                           aria-label="${etiqueta}: ${escapeHtml(visitante)}" ${valor(p[`set${n}_visitante`])}>
                </div>
            </div>`;
        };
        return `
            <p class="info-text" style="margin: 0.25rem 0 0;">
                ${t('Juegos de <strong>{local}</strong> – <strong>{visitante}</strong>', { local: escapeHtml(local), visitante: escapeHtml(visitante) })}
            </p>
            <div class="sets-container">${setInput(1)}${setInput(2)}${setInput(3)}</div>
            <div class="action-buttons">
                <button class="btn btn-secondary btn-sm" onclick="cancelarEdicion(${Number(p.id)})">${t('Cancelar')}</button>
                <button class="btn btn-success btn-sm" onclick="guardarResultado(${Number(p.id)})">
                    ${icono('check')}${p.completado ? t('Guardar corrección') : t('Guardar resultado')}
                </button>
            </div>`;
    }

    function editarResultado(id) {
        editando.add(id);
        mostrarJornadas();
        document.getElementById(`set1_local_${id}`)?.focus();
    }

    function cancelarEdicion(id) {
        editando.delete(id);
        mostrarJornadas();
    }

    async function guardarResultado(id) {
        const p = estado.partidos.find(x => x.id === id);
        if (!p) return;
        const sets = [1, 2, 3].map(n => [leerNumero(`set${n}_local_${id}`), leerNumero(`set${n}_visit_${id}`)]);
        const validacion = validarResultado(sets, { superTiebreak: estado.superTiebreak });
        if (validacion.error) {
            notificar(validacion.error, 'error');
            return;
        }
        const ok = await enviarAccion(url('guardarResultado'), {
            id,
            set1_local: sets[0][0], set1_visitante: sets[0][1],
            set2_local: sets[1][0], set2_visitante: sets[1][1],
            set3_local: sets[2][0], set3_visitante: sets[2][1]
        }, {
            ok: `${p.completado ? t('Resultado corregido') : t('Resultado guardado')}: ${p.local1}/${p.local2} ${validacion.setsLocal}-${validacion.setsVisitante} ${p.visitante1}/${p.visitante2}`,
            error: t('Error al guardar')
        });
        if (ok) {
            editando.delete(id);
            await cargar();
        }
    }

    async function anularResultado(id) {
        const p = estado.partidos.find(x => x.id === id);
        if (!p) return;
        if (!await confirmar(t('¿Anular el resultado de {local} contra {visitante}?\nEl partido volverá a quedar pendiente.', { local: `${p.local1}/${p.local2}`, visitante: `${p.visitante1}/${p.visitante2}` }), {
            titulo: t('Anular resultado'), textoAceptar: t('Anular'), iconoAceptar: 'papelera', peligro: true
        })) return;
        if (await enviarAccion(url('anularResultado'), { id }, { ok: t('Resultado anulado'), error: t('Error al anular') })) {
            editando.delete(id);
            await cargar();
        }
    }

    // ==================== FOTOS ====================
    // Avatar de un jugador: su foto o sus iniciales de color
    function avatarJugador(id, nombre, tam) {
        const jugador = estado?.jugadores.find(j => j.id === id);
        return avatar(nombre, { tipo: 'jugador', id, fotoV: jugador?.foto_v, tam });
    }

    async function fotoJugador(id) {
        const jugador = estado.jugadores.find(j => j.id === id);
        if (!isAdmin || !jugador) return;
        if (await gestionarFoto({ tipo: 'jugador', id, nombre: jugador.nombre, fotoV: jugador.foto_v })) {
            await cargar();
        }
    }

    // ==================== FICHA DE JUGADOR ====================
    function partidosDeJugador(id) {
        return estado.partidos
            .filter(p => [p.local1_id, p.local2_id, p.visitante1_id, p.visitante2_id].includes(id))
            .map(p => {
                const esLocal = p.local1_id === id || p.local2_id === id;
                const companero = esLocal
                    ? (p.local1_id === id ? p.local2 : p.local1)
                    : (p.visitante1_id === id ? p.visitante2 : p.visitante1);
                const rivales = esLocal ? `${p.visitante1} / ${p.visitante2}` : `${p.local1} / ${p.local2}`;
                const sets = setsGanados(p);
                const puntos = esLocal ? p.puntos_local : p.puntos_visitante;
                return {
                    jornada: p.jornada,
                    companero,
                    rivales,
                    jugado: !!p.completado,
                    puntos,
                    marcador: esLocal ? `${sets.local}-${sets.visitante}` : `${sets.visitante}-${sets.local}`,
                    sets: textoSets(p, !esLocal),
                    icono: puntos === 3 ? '✅' : puntos === 1 ? '🟡' : '❌',
                    chip: puntos === 3
                        ? `<span class="racha racha-v" title="${t('Victoria')}">${t('V')}</span>`
                        : `<span class="racha ${puntos === 1 ? 'racha-d1' : 'racha-d0'}" title="${puntos === 1 ? t('Derrota 2-1') : t('Derrota 2-0')}">${t('D')}</span>`
                };
            })
            .sort((a, b) => a.jornada - b.jornada);
    }

    function verJugador(id) {
        const j = estado.clasificacion.find(c => c.id === id);
        if (!j) return;
        const partidos = partidosDeJugador(id);
        const jugados = partidos.filter(p => p.jugado);
        const pendientes = partidos.filter(p => !p.jugado);
        const racha = jugados.slice(-5);

        const stat = (valor, etiqueta) => `<div class="pareja-stat"><strong>${valor}</strong><span>${etiqueta}</span></div>`;
        const fila = (p, derecha) => `
            <div class="pareja-partido">
                <div>
                    <div>${t('con <strong>{companero}</strong> contra {rivales}', { companero: escapeHtml(p.companero), rivales: escapeHtml(p.rivales) })}</div>
                    <div class="detalle">${t('Jornada {n}', { n: Number(p.jornada) })}</div>
                </div>
                <div style="text-align: right; white-space: nowrap;">${derecha}</div>
            </div>`;

        abrirVentana({
            titulo: t('Ficha del jugador'),
            iconoTitulo: 'pareja',
            ancho: 580,
            html: `
                <div class="ficha-cabecera">
                    ${avatarJugador(j.id, j.nombre, 'lg')}
                    <div><strong>${escapeHtml(j.nombre)}</strong><span class="sub">${ordinal(j.posicion)} · ${t('{n} puntos', { n: j.puntos })}</span></div>
                </div>
                <div class="pareja-stats">
                    ${stat(ordinal(j.posicion), t('Posición'))}
                    ${stat(j.puntos, t('Puntos'))}
                    ${stat(j.pj, t('Jugados'))}
                    ${stat(j.pg, t('Ganados'))}
                    ${stat(j.pp1, t('Perd. 2-1'))}
                    ${stat(j.pp0, t('Perd. 2-0'))}
                    ${stat(conSigno(difSets(j)), t('Dif. sets'))}
                    ${stat(conSigno(difJuegos(j)), t('Dif. juegos'))}
                </div>
                ${racha.length ? `
                    <div class="pareja-racha"><span style="color: #94a3b8;">${t('Últimos partidos:')}</span>${racha.map(p => p.chip).join('')}</div>` : ''}
                <div class="pareja-seccion">${t('Jugados ({n})', { n: jugados.length })}</div>
                ${jugados.length
                    ? jugados.map(p => fila(p, `${p.chip} <strong>${p.marcador}</strong> <span class="detalle">(${escapeHtml(p.sets)})</span><div class="detalle">+${p.puntos} pts</div>`)).join('')
                    : `<p class="info-text">${t('Todavía no ha jugado ningún partido')}</p>`}
                ${pendientes.length ? `
                    <div class="pareja-seccion">${t('Pendiente')}</div>
                    ${pendientes.map(p => fila(p, `<span class="detalle" style="display: inline-flex; align-items: center; gap: 0.3rem;">${icono('reloj')} ${t('Pendiente')}</span>`)).join('')}` : ''}
            `,
            botones: [
                { texto: t('Compartir'), icono: 'compartir', alPulsar: () => { compartirJugador(j, jugados, pendientes); } },
                { texto: t('Cerrar'), clase: 'btn-primary', valor: null }
            ]
        });
    }

    // ==================== COMPARTIR (WhatsApp) ====================
    const enlace = pagina => `👉 ${location.origin}/${LIGA}/${pagina}`;

    function compartirClasificacion() {
        if (!estado || estado.clasificacion.length === 0) {
            notificar(t('Todavía no hay jugadores'), 'info');
            return;
        }
        const medallas = ['🥇', '🥈', '🥉'];
        const lineas = [t('🏆 *{liga} · Clasificación*', { liga: NOMBRE_LIGA })];
        if (estado.empezada) {
            const enJuego = estado.partidos.some(p => p.jornada === estado.jornadaActual && !p.completado);
            lineas.push(t('Jornada {j} de {total}', { j: estado.jornadaActual, total: estado.totalJornadas }) + (enJuego ? t(' (en juego)') : ''));
        }
        lineas.push('');
        estado.clasificacion.forEach((j, i) => {
            lineas.push(`${(estado.empezada && medallas[i]) || `${i + 1}.`} ${j.nombre} — *${j.puntos} pts* ${t('({pj} PJ, {pg} G)', { pj: j.pj, pg: j.pg })}`);
        });
        lineas.push('', enlace('clasificacion'));
        compartirTexto(t('Compartir clasificación'), lineas.join('\n'));
    }

    function compartirJornada(jornada) {
        const partidos = partidosPorJornada()[jornada] || [];
        const lineas = [t('📅 *{liga} · Jornada {n}*', { liga: NOMBRE_LIGA, n: jornada }), ''];
        for (const p of partidos) {
            const local = `${p.local1} / ${p.local2}`;
            const visitante = `${p.visitante1} / ${p.visitante2}`;
            if (p.completado) {
                const s = setsGanados(p);
                lineas.push(`✅ ${s.local > s.visitante ? `*${local}*` : local} ${s.local}-${s.visitante} ${s.visitante > s.local ? `*${visitante}*` : visitante} (${textoSets(p)})`);
            } else {
                lineas.push(`⏳ ${local} vs ${visitante}`);
            }
        }
        lineas.push('', enlace('calendario'));
        compartirTexto(t('Compartir jornada {n}', { n: jornada }), lineas.join('\n'));
    }

    function compartirJugador(j, jugados, pendientes) {
        const lineas = [
            t('🎾 *{nombre}* · {liga}', { nombre: j.nombre, liga: NOMBRE_LIGA }),
            t('{pos} con {pts} pts ({pj} PJ, {pg} G)', { pos: ordinal(j.posicion), pts: j.puntos, pj: j.pj, pg: j.pg }),
            ''
        ];
        for (const p of jugados) lineas.push(`${p.icono} ${t('J{j} con {companero} vs {rivales}', { j: p.jornada, companero: p.companero, rivales: p.rivales })}: ${p.marcador} (${p.sets})`);
        for (const p of pendientes) lineas.push(`⏳ ${t('J{j} con {companero} vs {rivales}', { j: p.jornada, companero: p.companero, rivales: p.rivales })}`);
        lineas.push('', enlace('clasificacion'));
        compartirTexto(t('Compartir {nombre}', { nombre: j.nombre }), lineas.join('\n'));
    }

    // ==================== UTILIDADES ====================
    // Botones de jornada del calendario: muestran los partidos de la jornada elegida
    window.verJornada = function(n) {
        jornadaVista = n;
        mostrarJornadas();
        document.querySelector(`.btn-jornada[aria-selected="true"]`)?.focus();
    };

    window.moverJugador = moverJugador;
    window.renombrarJugador = renombrarJugador;
    window.eliminarJugador = eliminarJugador;
    window.editarResultado = editarResultado;
    window.cancelarEdicion = cancelarEdicion;
    window.guardarResultado = guardarResultado;
    window.anularResultado = anularResultado;
    window.verJugador = verJugador;
    window.fotoJugador = fotoJugador;
    window.compartirJornada = compartirJornada;

    init();
