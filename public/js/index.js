    function abrirModal() {
        document.getElementById('loginModal').classList.add('active');
        document.getElementById('adminPassword').value = '';
        document.getElementById('loginError').textContent = '';
    }

    function cerrarModal() {
        document.getElementById('loginModal').classList.remove('active');
    }

    async function iniciarSesion() {
        const password = document.getElementById('adminPassword').value;
        const errorDiv = document.getElementById('loginError');
        const boton = document.getElementById('confirmLoginBtn');

        if (!password) {
            errorDiv.textContent = '❌ Introduce la contraseña';
            return;
        }

        boton.disabled = true;
        try {
            const data = await apiFetch('/api/login', { method: 'POST', body: { password }, autenticar: false });
            if (data.success && data.token) {
                guardarSesion(data.token);
                cerrarModal();
                mostrarEstadoSesion();
                notificar('✅ Acceso concedido. Ahora puedes gestionar ligas y torneos.');
            } else {
                errorDiv.textContent = '❌ ' + (data.error || 'Contraseña incorrecta');
            }
        } catch (error) {
            console.error('Error:', error);
            errorDiv.textContent = '❌ Error de conexión con el servidor';
        } finally {
            boton.disabled = false;
        }
    }

    // ==================== SESIÓN ====================
    // Muestra "Inicia sesión" o "Cerrar sesión" según haya un token válido
    function mostrarEstadoSesion() {
        const token = getAdminToken();
        document.getElementById('adminLoggedOut').style.display = token ? 'none' : 'block';
        document.getElementById('adminLoggedIn').style.display = token ? 'block' : 'none';
        if (token) {
            const caduca = new Date(Number(token.split('.')[0]));
            const hora = caduca.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            document.getElementById('sessionExpiry').textContent = `(hasta las ${hora})`;
            cargarCodigoComentarios();
        }
    }

    // ==================== CÓDIGO PARA COMENTAR ====================
    function mostrarEstadoCodigo(codigo) {
        document.getElementById('codigoEstado').textContent = codigo
            ? 'Comentarios activados. Comparte este código en el grupo de jugadores.'
            : 'Comentarios desactivados: los partidos solo muestran los comentarios que ya existan.';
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
            notificar('El código tiene que tener al menos 4 caracteres', 'error');
            return;
        }
        const data = await enviarAccion('/api/comentarios?action=configurarCodigo', { codigo }, {
            ok: codigo ? 'Código guardado: comentarios activados' : 'Comentarios desactivados',
            error: 'No se ha podido guardar el código'
        });
        if (data) mostrarEstadoCodigo(codigo);
    }

    document.getElementById('guardarCodigoBtn').addEventListener('click', guardarCodigoComentarios);
    document.getElementById('codigoComentarios').addEventListener('keydown', e => {
        if (e.key === 'Enter') guardarCodigoComentarios();
    });

    async function salir() {
        const seguro = await confirmar('¿Cerrar la sesión de administrador?', { titulo: 'Cerrar sesión', iconoTitulo: 'salir', textoAceptar: 'Cerrar sesión' });
        if (!seguro) return;
        sessionStorage.removeItem(AUTH_KEY);
        mostrarEstadoSesion();
        notificar('👋 Sesión cerrada');
    }

    // ==================== INSTALAR COMO APP (PWA) ====================
    let solicitudInstalacion = null;

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();               // mostrar nuestro botón en lugar del aviso del navegador
        solicitudInstalacion = e;
        document.getElementById('installSection').style.display = 'block';
    });

    window.addEventListener('appinstalled', () => {
        solicitudInstalacion = null;
        document.getElementById('installSection').style.display = 'none';
        notificar('✅ Pádel GO instalada');
    });

    // iPhone/iPad: Safari no permite un botón propio, así que se explican los pasos a mano.
    // (El iPad moderno se presenta como Mac, por eso se mira también si tiene pantalla táctil.)
    const esIos = /iPhone|iPad|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const yaInstalada = window.navigator.standalone === true
        || window.matchMedia('(display-mode: standalone)').matches;
    if (esIos && !yaInstalada) {
        document.getElementById('installAppBtn').style.display = 'none';
        document.getElementById('installIos').style.display = 'block';
        document.getElementById('installSection').style.display = 'block';
    }

    document.getElementById('installAppBtn').addEventListener('click', async () => {
        if (!solicitudInstalacion) return;
        solicitudInstalacion.prompt();
        await solicitudInstalacion.userChoice;
        solicitudInstalacion = null;
        document.getElementById('installSection').style.display = 'none';
    });

    // Eventos
    document.getElementById('adminLogoutBtn').addEventListener('click', salir);
    document.getElementById('adminLoginBtn').addEventListener('click', abrirModal);
    document.getElementById('confirmLoginBtn').addEventListener('click', iniciarSesion);
    document.getElementById('adminPassword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') iniciarSesion();
    });

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('loginModal');
        if (e.target === modal) cerrarModal();
    });

    mostrarEstadoSesion();
