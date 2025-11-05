# Gestión de Ordenadores - Aplicación Electron

Aplicación de escritorio para gestionar entregas, devoluciones y cambios de ordenadores, así como altas de usuarios con generación automática de contraseñas configurables.

## Características

- **Entrega de Ordenadores**: Genera hojas de entrega con toda la información del equipo y empleado
- **Devolución de Ordenadores**: Registra devoluciones con estado del equipo y motivos
- **Cambio de Ordenadores**: Documenta el cambio de un equipo antiguo por uno nuevo
- **Alta de Usuarios**: Crea nuevos usuarios con generación automática de contraseñas seguras
- **Generación de Contraseñas**: Sistema configurable para generar contraseñas con diferentes niveles de complejidad
- **Exportación a PDF**: Todas las hojas se pueden exportar a PDF profesionales
- **Almacenamiento Local**: Los documentos se guardan automáticamente en formato JSON

## Requisitos

- Node.js 16 o superior
- npm o yarn

## Instalación

1. Clonar el repositorio:
```bash
git clone <url-del-repositorio>
cd akalonso
```

2. Instalar dependencias:
```bash
npm install
```

## Uso

### Desarrollo

Para ejecutar la aplicación en modo desarrollo:

```bash
npm start
```

### Compilación

Para crear un ejecutable para tu plataforma:

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux

# Todas las plataformas
npm run build
```

Los ejecutables se generarán en la carpeta `dist/`.

## Estructura del Proyecto

```
akalonso/
├── src/
│   ├── index.html          # Interfaz principal
│   ├── styles.css          # Estilos de la aplicación
│   ├── renderer.js         # Lógica de la interfaz
│   └── utils/
│       ├── password-generator.js  # Generador de contraseñas
│       └── pdf-generator.js       # Generador de PDFs
├── main.js                 # Proceso principal de Electron
├── preload.js              # Script de precarga
├── package.json            # Configuración del proyecto
└── README.md              # Este archivo
```

## Configuración de Contraseñas

La aplicación permite configurar la complejidad de las contraseñas generadas:

- **Longitud**: De 8 a 32 caracteres
- **Mayúsculas**: A-Z
- **Minúsculas**: a-z
- **Números**: 0-9
- **Caracteres Especiales**: Personalizables

La configuración se guarda automáticamente y se aplica a todas las contraseñas generadas.

## Almacenamiento de Datos

Los documentos generados se guardan en:

- **Windows**: `%APPDATA%/gestion-ordenadores-electron/documents/`
- **macOS**: `~/Library/Application Support/gestion-ordenadores-electron/documents/`
- **Linux**: `~/.config/gestion-ordenadores-electron/documents/`

La configuración se almacena en:

- `config.json` en el mismo directorio de datos de usuario

## Funcionalidades Detalladas

### Entrega de Ordenadores

Registra la entrega de un nuevo ordenador a un empleado con:
- Datos del empleado (nombre, DNI, departamento)
- Especificaciones del equipo (marca, modelo, serie, procesador, RAM, disco, SO)
- Accesorios incluidos
- Observaciones

### Devolución de Ordenadores

Documenta la devolución de equipos con:
- Datos del empleado
- Número de serie del equipo
- Motivo de devolución
- Estado del equipo (Excelente, Bueno, Regular, Defectuoso)
- Accesorios devueltos
- Observaciones y daños detectados

### Cambio de Ordenadores

Registra el cambio de un equipo antiguo por uno nuevo:
- Datos del empleado
- Información del equipo antiguo (serie, marca, modelo, estado)
- Información del equipo nuevo (completa)
- Motivo del cambio

### Alta de Usuarios

Crea nuevos usuarios del sistema con:
- Datos personales y de contacto
- Email corporativo
- Nombre de usuario
- Contraseña temporal generada automáticamente
- Permisos y accesos requeridos
- Fecha de alta

## Generación de PDFs

Todos los documentos se pueden exportar a PDF con un diseño profesional que incluye:
- Encabezado con información de la empresa
- Campos organizados y legibles
- Espacios para firmas del empleado y responsable IT
- Fecha y hora de generación

## Personalización

### Información de la Empresa

Puedes personalizar la información de la empresa que aparece en los PDFs editando el archivo `src/utils/pdf-generator.js`:

```javascript
this.companyName = 'Tu Empresa';
this.companyAddress = 'Dirección de tu Empresa';
this.companyPhone = 'Teléfono: +34 XXX XXX XXX';
this.companyEmail = 'Email: it@tuempresa.com';
```

### Estilos

Los estilos de la aplicación se pueden modificar en `src/styles.css`. La aplicación utiliza variables CSS para facilitar la personalización de colores.

## Tecnologías Utilizadas

- **Electron**: Framework para aplicaciones de escritorio
- **jsPDF**: Generación de documentos PDF
- **HTML/CSS/JavaScript**: Interfaz de usuario

## Licencia

MIT

## Autor

Tu Nombre

## Soporte

Para reportar problemas o sugerir mejoras, por favor abre un issue en el repositorio.
