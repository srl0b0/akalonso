// Módulo de generación de PDFs
// Este módulo crea documentos PDF para entregas, devoluciones, cambios y altas de usuarios

// Nota: Este archivo se cargará después de jsPDF desde el CDN

class PDFGenerator {
    constructor() {
        this.companyName = 'Gestión IT';
        this.companyAddress = 'Dirección de la Empresa';
        this.companyPhone = 'Teléfono: +34 XXX XXX XXX';
        this.companyEmail = 'Email: it@empresa.com';
    }

    // Configurar información de la empresa
    setCompanyInfo(name, address, phone, email) {
        this.companyName = name || this.companyName;
        this.companyAddress = address || this.companyAddress;
        this.companyPhone = phone || this.companyPhone;
        this.companyEmail = email || this.companyEmail;
    }

    // Crear encabezado del documento
    createHeader(doc, title) {
        const pageWidth = doc.internal.pageSize.getWidth();

        // Logo/Título de la empresa
        doc.setFontSize(20);
        doc.setTextColor(37, 99, 235); // Color primario
        doc.text(this.companyName, 20, 20);

        // Título del documento
        doc.setFontSize(16);
        doc.setTextColor(30, 41, 59);
        doc.text(title, 20, 35);

        // Información de la empresa
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(this.companyAddress, pageWidth - 20, 15, { align: 'right' });
        doc.text(this.companyPhone, pageWidth - 20, 20, { align: 'right' });
        doc.text(this.companyEmail, pageWidth - 20, 25, { align: 'right' });

        // Línea separadora
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(20, 42, pageWidth - 20, 42);

        return 50; // Retorna la posición Y donde continuar
    }

    // Crear pie de página
    createFooter(doc) {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(20, pageHeight - 30, pageWidth - 20, pageHeight - 30);

        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('Firma del Empleado: _________________________', 20, pageHeight - 20);
        doc.text('Firma del Responsable IT: _________________________', pageWidth - 20, pageHeight - 20, { align: 'right' });

        doc.setFontSize(7);
        const date = new Date().toLocaleString('es-ES');
        doc.text(`Documento generado el ${date}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    // Agregar campo al documento
    addField(doc, label, value, x, y, width = 80) {
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(label, x, y);

        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.setFont(undefined, 'bold');
        const textValue = value || 'N/A';
        doc.text(textValue.toString(), x, y + 5);
        doc.setFont(undefined, 'normal');

        return y + 12;
    }

    // Generar PDF de Entrega de Ordenadores
    async generateEntregaPDF(data) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let yPos = this.createHeader(doc, 'HOJA DE ENTREGA DE ORDENADOR');

        // Información del empleado
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DEL EMPLEADO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Nombre Completo:', data.nombre, 20, yPos);
        yPos = this.addField(doc, 'DNI/NIE:', data.dni, 20, yPos);
        yPos = this.addField(doc, 'Departamento:', data.departamento, 20, yPos);
        yPos = this.addField(doc, 'Fecha de Entrega:', data.fecha, 20, yPos);

        yPos += 5;

        // Información del equipo
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DEL EQUIPO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Tipo de Equipo:', data.tipo, 20, yPos);
        yPos = this.addField(doc, 'Marca:', data.marca, 20, yPos);
        yPos = this.addField(doc, 'Modelo:', data.modelo, 20, yPos);
        yPos = this.addField(doc, 'Número de Serie:', data.serie, 20, yPos);

        if (data.procesador) yPos = this.addField(doc, 'Procesador:', data.procesador, 20, yPos);
        if (data.ram) yPos = this.addField(doc, 'RAM:', data.ram, 20, yPos);
        if (data.disco) yPos = this.addField(doc, 'Disco Duro:', data.disco, 20, yPos);
        if (data.so) yPos = this.addField(doc, 'Sistema Operativo:', data.so, 20, yPos);

        yPos += 5;

        // Accesorios
        if (data.accesorios && data.accesorios.length > 0) {
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('ACCESORIOS INCLUIDOS', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            data.accesorios.forEach(acc => {
                doc.text(`• ${acc}`, 25, yPos);
                yPos += 5;
            });
            yPos += 3;
        }

        // Observaciones
        if (data.observaciones) {
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('OBSERVACIONES', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            const lines = doc.splitTextToSize(data.observaciones, 170);
            doc.text(lines, 20, yPos);
        }

        this.createFooter(doc);

        return doc;
    }

    // Generar PDF de Devolución de Ordenadores
    async generateDevolucionPDF(data) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let yPos = this.createHeader(doc, 'HOJA DE DEVOLUCIÓN DE ORDENADOR');

        // Información del empleado
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DEL EMPLEADO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Nombre Completo:', data.nombre, 20, yPos);
        yPos = this.addField(doc, 'DNI/NIE:', data.dni, 20, yPos);
        yPos = this.addField(doc, 'Departamento:', data.departamento, 20, yPos);
        yPos = this.addField(doc, 'Fecha de Devolución:', data.fecha, 20, yPos);

        yPos += 5;

        // Información de la devolución
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DE LA DEVOLUCIÓN', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Número de Serie:', data.serie, 20, yPos);
        yPos = this.addField(doc, 'Motivo:', data.motivo, 20, yPos);
        yPos = this.addField(doc, 'Estado del Equipo:', data.estado, 20, yPos);

        yPos += 5;

        // Accesorios devueltos
        if (data.accesorios && data.accesorios.length > 0) {
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('ACCESORIOS DEVUELTOS', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            data.accesorios.forEach(acc => {
                doc.text(`• ${acc}`, 25, yPos);
                yPos += 5;
            });
            yPos += 3;
        }

        // Observaciones
        if (data.observaciones) {
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('OBSERVACIONES / DAÑOS DETECTADOS', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            const lines = doc.splitTextToSize(data.observaciones, 170);
            doc.text(lines, 20, yPos);
        }

        this.createFooter(doc);

        return doc;
    }

    // Generar PDF de Cambio de Ordenadores
    async generateCambioPDF(data) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let yPos = this.createHeader(doc, 'HOJA DE CAMBIO DE ORDENADOR');

        // Información del empleado
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DEL EMPLEADO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Nombre Completo:', data.nombre, 20, yPos);
        yPos = this.addField(doc, 'DNI/NIE:', data.dni, 20, yPos);
        yPos = this.addField(doc, 'Departamento:', data.departamento, 20, yPos);
        yPos = this.addField(doc, 'Fecha de Cambio:', data.fecha, 20, yPos);
        yPos = this.addField(doc, 'Motivo del Cambio:', data.motivo, 20, yPos);

        yPos += 5;

        // Equipo antiguo
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('EQUIPO ANTIGUO (DEVOLUCIÓN)', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Número de Serie:', data.serieAntiguo, 20, yPos);
        if (data.marcaAntiguo) yPos = this.addField(doc, 'Marca:', data.marcaAntiguo, 20, yPos);
        if (data.modeloAntiguo) yPos = this.addField(doc, 'Modelo:', data.modeloAntiguo, 20, yPos);
        yPos = this.addField(doc, 'Estado:', data.estadoAntiguo, 20, yPos);

        yPos += 5;

        // Equipo nuevo
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('EQUIPO NUEVO (ENTREGA)', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Tipo de Equipo:', data.tipoNuevo, 20, yPos);
        yPos = this.addField(doc, 'Marca:', data.marcaNuevo, 20, yPos);
        yPos = this.addField(doc, 'Modelo:', data.modeloNuevo, 20, yPos);
        yPos = this.addField(doc, 'Número de Serie:', data.serieNuevo, 20, yPos);

        if (data.procesadorNuevo) yPos = this.addField(doc, 'Procesador:', data.procesadorNuevo, 20, yPos);
        if (data.ramNuevo) yPos = this.addField(doc, 'RAM:', data.ramNuevo, 20, yPos);
        if (data.discoNuevo) yPos = this.addField(doc, 'Disco Duro:', data.discoNuevo, 20, yPos);
        if (data.soNuevo) yPos = this.addField(doc, 'Sistema Operativo:', data.soNuevo, 20, yPos);

        // Observaciones
        if (data.observaciones) {
            yPos += 5;
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('OBSERVACIONES', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            const lines = doc.splitTextToSize(data.observaciones, 170);
            doc.text(lines, 20, yPos);
        }

        this.createFooter(doc);

        return doc;
    }

    // Generar PDF de Alta de Usuarios
    async generateAltaUsuarioPDF(data) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let yPos = this.createHeader(doc, 'HOJA DE ALTA DE USUARIO');

        // Información del usuario
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.setFont(undefined, 'bold');
        doc.text('DATOS DEL USUARIO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Nombre Completo:', data.nombre, 20, yPos);
        yPos = this.addField(doc, 'DNI/NIE:', data.dni, 20, yPos);
        yPos = this.addField(doc, 'Email Corporativo:', data.email, 20, yPos);
        yPos = this.addField(doc, 'Departamento:', data.departamento, 20, yPos);
        yPos = this.addField(doc, 'Puesto de Trabajo:', data.puesto, 20, yPos);
        yPos = this.addField(doc, 'Fecha de Alta:', data.fechaAlta, 20, yPos);
        if (data.telefono) yPos = this.addField(doc, 'Teléfono:', data.telefono, 20, yPos);

        yPos += 5;

        // Credenciales de acceso
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('CREDENCIALES DE ACCESO', 20, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 8;

        yPos = this.addField(doc, 'Nombre de Usuario:', data.nombreUsuario, 20, yPos);

        // Contraseña temporal (en un recuadro destacado)
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('Contraseña Temporal:', 20, yPos);
        yPos += 5;

        doc.setFillColor(254, 243, 199); // Fondo amarillo claro
        doc.setDrawColor(251, 191, 36); // Borde amarillo
        doc.roundedRect(20, yPos - 3, 170, 10, 2, 2, 'FD');

        doc.setFontSize(11);
        doc.setTextColor(217, 119, 6);
        doc.setFont('courier', 'bold');
        doc.text(data.password, 25, yPos + 4);
        doc.setFont(undefined, 'normal');

        yPos += 15;

        doc.setFontSize(9);
        doc.setTextColor(239, 68, 68);
        doc.text('IMPORTANTE: El usuario deberá cambiar esta contraseña en el primer inicio de sesión.', 20, yPos);
        yPos += 5;
        doc.text('Esta contraseña es de uso temporal y confidencial.', 20, yPos);

        yPos += 10;

        // Permisos y accesos
        if (data.permisos && data.permisos.length > 0) {
            doc.setFontSize(12);
            doc.setTextColor(30, 41, 59);
            doc.setFont(undefined, 'bold');
            doc.text('PERMISOS Y ACCESOS', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            data.permisos.forEach(permiso => {
                doc.text(`• ${permiso}`, 25, yPos);
                yPos += 5;
            });
            yPos += 3;
        }

        // Observaciones
        if (data.observaciones) {
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('OBSERVACIONES', 20, yPos);
            doc.setFont(undefined, 'normal');
            yPos += 8;

            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            const lines = doc.splitTextToSize(data.observaciones, 170);
            doc.text(lines, 20, yPos);
        }

        this.createFooter(doc);

        return doc;
    }

    // Guardar PDF
    async savePDF(doc, defaultName) {
        try {
            // En Electron, usamos el diálogo de guardado nativo
            const result = await window.electronAPI.savePdfDialog(defaultName);

            if (!result.canceled && result.filePath) {
                // Guardar el PDF en la ruta seleccionada
                doc.save(result.filePath);
                return { success: true, path: result.filePath };
            } else {
                return { success: false, canceled: true };
            }
        } catch (error) {
            console.error('Error al guardar PDF:', error);
            // Fallback: descarga directa
            doc.save(defaultName);
            return { success: true, fallback: true };
        }
    }
}

// Instancia global del generador
const pdfGenerator = new PDFGenerator();
