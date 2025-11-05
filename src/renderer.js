// Renderer.js - Lógica principal de la interfaz de usuario

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Aplicación iniciada');

    // Configurar navegación
    setupNavigation();

    // Configurar formularios
    setupForms();

    // Cargar configuración
    await loadConfigurationUI();

    // Generar contraseña inicial en la sección de alta de usuarios
    generatePassword();

    // Establecer fecha actual por defecto en todos los campos de fecha
    setDefaultDates();
});

// Configurar navegación entre secciones
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.getAttribute('data-section');

            // Actualizar items de navegación
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Actualizar secciones
            sections.forEach(section => section.classList.remove('active'));
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// Configurar manejadores de formularios
function setupForms() {
    // Formulario de Entrega
    const formEntrega = document.getElementById('form-entrega');
    if (formEntrega) {
        formEntrega.addEventListener('submit', handleEntregaSubmit);
    }

    // Formulario de Devolución
    const formDevolucion = document.getElementById('form-devolucion');
    if (formDevolucion) {
        formDevolucion.addEventListener('submit', handleDevolucionSubmit);
    }

    // Formulario de Cambio
    const formCambio = document.getElementById('form-cambio');
    if (formCambio) {
        formCambio.addEventListener('submit', handleCambioSubmit);
    }

    // Formulario de Alta de Usuarios
    const formAltaUsuarios = document.getElementById('form-alta-usuarios');
    if (formAltaUsuarios) {
        formAltaUsuarios.addEventListener('submit', handleAltaUsuariosSubmit);
    }
}

// Establecer fechas por defecto
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];

    const dateFields = [
        'entrega-fecha',
        'devolucion-fecha',
        'cambio-fecha',
        'usuario-fecha-alta'
    ];

    dateFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value) {
            field.value = today;
        }
    });
}

// Manejador del formulario de Entrega
async function handleEntregaSubmit(e) {
    e.preventDefault();

    const data = {
        type: 'entrega',
        fecha: new Date().toISOString(),
        nombre: document.getElementById('entrega-nombre').value,
        dni: document.getElementById('entrega-dni').value,
        departamento: document.getElementById('entrega-departamento').value,
        fechaEntrega: document.getElementById('entrega-fecha').value,
        tipo: document.getElementById('entrega-tipo').value,
        marca: document.getElementById('entrega-marca').value,
        modelo: document.getElementById('entrega-modelo').value,
        serie: document.getElementById('entrega-serie').value,
        procesador: document.getElementById('entrega-procesador').value,
        ram: document.getElementById('entrega-ram').value,
        disco: document.getElementById('entrega-disco').value,
        so: document.getElementById('entrega-so').value,
        accesorios: getCheckboxValues('#entrega-accesorios'),
        observaciones: document.getElementById('entrega-observaciones').value
    };

    try {
        // Guardar documento en JSON
        await window.electronAPI.saveDocument(data);

        // Generar PDF
        const pdfData = {
            nombre: data.nombre,
            dni: data.dni,
            departamento: data.departamento,
            fecha: data.fechaEntrega,
            tipo: data.tipo,
            marca: data.marca,
            modelo: data.modelo,
            serie: data.serie,
            procesador: data.procesador,
            ram: data.ram,
            disco: data.disco,
            so: data.so,
            accesorios: data.accesorios,
            observaciones: data.observaciones
        };

        const doc = await pdfGenerator.generateEntregaPDF(pdfData);
        const filename = `Entrega_${data.serie}_${data.fechaEntrega}.pdf`;

        await pdfGenerator.savePDF(doc, filename);

        showToast('Hoja de entrega generada correctamente', 'success');
        resetForm('form-entrega');
        setDefaultDates();
    } catch (error) {
        console.error('Error al generar hoja de entrega:', error);
        showToast('Error al generar la hoja de entrega: ' + error.message, 'error');
    }
}

// Manejador del formulario de Devolución
async function handleDevolucionSubmit(e) {
    e.preventDefault();

    const estadoRadio = document.querySelector('input[name="devolucion-estado"]:checked');
    if (!estadoRadio) {
        showToast('Por favor, seleccione el estado del equipo', 'warning');
        return;
    }

    const data = {
        type: 'devolucion',
        fecha: new Date().toISOString(),
        nombre: document.getElementById('devolucion-nombre').value,
        dni: document.getElementById('devolucion-dni').value,
        departamento: document.getElementById('devolucion-departamento').value,
        fechaDevolucion: document.getElementById('devolucion-fecha').value,
        serie: document.getElementById('devolucion-serie').value,
        motivo: document.getElementById('devolucion-motivo').value,
        estado: estadoRadio.value,
        accesorios: getCheckboxValues('#devolucion-accesorios'),
        observaciones: document.getElementById('devolucion-observaciones').value
    };

    try {
        // Guardar documento en JSON
        await window.electronAPI.saveDocument(data);

        // Generar PDF
        const pdfData = {
            nombre: data.nombre,
            dni: data.dni,
            departamento: data.departamento,
            fecha: data.fechaDevolucion,
            serie: data.serie,
            motivo: data.motivo,
            estado: data.estado,
            accesorios: data.accesorios,
            observaciones: data.observaciones
        };

        const doc = await pdfGenerator.generateDevolucionPDF(pdfData);
        const filename = `Devolucion_${data.serie}_${data.fechaDevolucion}.pdf`;

        await pdfGenerator.savePDF(doc, filename);

        showToast('Hoja de devolución generada correctamente', 'success');
        resetForm('form-devolucion');
        setDefaultDates();
    } catch (error) {
        console.error('Error al generar hoja de devolución:', error);
        showToast('Error al generar la hoja de devolución: ' + error.message, 'error');
    }
}

// Manejador del formulario de Cambio
async function handleCambioSubmit(e) {
    e.preventDefault();

    const data = {
        type: 'cambio',
        fecha: new Date().toISOString(),
        nombre: document.getElementById('cambio-nombre').value,
        dni: document.getElementById('cambio-dni').value,
        departamento: document.getElementById('cambio-departamento').value,
        fechaCambio: document.getElementById('cambio-fecha').value,
        serieAntiguo: document.getElementById('cambio-serie-antiguo').value,
        marcaAntiguo: document.getElementById('cambio-marca-antiguo').value,
        modeloAntiguo: document.getElementById('cambio-modelo-antiguo').value,
        estadoAntiguo: document.getElementById('cambio-estado-antiguo').value,
        tipoNuevo: document.getElementById('cambio-tipo-nuevo').value,
        marcaNuevo: document.getElementById('cambio-marca-nuevo').value,
        modeloNuevo: document.getElementById('cambio-modelo-nuevo').value,
        serieNuevo: document.getElementById('cambio-serie-nuevo').value,
        procesadorNuevo: document.getElementById('cambio-procesador-nuevo').value,
        ramNuevo: document.getElementById('cambio-ram-nuevo').value,
        discoNuevo: document.getElementById('cambio-disco-nuevo').value,
        soNuevo: document.getElementById('cambio-so-nuevo').value,
        motivo: document.getElementById('cambio-motivo').value,
        observaciones: document.getElementById('cambio-observaciones').value
    };

    try {
        // Guardar documento en JSON
        await window.electronAPI.saveDocument(data);

        // Generar PDF
        const doc = await pdfGenerator.generateCambioPDF(data);
        const filename = `Cambio_${data.serieNuevo}_${data.fechaCambio}.pdf`;

        await pdfGenerator.savePDF(doc, filename);

        showToast('Hoja de cambio generada correctamente', 'success');
        resetForm('form-cambio');
        setDefaultDates();
    } catch (error) {
        console.error('Error al generar hoja de cambio:', error);
        showToast('Error al generar la hoja de cambio: ' + error.message, 'error');
    }
}

// Manejador del formulario de Alta de Usuarios
async function handleAltaUsuariosSubmit(e) {
    e.preventDefault();

    const data = {
        type: 'alta-usuario',
        fecha: new Date().toISOString(),
        nombre: document.getElementById('usuario-nombre').value,
        dni: document.getElementById('usuario-dni').value,
        email: document.getElementById('usuario-email').value,
        departamento: document.getElementById('usuario-departamento').value,
        puesto: document.getElementById('usuario-puesto').value,
        fechaAlta: document.getElementById('usuario-fecha-alta').value,
        nombreUsuario: document.getElementById('usuario-nombre-usuario').value,
        password: document.getElementById('usuario-password').value,
        telefono: document.getElementById('usuario-telefono').value,
        permisos: getCheckboxValues('#usuario-permisos'),
        observaciones: document.getElementById('usuario-observaciones').value
    };

    try {
        // Guardar documento en JSON
        await window.electronAPI.saveDocument(data);

        // Generar PDF
        const doc = await pdfGenerator.generateAltaUsuarioPDF(data);
        const filename = `AltaUsuario_${data.nombreUsuario}_${data.fechaAlta}.pdf`;

        await pdfGenerator.savePDF(doc, filename);

        showToast('Hoja de alta de usuario generada correctamente', 'success');
        resetForm('form-alta-usuarios');
        setDefaultDates();
        generatePassword(); // Generar nueva contraseña para el próximo usuario
    } catch (error) {
        console.error('Error al generar hoja de alta de usuario:', error);
        showToast('Error al generar la hoja de alta: ' + error.message, 'error');
    }
}

// Obtener valores de checkboxes seleccionados
function getCheckboxValues(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return [];

    const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

// Resetear formulario
function resetForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
    }
}

// Mostrar notificación toast
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = 'toast show';

    // Agregar clase de tipo
    if (type) {
        toast.classList.add(type);
    }

    // Ocultar después de 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.className = 'toast';
        }, 300);
    }, 3000);
}

// Cargar jsPDF desde CDN si no está cargado
if (typeof window.jspdf === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => {
        console.log('jsPDF cargado correctamente');
    };
    script.onerror = () => {
        console.error('Error al cargar jsPDF');
        showToast('Error al cargar la librería de generación de PDFs', 'error');
    };
    document.head.appendChild(script);
}

console.log('Renderer.js cargado correctamente');
