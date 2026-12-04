    // ==================== VENTANA DE AJUSTES ====================
    // Idioma, acceso de administrador e instrucciones para instalar la app (Android e iPhone)
    const ajustesModal = document.getElementById('ajustesModal');

    function abrirAjustes() {
        document.getElementById('adminPassword').value = '';
        document.getElementById('loginError').textContent = '';
        ajustesModal.classList.add('active');
        if (!getAdminToken()) document.getElementById('adminPassword').focus();
    }

    function cerrarAjustes() {
        ajustesModal.classList.remove('active');
        document.getElementById('ajustesBtn').focus();
    }

    document.getElementById('ajustesBtn').addEventListener('click', abrirAjustes);
    document.getElementById('cerrarAjustesBtn').addEventListener('click', cerrarAjustes);
    ajustesModal.addEventListener('click', e => { if (e.target === ajustesModal) cerrarAjustes(); });
    document.addEventListener('keydown', e => {
        // Si hay una confirmación abierta encima (cerrar sesión), Escape solo cierra esa
        if (e.key === 'Escape' && ajustesModal.classList.contains('active') && !document.querySelector('.ui-fondo')) cerrarAjustes();
    });

    // ==================== IDIOMA ====================
    // El idioma elegido se guarda en este dispositivo y se aplica a todas las páginas (js/i18n.js)
    document.querySelectorAll('[data-idioma]').forEach(boton => {
        const activo = boton.dataset.idioma === IDIOMA;
        boton.classList.toggle('btn-primary', activo);
        boton.classList.toggle('btn-secondary', !activo);
        boton.setAttribute('aria-pressed', String(activo));
        boton.addEventListener('click', () => cambiarIdioma(boton.dataset.idioma));
    });

    // ==================== ACCESO DE ADMINISTRADOR ====================
    async function iniciarSesion() {
        const password = document.getElementById('adminPassword').value;
        const errorDiv = document.getElementById('loginError');
        const boton = document.getElementById('confirmLoginBtn');

        if (!password) {
            errorDiv.textContent = t('❌ Introduce la contraseña');
            return;
        }

        boton.disabled = true;
        try {
            const data = await apiFetch('/api/login', { method: 'POST', body: { password }, autenticar: false });
            if (data.success && data.token) {
                guardarSesion(data.token);
                document.getElementById('adminPassword').value = '';
                errorDiv.textContent = '';
                mostrarEstadoSesion();
                notificar(t('✅ Acceso concedido. Ahora puedes gestionar la liga.'));
            } else {
                errorDiv.textContent = '❌ ' + (data.error || t('Contraseña incorrecta'));
            }
        } catch (error) {
            console.error('Error:', error);
            errorDiv.textContent = t('❌ Error de conexión con el servidor');
        } finally {
            boton.disabled = false;
        }
    }

    // Muestra "Entrar" o "Cerrar sesión" según haya un token válido; el engranaje lleva un punto si hay sesión
    function mostrarEstadoSesion() {
        const token = getAdminToken();
        document.getElementById('adminLoggedOut').style.display = token ? 'none' : 'block';
        document.getElementById('adminLoggedIn').style.display = token ? 'block' : 'none';
        document.getElementById('ajustesBtn').classList.toggle('con-sesion', !!token);
        if (token) {
            const caduca = new Date(Number(token.split('.')[0]));
            const hora = caduca.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
            document.getElementById('sessionExpiry').textContent = t('(hasta las {hora})', { hora });
            cargarCodigoComentarios();
        }
    }

    async function salir() {
        const seguro = await confirmar(t('¿Cerrar la sesión de administrador?'), { titulo: t('Cerrar sesión'), iconoTitulo: 'salir', textoAceptar: t('Cerrar sesión') });
        if (!seguro) return;
        sessionStorage.removeItem(AUTH_KEY);
        mostrarEstadoSesion();
        notificar(t('👋 Sesión cerrada'));
    }

    document.getElementById('adminLogoutBtn').addEventListener('click', salir);
    document.getElementById('confirmLoginBtn').addEventListener('click', iniciarSesion);
    document.getElementById('adminPassword').addEventListener('keydown', e => {
        if (e.key === 'Enter') iniciarSesion();
    });

    // ==================== CÓDIGO PARA COMENTAR ====================
    function mostrarEstadoCodigo(codigo) {
        document.getElementById('codigoEstado').textContent = codigo
            ? t('Comentarios activados. Comparte este código en el grupo de jugadores.')
            : t('Comentarios desactivados: los partidos solo muestran los comentarios que ya existan.');
    }

    async function cargarCodigoComentarios() {
        try {
            const data = await apiFetch('/api/comentarios?action=getCodigo', { method: 'POST', body: {} });
            if (data.success) {
                document.getElementById('codigoComentarios').value = data.codigo;
                mostrarEstadoCodigo(data.codigo);
            }
        } catch (error) {
            console.error('Error cargando el código:', error);
        }
    }

    async function guardarCodigoComentarios() {
        const codigo = document.getElementById('codigoComentarios').value.trim();
        if (codigo && codigo.length < 4) {
            notificar(t('El código tiene que tener al menos 4 caracteres'), 'error');
            return;
        }
        const data = await enviarAccion('/api/comentarios?action=configurarCodigo', { codigo }, {
            ok: codigo ? t('Código guardado: comentarios activados') : t('Comentarios desactivados'),
            error: t('No se ha podido guardar el código')
        });
        if (data) mostrarEstadoCodigo(codigo);
    }

    document.getElementById('guardarCodigoBtn').addEventListener('click', guardarCodigoComentarios);
    document.getElementById('codigoComentarios').addEventListener('keydown', e => {
        if (e.key === 'Enter') guardarCodigoComentarios();
    });

    // ==================== INSTALAR COMO APP (PWA) ====================
    // Android/Chrome (y ordenador): el navegador avisa con "beforeinstallprompt" y se usa nuestro botón.
    // iPhone/iPad: Safari no lo permite, así que solo se explican los pasos.
    let solicitudInstalacion = null;

    // El iPad moderno se presenta como Mac, por eso se mira también si tiene pantalla táctil
    const esIos = /iPhone|iPad|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    function mostrarYaInstalada() {
        document.getElementById('installPlataformas').style.display = 'none';
        document.getElementById('installYa').style.display = 'block';
    }

    if (window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches) {
        mostrarYaInstalada();
    } else if (esIos) {
        // Primero los pasos del dispositivo que se está usando
        const ios = document.getElementById('installIos');
        ios.parentNode.prepend(ios);
    }

    window.addEventListener('beforeinstallprompt', e => {
        e.preventDefault();               // mostrar nuestro botón en lugar del aviso del navegador
        solicitudInstalacion = e;
        document.getElementById('installAppBtn').style.display = '';
        document.getElementById('pasosAndroid').style.display = 'none';
    });

    window.addEventListener('appinstalled', () => {
        solicitudInstalacion = null;
        mostrarYaInstalada();
        notificar(t('✅ Pádel GO instalada'));
    });

    document.getElementById('installAppBtn').addEventListener('click', async () => {
        if (!solicitudInstalacion) return;
        solicitudInstalacion.prompt();
        const { outcome } = await solicitudInstalacion.userChoice;
        solicitudInstalacion = null;
        if (outcome !== 'accepted') {
            // El aviso solo se puede usar una vez: se vuelve a los pasos manuales
            document.getElementById('installAppBtn').style.display = 'none';
            document.getElementById('pasosAndroid').style.display = '';
        }
    });

    mostrarEstadoSesion();
