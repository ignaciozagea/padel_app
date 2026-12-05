// ==================== IDIOMA (español / inglés) ====================
// Se carga antes que el resto de scripts. Los textos del código se escriben en español y pasan por t():
//   t('Jornada {n}', { n: 3 })  ->  "Jornada 3"  /  "Round 3"
// Si un texto no tiene traducción se muestra en español (nunca se rompe nada).
// El HTML fijo de cada página se traduce al cargar (traducirPagina) buscando cada texto en el diccionario.
// Los mensajes de error del servidor (en español) se traducen en apiFetch (traducirServidor).

const CLAVE_IDIOMA = 'padelgo.idioma';
const IDIOMAS = ['es', 'en'];

const IDIOMA = (() => {
    try {
        const guardado = typeof localStorage !== 'undefined' && localStorage.getItem(CLAVE_IDIOMA);
        return IDIOMAS.includes(guardado) ? guardado : 'es';
    } catch {
        return 'es';
    }
})();

// Para fechas y horas (toLocaleString)
const LOCALE = IDIOMA === 'en' ? 'en-GB' : 'es-ES';

// Guarda el idioma elegido y recarga la página para aplicarlo en todo
function cambiarIdioma(idioma) {
    if (!IDIOMAS.includes(idioma) || idioma === IDIOMA) return;
    localStorage.setItem(CLAVE_IDIOMA, idioma);
    location.reload();
}

// ---------- Diccionario español -> inglés ----------
const TRADUCCIONES_EN = {
    // --- Páginas: títulos y barra superior ---
    'Pádel GO · Liga de pádel': 'Pádel GO · Padel league',
    'Clasificación, jornadas y resultados de la liga de pádel': 'Standings, rounds and results of the padel league',
    'Clasificación · Pádel GO': 'Standings · Pádel GO',
    'Clasificación de la liga de pádel: cada jornada cambian las parejas según la clasificación': 'Padel league standings: partners change every round based on the standings',
    'Calendario · Pádel GO': 'Calendar · Pádel GO',
    'Historial · Pádel GO': 'History · Pádel GO',
    'Historial de ligas de pádel: campeones y clasificaciones finales': 'Padel league history: champions and final standings',
    'Calendario de la liga de pádel: jornadas, partidos y resultados': 'Padel league calendar: rounds, matches and results',
    'Pádel GO, inicio': 'Pádel GO, home',
    'Secciones': 'Sections',
    'Inicio': 'Home',
    'Liga': 'League',
    'Calendario': 'Calendar',
    'Historial': 'History',
    'Ajustes': 'Settings',
    'Administrador': 'Administrator',
    'Salir': 'Log out',

    // --- Portada ---
    'Liga de pádel': 'Padel league',
    'Clasificación, jornadas y resultados de la liga. Cada jornada cambian las parejas según la clasificación':
        'Standings, rounds and results of the league. Partners change every round based on the standings',

    // --- Ajustes ---
    'Cerrar ajustes': 'Close settings',
    'Idioma': 'Language',
    'Inicia sesión para gestionar los jugadores, las jornadas y los resultados.': 'Log in to manage the players, rounds and results.',
    'Contraseña': 'Password',
    'Contraseña de administrador': 'Administrator password',
    'Entrar': 'Log in',
    'Sesión iniciada': 'Logged in',
    '(hasta las {hora})': '(until {hora})',
    'Cerrar sesión': 'Log out',
    'Guardar': 'Save',
    'Instalar la app': 'Install the app',
    'Ya estás usando Pádel GO como app.': 'You are already using Pádel GO as an app.',
    'Instalar app': 'Install app',
    'iPhone y iPad': 'iPhone and iPad',
    'Abre la web en': 'Open the website in',
    'Pulsa el menú': 'Tap the menu',
    '(arriba a la derecha).': '(top right).',
    'Elige': 'Choose',
    '«Instalar aplicación»': '"Install app"',
    'o': 'or',
    '«Añadir a pantalla de inicio»': '"Add to Home Screen"',
    'Pulsa': 'Tap',
    'Compartir': 'Share',
    'y pulsa': 'and tap',
    'Añadir': 'Add',
    '❌ Introduce la contraseña': '❌ Enter the password',
    'Contraseña incorrecta': 'Wrong password',
    '✅ Acceso concedido. Ahora puedes gestionar la liga.': '✅ Access granted. You can now manage the league.',
    '¿Cerrar la sesión de administrador?': 'Log out of the administrator session?',
    '👋 Sesión cerrada': '👋 Logged out',
    '✅ Pádel GO instalada': '✅ Pádel GO installed',

    // --- Páginas de la liga: clasificación y calendario ---
    'Jornadas, partidos y resultados. Pulsa en un jugador para ver su ficha.': 'Rounds, matches and results. Tap a player to see their profile.',
    'Cada jornada cambian las parejas según la clasificación: en cada grupo de 4, el 1º y el 3º juegan contra el 2º y el 4º':
        'Partners change every round based on the standings: in each group of 4, 1st and 3rd play against 2nd and 4th',
    'Jugadores': 'Players',
    'Nombre del jugador': 'Player name',
    'Jornadas': 'Rounds',
    'Gestionar jornadas': 'Manage rounds',
    'Empezar liga': 'Start league',
    'Deshacer última jornada': 'Undo last round',
    'Resetear liga': 'Reset league',
    'Tercer set como': 'Third set as a',
    'súper tie-break': 'super tie-break',
    '(a 10 puntos, diferencia de 2)': '(first to 10 points, win by 2)',
    'Clasificación': 'Standings',
    '{local} vs {visitante} · Jornada {j}': '{local} vs {visitante} · Round {j}',
    'Comentarios': 'Comments',
    'Error de conexión con el servidor': 'Could not connect to the server',
    'Añade a los jugadores y ordénalos: ese orden decide las parejas de la jornada 1.': 'Add the players and put them in order: that order decides the pairs for round 1.',
    'Subir': 'Move up',
    'Subir a {nombre}': 'Move {nombre} up',
    'Bajar': 'Move down',
    'Bajar a {nombre}': 'Move {nombre} down',
    'Foto': 'Photo',
    'Foto de {nombre}': 'Photo of {nombre}',
    'Cambiar nombre': 'Rename',
    'Eliminar': 'Delete',
    'Eliminar a {nombre}': 'Delete {nombre}',
    '{n} jugadores. La liga ya ha empezado: para cambiar jugadores u orden hay que resetearla.': '{n} players. The league has already started: reset it to change the players or their order.',
    '{n} jugadores: listo para empezar. El orden de la lista decide las parejas de la jornada 1.': '{n} players: ready to start. The order of the list decides the pairs for round 1.',
    '{n} jugadores. Tienen que ser múltiplo de 4: faltan {faltan} para llegar a {total}.': '{n} players. It must be a multiple of 4: {faltan} more needed to reach {total}.',
    'Escribe el nombre del jugador': 'Type the player\'s name',
    '"{nombre}" añadido': '"{nombre}" added',
    'Error al añadir': 'Could not add',
    'Error al ordenar': 'Could not reorder',
    'Nuevo nombre del jugador:': 'New name for the player:',
    'Ahora se llama "{nombre}"': 'Now called "{nombre}"',
    'Error al renombrar': 'Could not rename',
    '¿Eliminar a "{nombre}" de la liga?': 'Remove "{nombre}" from the league?',
    'Eliminar jugador': 'Delete player',
    'Jugador eliminado': 'Player deleted',
    'Error al eliminar': 'Could not delete',
    'Jornada {j} de {total}': 'Round {j} of {total}',
    'Sin empezar': 'Not started',
    'Liga terminada': 'League finished',
    'Generar jornada {n}': 'Create round {n}',
    'Empezar liga (jornada 1)': 'Start league (round 1)',
    'Liga terminada ({n} jornadas)': 'League finished ({n} rounds)',
    'Archívala para guardarla en el historial y empezar otra con los mismos jugadores.': 'Archive it to save it in the history and start another one with the same players.',
    'Liga de {n} jornadas.': 'League of {n} rounds.',
    'Hacen falta al menos 4 jugadores.': 'At least 4 players are needed.',
    'Hacen falta 4, 8, 12, 16… jugadores (ahora hay {n}).': '4, 8, 12, 16… players are needed (there are {n} now).',
    'Para generar la jornada {siguiente} falta 1 resultado de la jornada {actual}.': 'To create round {siguiente}, 1 result from round {actual} is missing.',
    'Para generar la jornada {siguiente} faltan {n} resultados de la jornada {actual}.': 'To create round {siguiente}, {n} results from round {actual} are missing.',
    'La jornada {n} se formará con la clasificación actual.': 'Round {n} will be made from the current standings.',
    'Se formarán las parejas de la jornada {siguiente} con la clasificación actual. Después ya no se podrán corregir los resultados de la jornada {actual}.':
        'The pairs for round {siguiente} will be made from the current standings. After that, the results of round {actual} can no longer be corrected.',
    'Se formarán las parejas de la jornada 1 con el orden de la lista de jugadores. Después ya no se podrán añadir, quitar ni reordenar jugadores.':
        'The pairs for round 1 will be made from the order of the player list. After that, players can no longer be added, removed or reordered.',
    'Generar': 'Create',
    'Jornada {n} generada': 'Round {n} created',
    'Error al generar la jornada': 'Could not create the round',
    '¿Borrar la jornada {n}? Solo se puede si todavía no tiene resultados.': 'Delete round {n}? This is only possible if it has no results yet.',
    'Deshacer jornada': 'Undo round',
    'Borrar jornada': 'Delete round',
    'Jornada {n} borrada': 'Round {n} deleted',
    'No se ha podido deshacer': 'Could not undo',
    '¿Resetear la liga?\nSe borrarán todas las jornadas y resultados. Los jugadores y su orden se conservan.':
        'Reset the league?\nAll rounds and results will be deleted. The players and their order are kept.',
    'Resetear': 'Reset',
    'Liga reseteada': 'League reset',
    'Error al resetear': 'Could not reset',
    'El tercer set será un súper tie-break': 'The third set will be a super tie-break',
    'El tercer set vuelve a ser un set normal': 'The third set is a normal set again',
    'Error al cambiar la opción': 'Could not change the option',
    'Todavía no hay jugadores inscritos.': 'No players have signed up yet.',
    'Jugador': 'Player',
    'Partidos jugados': 'Matches played',
    'Partidos ganados': 'Matches won',
    'Perdidos 2-1': 'Lost 2-1',
    'Perdidos 2-0': 'Lost 2-0',
    'Diferencia de sets': 'Set difference',
    'Diferencia de juegos': 'Game difference',
    'PJ': 'P',
    'PG': 'W',
    'PP1': 'L1',
    'PP0': 'L0',
    'DS': 'SD',
    'DJ': 'GD',
    'Ver partidos': 'View matches',
    'Cada jugador suma los puntos de su pareja en cada partido (3 por victoria, 1 por derrota 2-1). Desempates: diferencia de sets, diferencia de juegos y sets a favor. Pulsa en un jugador para ver sus partidos.':
        'Each player gets the points of their pair in every match (3 for a win, 1 for a 2-1 loss). Tie-breakers: set difference, game difference and sets won. Tap a player to see their matches.',
    'La liga todavía no ha empezado: añade a los jugadores (múltiplo de 4), ordénalos y pulsa «Empezar liga».':
        'The league has not started yet: add the players (a multiple of 4), put them in order and tap "Start league".',
    'La liga todavía no ha empezado.': 'The league has not started yet.',
    'El tercer set se juega como <strong>súper tie-break</strong> (a 10 puntos, diferencia de 2).':
        'The third set is played as a <strong>super tie-break</strong> (first to 10 points, win by 2).',
    'Jornada {n}': 'Round {n}',
    '{jugados}/{total} jugados': '{jugados}/{total} played',
    'Compartir jornada': 'Share round',
    'Jornada {n}: todavía no se ha generado': 'Round {n}: not generated yet',
    'Jornada {n}: jugada': 'Round {n}: played',
    'Jornada {n}: en juego': 'Round {n}: in progress',
    'Compartir la jornada {n}': 'Share round {n}',
    'Grupo {desde}-{hasta}': 'Group {desde}-{hasta}',
    'Jugado': 'Played',
    'Pendiente': 'Pending',
    'Corregir': 'Correct',
    'Anular': 'Cancel result',
    'Resultado': 'Result',
    'Súper tie-break (si 1-1)': 'Super tie-break (if 1-1)',
    'Set 3 (si 1-1)': 'Set 3 (if 1-1)',
    'Set {n}': 'Set {n}',
    'Juegos de <strong>{local}</strong> – <strong>{visitante}</strong>': 'Games of <strong>{local}</strong> – <strong>{visitante}</strong>',
    'Cancelar': 'Cancel',
    'Guardar corrección': 'Save correction',
    'Guardar resultado': 'Save result',
    'Resultado corregido': 'Result corrected',
    'Resultado guardado': 'Result saved',
    'Error al guardar': 'Could not save',
    '¿Anular el resultado de {local} contra {visitante}?\nEl partido volverá a quedar pendiente.':
        'Cancel the result of {local} against {visitante}?\nThe match will be pending again.',
    'Anular resultado': 'Cancel result',
    'Resultado anulado': 'Result cancelled',
    'Error al anular': 'Could not cancel',
    'Victoria': 'Win',
    'V': 'W',
    'Derrota 2-1': 'Loss 2-1',
    'Derrota 2-0': 'Loss 2-0',
    'D': 'L',
    'con <strong>{companero}</strong> contra {rivales}': 'with <strong>{companero}</strong> against {rivales}',
    'Ficha del jugador': 'Player profile',
    '{n} puntos': '{n} points',
    'Posición': 'Position',
    'Puntos': 'Points',
    'Jugados': 'Played',
    'Ganados': 'Won',
    'Perd. 2-1': 'Lost 2-1',
    'Perd. 2-0': 'Lost 2-0',
    'Dif. sets': 'Set diff.',
    'Dif. juegos': 'Game diff.',
    'Últimos partidos:': 'Last matches:',
    'Jugados ({n})': 'Played ({n})',
    'Todavía no ha jugado ningún partido': 'No matches played yet',
    'Cerrar': 'Close',
    'Todavía no hay jugadores': 'There are no players yet',
    '🏆 *{liga} · Clasificación*': '🏆 *{liga} · Standings*',
    ' (en juego)': ' (in progress)',
    '({pj} PJ, {pg} G)': '({pj} P, {pg} W)',
    'Compartir clasificación': 'Share standings',
    '📅 *{liga} · Jornada {n}*': '📅 *{liga} · Round {n}*',
    'Compartir jornada {n}': 'Share round {n}',
    '🎾 *{nombre}* · {liga}': '🎾 *{nombre}* · {liga}',
    'Liga masculina': "Men's league",
    'Liga femenina': "Women's league",
    '{pos} con {pts} pts ({pj} PJ, {pg} G)': '{pos} with {pts} pts ({pj} P, {pg} W)',
    'J{j} con {companero} vs {rivales}': 'R{j} with {companero} vs {rivales}',
    'Compartir {nombre}': 'Share {nombre}',

    // --- Historial de ligas ---
    'Ligas terminadas: campeones, clasificación final y resultados. Pulsa en una liga para verla entera.':
        'Finished leagues: champions, final standings and results. Tap a league to see all of it.',
    'Ligas anteriores': 'Past leagues',
    '{n} jornadas': '{n} rounds',
    '{j} de {total} jornadas (sin terminar)': '{j} of {total} rounds (not finished)',
    '{n} jugadores': '{n} players',
    'Todavía no hay ligas archivadas. Cuando termine una liga, archívala desde «Gestionar jornadas» en el calendario.':
        'There are no archived leagues yet. When a league finishes, archive it from "Manage rounds" in the calendar.',
    'Todavía no hay ligas archivadas.': 'There are no archived leagues yet.',
    'Ver {nombre}': 'View {nombre}',
    'Sin jugar': 'Not played',
    '¿Borrar «{nombre}» del historial? No se puede deshacer.': 'Delete "{nombre}" from the history? This cannot be undone.',
    'Borrar del historial': 'Delete from history',
    'Liga borrada del historial': 'League deleted from the history',
    'Clasificación final': 'Final standings',
    'Resultados por jornada': 'Results by round',
    '🏆 *{nombre}* · Clasificación final': '🏆 *{nombre}* · Final standings',
    'Archivar liga': 'Archive league',
    'Se guardarán la clasificación y los resultados en el historial y se vaciarán las jornadas para empezar otra liga con los mismos jugadores. Nombre de la liga:':
        'The standings and results will be saved in the history and the rounds will be cleared to start another league with the same players. League name:',
    'Archivar': 'Archive',
    'Error al archivar': 'Could not archive',
    '«{nombre}» guardada en el historial': '"{nombre}" saved in the history',
    'Liga no encontrada': 'League not found',
    'No hay resultados que guardar: juega al menos un partido antes de archivar la liga': 'There are no results to save: play at least one match before archiving the league',

    // --- Comentarios ---
    '{n} comentario': '{n} comment',
    '{n} comentarios': '{n} comments',
    'Comentar el partido': 'Comment on the match',
    'Nuevo': 'New',
    'Ver': 'View',
    'Ver y escribir comentarios': 'View and write comments',
    'ahora': 'now',
    'hace {n} min': '{n} min ago',
    'hace {n} h': '{n} h ago',
    'Cargando…': 'Loading…',
    'Borrar comentario': 'Delete comment',
    'Todavía no hay comentarios.': 'No comments yet.',
    'No se han podido cargar los comentarios.': 'The comments could not be loaded.',
    'Tu nombre': 'Your name',
    'Escribe un comentario…': 'Write a comment…',
    'Comentario': 'Comment',
    'Publicar': 'Post',
    'Escribe tu nombre': 'Type your name',
    'Escribe el comentario': 'Type the comment',
    'Comentario publicado': 'Comment posted',
    'No se ha podido publicar': 'Could not post',
    '¿Borrar este comentario?': 'Delete this comment?',
    'Borrar': 'Delete',
    'Comentario borrado': 'Comment deleted',
    'No se ha podido borrar': 'Could not delete',

    // --- Ventanas, avisos y compartir (ui.js) ---
    'Confirmar': 'Confirm',
    'Aceptar': 'OK',
    'Introduce un valor': 'Enter a value',
    'Copiar': 'Copy',
    'Copiado al portapapeles': 'Copied to the clipboard',
    'No se ha podido copiar el texto': 'The text could not be copied',
    'Más opciones': 'More options',

    // --- Fotos ---
    'la pareja': 'the pair',
    'el jugador': 'the player',
    'Elegir foto': 'Choose photo',
    'Quitar foto': 'Remove photo',
    'Se recorta en cuadrado y se reduce automáticamente. La web es pública: sube la foto solo si {quien} está de acuerdo.':
        'It is cropped to a square and resized automatically. The website is public: only upload the photo if {quien} agrees.',
    'Guardar foto': 'Save photo',
    'Elige primero una foto': 'Choose a photo first',
    'Foto guardada': 'Photo saved',
    'No se ha podido guardar la foto': 'The photo could not be saved',
    'Vista previa de la foto': 'Photo preview',
    'No se ha podido leer esa imagen. Prueba con otra (JPG o PNG).': 'That image could not be read. Try another one (JPG or PNG).',
    '¿Quitar la foto de {nombre}?': 'Remove the photo of {nombre}?',
    'Quitar': 'Remove',
    'Foto quitada': 'Photo removed',
    'No se ha podido quitar': 'Could not remove',

    // --- Conexión y sesión (api.js) ---
    'Respuesta no válida del servidor ({status})': 'Invalid response from the server ({status})',
    '📴 Sin conexión: se muestran los últimos datos guardados': '📴 Offline: showing the last saved data',
    '⚠️ Tu sesión ha caducado. Vuelve a iniciar sesión.': '⚠️ Your session has expired. Please log in again.',
    'Tu sesión ha caducado': 'Your session has expired',
    'Error': 'Error',
    'Error desconocido': 'Unknown error',
    '❌ Error de conexión con el servidor': '❌ Could not connect to the server',

    // --- Validación de resultados (api.js) ---
    '❌ Valor no válido en el set {n} (entre 0 y {max})': '❌ Invalid value in set {n} (between 0 and {max})',
    '❌ Completa el set {n}': '❌ Fill in set {n}',
    '❌ El set {n} no puede quedar empatado': '❌ Set {n} cannot be a draw',
    '❌ Completa los dos valores del set 3': '❌ Fill in both values of set 3',
    '❌ El súper tie-break ({a}-{b}) no es válido: se gana a 10 puntos con 2 de diferencia (10-8, 11-9, 12-10...)':
        '❌ The super tie-break ({a}-{b}) is not valid: it is won at 10 points by a margin of 2 (10-8, 11-9, 12-10...)',
    '❌ El set {n} ({a}-{b}) no es válido: debe ser 6-0 a 6-4, 7-5 o 7-6': '❌ Set {n} ({a}-{b}) is not valid: it must be 6-0 to 6-4, 7-5 or 7-6',
    '❌ Con 1-1 en sets hay que indicar el resultado del set 3': '❌ At 1-1 in sets, the result of set 3 is required',
    '❌ El set 3 no puede quedar empatado': '❌ Set 3 cannot be a draw',
    '❌ No se juega set 3 si un equipo ha ganado los dos primeros': '❌ There is no set 3 if a team has won the first two',

    // --- Mensajes del servidor (functions/api) ---
    'Cuerpo de la petición no válido': 'Invalid request body',
    'Método no permitido': 'Method not allowed',
    'Ruta no encontrada': 'Route not found',
    'No autorizado': 'Unauthorized',
    'Error interno del servidor': 'Internal server error',
    'El servidor no tiene configurada la contraseña de administrador': 'The server has no administrator password configured',
    'El nombre no puede estar vacío': 'The name cannot be empty',
    'El comentario no puede estar vacío': 'The comment cannot be empty',
    'Completa los dos valores del set 3': 'Fill in both values of set 3',
    'Con 1-1 en sets hay que indicar el resultado del set 3': 'At 1-1 in sets, the result of set 3 is required',
    'No se juega set 3 si un equipo ha ganado los dos primeros': 'There is no set 3 if a team has won the first two',
    'Opción no válida': 'Invalid option',
    'Partido no encontrado': 'Match not found',
    'Acción no válida': 'Invalid action',
    'Tipo de foto no válido': 'Invalid photo type',
    'La foto tiene que ser una imagen JPEG': 'The photo must be a JPEG image',
    'La foto no es válida': 'The photo is not valid',
    'La foto es demasiado grande': 'The photo is too large',
    'Sin foto': 'No photo',
    'Jugador no encontrado': 'Player not found',
    'Pareja no encontrada': 'Pair not found',
    'Tipo de partido no válido': 'Invalid match type',
    'Has enviado muchos comentarios seguidos. Espera unos minutos.': 'You have sent many comments in a row. Wait a few minutes.',
    'Comentario no encontrado': 'Comment not found',
    'Ya hay un jugador con ese nombre': 'There is already a player with that name',
    'La liga ya ha empezado: no se pueden cambiar los jugadores ni su orden. Resetéala para hacerlo.':
        'The league has already started: the players and their order cannot be changed. Reset it to do so.',
    'Solo se pueden modificar los resultados de la última jornada (las parejas de las siguientes dependen de ellos)':
        'Only the results of the last round can be changed (the pairs of the following rounds depend on them)',
    'La lista de jugadores no coincide con los inscritos': 'The player list does not match the players signed up',
    'No hay ninguna jornada que deshacer': 'There is no round to undo'
};

// Mensajes del servidor que llevan números: expresión -> traducción
const PATRONES_SERVIDOR_EN = [
    [/^Contraseña incorrecta \((\d+) intentos? restantes?\)$/, m => `Wrong password (${intentos(m[1])} left)`],
    [/^Demasiados intentos fallidos\. Prueba de nuevo en (\d+) minutos?\.$/, m => `Too many failed attempts. Try again in ${minutosEn(m[1])}.`],
    [/^Demasiados intentos fallidos\. Bloqueado durante (\d+) minutos?\.$/, m => `Too many failed attempts. Locked for ${minutosEn(m[1])}.`],
    [/^Valor no válido en el set (\d+) \(debe ser un número entre 0 y (\d+)\)$/, m => `Invalid value in set ${m[1]} (it must be a number between 0 and ${m[2]})`],
    [/^El set (\d+) es obligatorio$/, m => `Set ${m[1]} is required`],
    [/^El set (\d+) no puede quedar empatado$/, m => `Set ${m[1]} cannot be a draw`],
    [/^El súper tie-break \((\d+)-(\d+)\) no es válido/, m => `The super tie-break (${m[1]}-${m[2]}) is not valid: it is won at 10 points by a margin of 2 (10-8, 11-9, 12-10...)`],
    [/^El set (\d+) \((\d+)-(\d+)\) no es un resultado válido/, m => `Set ${m[1]} (${m[2]}-${m[3]}) is not a valid result: it must be 6-0 to 6-4, 7-5 or 7-6`],
    [/^El nombre no puede superar (\d+) caracteres$/, m => `The name cannot be longer than ${m[1]} characters`],
    [/^El comentario no puede superar (\d+) caracteres$/, m => `The comment cannot be longer than ${m[1]} characters`],
    [/^Para empezar hacen falta 4, 8, 12, 16… jugadores \(múltiplo de 4\)\. Ahora hay (\d+)\.$/, m => `4, 8, 12, 16… players (a multiple of 4) are needed to start. There are ${m[1]} now.`],
    [/^La liga ya ha jugado sus (\d+) jornadas$/, m => `The league has already played its ${m[1]} rounds`],
    [/^Faltan resultados de la jornada (\d+)$/, m => `Results from round ${m[1]} are missing`],
    [/^La jornada (\d+) ya tiene resultados: anúlalos antes de deshacerla$/, m => `Round ${m[1]} already has results: cancel them before undoing it`]
];

const intentos = n => `${n} attempt${Number(n) === 1 ? '' : 's'}`;
const minutosEn = n => `${n} minute${Number(n) === 1 ? '' : 's'}`;

// ---------- Funciones ----------
// Traduce un texto escrito en español y rellena sus {variables}
function t(texto, variables) {
    let r = IDIOMA === 'en' ? (TRADUCCIONES_EN[texto] ?? texto) : texto;
    if (variables) r = r.replace(/\{(\w+)\}/g, (marca, clave) => (clave in variables ? String(variables[clave]) : marca));
    return r;
}

// ¿Tiene traducción al inglés? (lo usan los tests)
function tieneTraduccion(texto) {
    return Object.hasOwn(TRADUCCIONES_EN, texto);
}

// Ordinal: 1º, 2º... / 1st, 2nd, 3rd, 4th...
function ordinal(n) {
    if (IDIOMA !== 'en') return `${n}º`;
    const resto100 = n % 100;
    if (resto100 >= 11 && resto100 <= 13) return `${n}th`;
    return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
}

// Mensaje de error del servidor (en español) al idioma elegido
function traducirServidor(mensaje) {
    if (IDIOMA !== 'en' || typeof mensaje !== 'string') return mensaje;
    if (tieneTraduccion(mensaje)) return TRADUCCIONES_EN[mensaje];
    for (const [patron, traducir] of PATRONES_SERVIDOR_EN) {
        const m = mensaje.match(patron);
        if (m) return traducir(m);
    }
    return mensaje;
}

// Traduce el HTML fijo de la página: textos, title, aria-label y placeholder.
// Cada texto se busca entero (sin espacios de más); lo que no está en el diccionario se queda igual.
function traducirPagina(raiz = document.body) {
    if (IDIOMA !== 'en') return;
    const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
        acceptNode: nodo => (nodo.parentElement?.closest('script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    for (let nodo = caminante.nextNode(); nodo; nodo = caminante.nextNode()) {
        const texto = nodo.nodeValue.replace(/\s+/g, ' ').trim();
        if (!texto || !tieneTraduccion(texto)) continue;
        const [, antes, , despues] = nodo.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
        nodo.nodeValue = antes + TRADUCCIONES_EN[texto] + despues;
    }
    for (const atributo of ['title', 'aria-label', 'placeholder']) {
        raiz.querySelectorAll(`[${atributo}]`).forEach(el => {
            const valor = el.getAttribute(atributo);
            if (tieneTraduccion(valor)) el.setAttribute(atributo, TRADUCCIONES_EN[valor]);
        });
    }
    document.title = t(document.title);
    const descripcion = document.querySelector('meta[name="description"]');
    if (descripcion) descripcion.content = t(descripcion.content);
}

if (typeof document !== 'undefined') {
    document.documentElement.lang = IDIOMA;
    traducirPagina();
}
