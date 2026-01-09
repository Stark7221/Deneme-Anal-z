const { app, BrowserWindow } = require('electron');
const path = require('path');
const url = require('url');
const isDev = require('electron-is-dev');

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // Basitlik için (Güvenlik uyarısı: Production'da contextIsolation: true önerilir ama mevcut kodunu bozmamak için false yapıyoruz)
            webSecurity: false // CORS sorunlarını önler
        },
        icon: path.join(__dirname, 'public/favicon.ico'), // Varsa ikonunu kullanır
        autoHideMenuBar: true // Üst menüyü gizler (Dosya, Düzenle vs.)
    });

    // Geliştirme ortamındaysak localhost'u, değilse build edilmiş index.html'i yükle
    const startUrl = app.isPackaged
        ? url.format({
            pathname: path.join(app.getAppPath(), 'dist', 'index.html'),
            protocol: 'file:',
            slashes: true
        })
        : 'http://localhost:5173';

    win.loadURL(startUrl);

    // DevTools'u her zaman aç (debug için)
    win.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
