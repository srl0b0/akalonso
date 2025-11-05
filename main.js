const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// Ruta para el archivo de configuración
const configPath = path.join(app.getPath('userData'), 'config.json');

// Configuración por defecto
const defaultConfig = {
  passwordLength: 12,
  useUppercase: true,
  useLowercase: true,
  useNumbers: true,
  useSpecialChars: true,
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// Función para cargar la configuración
function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error al cargar configuración:', error);
  }
  return defaultConfig;
}

// Función para guardar la configuración
function saveConfig(config) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    return true;
  } catch (error) {
    console.error('Error al guardar configuración:', error);
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.png')
  });

  mainWindow.loadFile('src/index.html');

  // Abrir DevTools en desarrollo (comentar en producción)
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC Handlers

// Cargar configuración
ipcMain.handle('load-config', async () => {
  return loadConfig();
});

// Guardar configuración
ipcMain.handle('save-config', async (event, config) => {
  return saveConfig(config);
});

// Guardar documento (JSON para histórico)
ipcMain.handle('save-document', async (event, data) => {
  try {
    const documentsPath = path.join(app.getPath('userData'), 'documents');

    // Crear carpeta si no existe
    if (!fs.existsSync(documentsPath)) {
      fs.mkdirSync(documentsPath, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${data.type}_${timestamp}.json`;
    const filepath = path.join(documentsPath, filename);

    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));

    return { success: true, filepath };
  } catch (error) {
    console.error('Error al guardar documento:', error);
    return { success: false, error: error.message };
  }
});

// Cargar documentos guardados
ipcMain.handle('load-documents', async (event, type) => {
  try {
    const documentsPath = path.join(app.getPath('userData'), 'documents');

    if (!fs.existsSync(documentsPath)) {
      return [];
    }

    const files = fs.readdirSync(documentsPath);
    const documents = [];

    for (const file of files) {
      if (file.startsWith(type) && file.endsWith('.json')) {
        const filepath = path.join(documentsPath, file);
        const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        documents.push(data);
      }
    }

    return documents.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  } catch (error) {
    console.error('Error al cargar documentos:', error);
    return [];
  }
});

// Diálogo para guardar PDF
ipcMain.handle('save-pdf-dialog', async (event, defaultName) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Guardar PDF',
    defaultPath: defaultName,
    filters: [
      { name: 'PDF Files', extensions: ['pdf'] }
    ]
  });

  return result;
});

console.log('Aplicación iniciada correctamente');
console.log('Ruta de datos de usuario:', app.getPath('userData'));
