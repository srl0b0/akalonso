const { contextBridge, ipcRenderer } = require('electron');

// Exponer APIs seguras al renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Configuración
  loadConfig: () => ipcRenderer.invoke('load-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),

  // Documentos
  saveDocument: (data) => ipcRenderer.invoke('save-document', data),
  loadDocuments: (type) => ipcRenderer.invoke('load-documents', type),

  // Diálogos
  savePdfDialog: (defaultName) => ipcRenderer.invoke('save-pdf-dialog', defaultName)
});

console.log('Preload script cargado correctamente');
