// ==================== HISTORIAL DE LIGAS ====================
// Ligas archivadas: podio en la lista y, al pulsar una, la clasificación final y todos los resultados.
// Lo que se ve es una copia fija de cómo terminó cada liga (nombres de ese momento).
    const API_URL = '/api/individual';
    const LIGA = ligaDeLaPagina();   // /masculina/historial o /femenina/historial
    const url = action => `${API_URL}?action=${action}&liga=${LIGA}`;
    const $ = id => document.getElementById(id);

    let ligas = [];
    let totalJornadas = 10;

    function init() {
        pintarSelectorLiga();
        $('adminBadge').style.display = esAdmin() ? 'flex' : 'none';
        cargar();
    }

    async function cargar() {
        const container = $('historialContainer');
        try {
            const data = await apiFetch(url('getHistorial'));
            if (!data.success) throw new Error(data.error);
            ligas = data.data;
            totalJornadas = data.totalJornadas;
            pintarLista();
        } catch (error) {
            console.error('Error cargando el historial:', error);
            container.innerHTML = `<p class="info-text" style="color: #f87171;">${t('Error de conexión con el servidor')}</p>`;
        }
    }

    const fecha = ms => new Date(ms).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });

    function resumen(liga) {
        return liga.terminada
            ? t('{n} jornadas', { n: liga.jornadas })
            : t('{j} de {total} jornadas (sin terminar)', { j: liga.jornadas, total: totalJornadas });
    }

    // ==================== LISTA ====================
    function pintarLista() {
        const container = $('historialContainer');
        if (ligas.length === 0) {
            container.innerHTML = `<p class="info-text">${esAdmin()
                ? t('Todavía no hay ligas archivadas. Cuando termine una liga, archívala desde «Gestionar jornadas» en el calendario.')
                : t('Todavía no hay ligas archivadas.')}</p>`;
            return;
        }
        const podio = (medalla, nombre, clase) => nombre
            ? `<span class="podio-fila ${clase}"><span class="medalla" aria-hidden="true">${medalla}</span>${avatar(nombre, { tam: 'xs' })}<span>${escapeHtml(nombre)}</span></span>`
            : '';
        container.innerHTML = `<div class="historial-lista">${ligas.map(l => `
            <button class="historial-liga" onclick="verLiga(${Number(l.id)})" aria-label="${escapeHtml(t('Ver {nombre}', { nombre: l.nombre }))}">
                <span class="historial-cabecera">
                    <strong>${escapeHtml(l.nombre)}</strong>
                    <span class="historial-fecha">${fecha(l.archivada_en)}</span>
                </span>
                <span class="historial-podio">
                    ${podio('🥇', l.campeon, 'oro')}${podio('🥈', l.subcampeon, 'plata')}${podio('🥉', l.tercero, 'bronce')}
                </span>
                <span class="historial-pie">
                    <span>${icono('calendario')}${resumen(l)}</span>
                    <span>${icono('jugadores')}${t('{n} jugadores', { n: l.num_jugadores })}</span>
                </span>
            </button>`).join('')}</div>`;
    }

    // ==================== DETALLE DE UNA LIGA ====================
    const conSigno = n => (n > 0 ? `+${n}` : `${n}`);
    const signo = n => `<span class="${n > 0 ? 'positivo' : n < 0 ? 'negativo' : ''}">${conSigno(n)}</span>`;

    function textoSets(p) {
        const partes = [];
        for (let n = 1; n <= 3; n++) {
            const l = p[`set${n}_local`];
            const v = p[`set${n}_visitante`];
            if (l === null || l === undefined || v === null || v === undefined) continue;
            partes.push(`${l}-${v}`);
        }
        return partes.join(', ');
    }

    function tablaFinal(clasificacion) {
        return `
            <div class="standings-wrapper"><table class="standings-table">
                <thead><tr>
                    <th>#</th><th>${t('Jugador')}</th><th title="${t('Partidos jugados')}">${t('PJ')}</th><th title="${t('Partidos ganados')}">${t('PG')}</th>
                    <th title="${t('Diferencia de sets')}">${t('DS')}</th><th title="${t('Diferencia de juegos')}">${t('DJ')}</th><th>Pts</th>
                </tr></thead>
                <tbody>${clasificacion.map((j, i) => `
                    <tr>
                        <td><span class="pos ${i < 3 ? `pos-${i + 1}` : ''}">${i + 1}</span></td>
                        <td><span class="con-avatar">${avatar(j.nombre, { tam: 'sm' })}<span>${escapeHtml(j.nombre)}</span></span></td>
                        <td>${j.pj}</td>
                        <td>${j.pg}</td>
                        <td>${signo(j.sets_favor - j.sets_contra)}</td>
                        <td>${signo(j.juegos_favor - j.juegos_contra)}</td>
                        <td class="col-pts">${j.puntos}</td>
                    </tr>`).join('')}
                </tbody>
            </table></div>`;
    }

    function resultadosPorJornada(partidos) {
        const jornadas = {};
        for (const p of partidos) (jornadas[p.jornada] ??= []).push(p);
        return Object.keys(jornadas).map(Number).sort((a, b) => a - b).map(j => `
            <div class="historial-jornada">
                <div class="historial-jornada-titulo">${icono('calendario')}${t('Jornada {n}', { n: j })}</div>
                ${jornadas[j].sort((a, b) => a.orden - b.orden).map(p => {
                    const local = escapeHtml(`${p.local1} / ${p.local2}`);
                    const visitante = escapeHtml(`${p.visitante1} / ${p.visitante2}`);
                    if (!p.completado) return `<div class="historial-partido pendiente">${local} <span class="vs">vs</span> ${visitante} <span class="detalle">· ${t('Sin jugar')}</span></div>`;
                    const ganaLocal = p.puntos_local === 3;
                    return `<div class="historial-partido">
                        ${ganaLocal ? `<strong>${local}</strong>` : local}
                        <span class="resultado">${escapeHtml(textoSets(p))}</span>
                        ${ganaLocal ? visitante : `<strong>${visitante}</strong>`}
                    </div>`;
                }).join('')}
            </div>`).join('');
    }

    async function verLiga(id) {
        const data = await apiFetch(`${url('getLigaArchivada')}&id=${Number(id)}`);
        if (!data.success) {
            notificar(data.error || t('Error de conexión con el servidor'), 'error');
            return;
        }
        const liga = data.data;
        totalJornadas = data.totalJornadas;

        const botones = [{ texto: t('Compartir'), icono: 'compartir', alPulsar: () => { compartirLiga(liga); } }];
        if (esAdmin()) {
            botones.push({
                texto: t('Borrar'), icono: 'papelera', clase: 'btn-danger',
                alPulsar: async () => {
                    if (!await confirmar(t('¿Borrar «{nombre}» del historial? No se puede deshacer.', { nombre: liga.nombre }), {
                        titulo: t('Borrar del historial'), textoAceptar: t('Borrar'), iconoAceptar: 'papelera', peligro: true
                    })) return false;
                    const ok = await enviarAccion(url('borrarLigaArchivada'), { id: liga.id }, { ok: t('Liga borrada del historial'), error: t('No se ha podido borrar') });
                    if (!ok) return false;
                    await cargar();
                }
            });
        }
        botones.push({ texto: t('Cerrar'), clase: 'btn-primary', valor: null });

        abrirVentana({
            titulo: liga.nombre,
            iconoTitulo: 'trofeo',
            ancho: 680,
            html: `
                <p class="info-text historial-subtitulo">${fecha(liga.archivada_en)} · ${resumen(liga)} · ${t('{n} jugadores', { n: liga.num_jugadores })}</p>
                <div class="pareja-seccion">${t('Clasificación final')}</div>
                ${tablaFinal(liga.clasificacion)}
                <details class="historial-resultados">
                    <summary>${t('Resultados por jornada')}</summary>
                    ${resultadosPorJornada(liga.partidos)}
                </details>`,
            botones
        });
    }

    // ==================== COMPARTIR (WhatsApp) ====================
    function compartirLiga(liga) {
        const medallas = ['🥇', '🥈', '🥉'];
        const lineas = [t('🏆 *{nombre}* · Clasificación final', { nombre: liga.nombre }), resumen(liga), ''];
        liga.clasificacion.forEach((j, i) => {
            lineas.push(`${medallas[i] || `${i + 1}.`} ${j.nombre} — *${j.puntos} pts* ${t('({pj} PJ, {pg} G)', { pj: j.pj, pg: j.pg })}`);
        });
        lineas.push('', `👉 ${location.origin}/${LIGA}/historial`);
        compartirTexto(t('Compartir {nombre}', { nombre: liga.nombre }), lineas.join('\n'));
    }

    window.verLiga = verLiga;

    init();
