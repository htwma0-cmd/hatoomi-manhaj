const { app, BrowserWindow, Menu, shell, session, nativeTheme, dialog, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_URL = 'https://hatoomi.htwma0.workers.dev';
const APP_ORIGIN = new URL(APP_URL).origin;
const isDev = !app.isPackaged;
const PARTITION = 'persist:hatoomi';

let mainWindow = null;
let showingOffline = false;
let storageWarned = false;

app.setName('Hatoomi');
if (process.platform === 'win32') app.setAppUserModelId('com.htwma0.hatoomi.desktop');

function statePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}
function loadState() {
  try {
    const j = JSON.parse(fs.readFileSync(statePath(), 'utf8'));
    if (j && typeof j === 'object') return j;
  } catch (e) {}
  return null;
}
function saveState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const b = mainWindow.getNormalBounds();
    fs.writeFileSync(statePath(), JSON.stringify({
      x: b.x, y: b.y, width: b.width, height: b.height,
      maximized: mainWindow.isMaximized(),
    }));
  } catch (e) {}
}
function visibleOnSomeDisplay(st) {
  if (!st || !Number.isFinite(st.x) || !Number.isFinite(st.y)) return false;
  if (!(st.width >= 640 && st.height >= 480)) return false;
  try {
    return screen.getAllDisplays().some((d) => {
      const a = d.workArea;
      return st.x < a.x + a.width - 80 && st.x + st.width > a.x + 80 &&
             st.y >= a.y - 40 && st.y < a.y + a.height - 80;
    });
  } catch (e) { return false; }
}
function isInternal(url) {
  try { return new URL(url).origin === APP_ORIGIN; } catch (e) { return false; }
}

function reloadPage() {
  if (!mainWindow) return;
  if (showingOffline) { retryLoad(); return; }
  mainWindow.webContents.reload();
}
function retryLoad() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  showingOffline = false;
  mainWindow.loadURL(APP_URL).catch(() => {
    showingOffline = false;
    showOfflinePage();
  });
}
function showOfflinePage() {
  if (!mainWindow || mainWindow.isDestroyed() || showingOffline) return;
  showingOffline = true;
  mainWindow.loadFile(path.join(__dirname, 'offline.html')).catch(() => {});
}

function createWindow() {
  const st = loadState();
  const bounds = visibleOnSomeDisplay(st)
    ? { x: st.x, y: st.y, width: st.width, height: st.height }
    : { width: 1280, height: 860 };

  mainWindow = new BrowserWindow(Object.assign({}, bounds, {
    minWidth: 640,
    minHeight: 480,
    title: 'حتومي',
    backgroundColor: '#0D1424',
    show: false,
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      partition: PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      webSecurity: true,
    },
  }));
  if (st && st.maximized) { try { mainWindow.maximize(); } catch (e) {} }
  mainWindow.once('ready-to-show', () => { try { mainWindow.show(); } catch (e) {} });

  let saveT = 0;
  const queueSave = () => { clearTimeout(saveT); saveT = setTimeout(saveState, 400); };
  mainWindow.on('resize', queueSave);
  mainWindow.on('move', queueSave);
  mainWindow.on('maximize', queueSave);
  mainWindow.on('unmaximize', queueSave);
  mainWindow.on('close', saveState);

  const wc = mainWindow.webContents;
  wc.setWindowOpenHandler(({ url }) => {
    if (isInternal(url)) { if (!showingOffline) mainWindow.loadURL(url).catch(() => {}); return { action: 'deny' }; }
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e, url) => {
    if (url.startsWith('file://')) return;
    if (isInternal(url)) return;
    e.preventDefault();
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
  });
  wc.on('did-fail-load', (e, code, desc, validatedURL, isMainFrame) => {
    if (!isMainFrame) return;
    if (code === -3) return;
    showOfflinePage();
  });
  wc.on('did-finish-load', () => {
    if (!showingOffline) { try { mainWindow.setTitle('حتومي'); } catch (e) {} }
  });
  wc.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const k = String(input.key || '').toLowerCase();
    if (k === 'f5') { event.preventDefault(); reloadPage(); return; }
    if ((input.control || input.meta) && k === 'r') { event.preventDefault(); reloadPage(); return; }
    if (!isDev && (k === 'f12' || ((input.control || input.meta) && input.shift && k === 'i'))) event.preventDefault();
  });
  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadURL(APP_URL).catch(() => { showingOffline = false; showOfflinePage(); });
}

function buildMenu() {
  const template = [
    {
      label: 'التنقل',
      submenu: [
        { label: 'رجوع', accelerator: 'Alt+Left', click: () => { if (mainWindow && mainWindow.webContents.canGoBack()) mainWindow.webContents.goBack(); } },
        { label: 'إعادة تحميل', accelerator: 'F5', click: reloadPage },
        { type: 'separator' },
        { label: 'الرئيسية', accelerator: 'Alt+Home', click: () => { showingOffline = false; if (mainWindow) mainWindow.loadURL(APP_URL).catch(() => {}); } },
        { type: 'separator' },
        { label: 'خروج', role: 'quit' },
      ],
    },
    {
      label: 'العرض',
      submenu: [
        { label: 'تكبير', role: 'zoomIn', accelerator: 'CommandOrControl+=' },
        { label: 'تصغير', role: 'zoomOut', accelerator: 'CommandOrControl+-' },
        { label: 'الحجم الطبيعي', role: 'resetZoom', accelerator: 'CommandOrControl+0' },
        { type: 'separator' },
        { label: 'ملء الشاشة', role: 'togglefullscreen', accelerator: 'F11' },
        {
          label: 'وضع داكن (محاكاة)',
          type: 'checkbox',
          checked: nativeTheme.themeSource === 'dark',
          click: (item) => { nativeTheme.themeSource = item.checked ? 'dark' : 'light'; },
        },
      ],
    },
    {
      label: 'النافذة',
      submenu: [
        { label: 'تصغير', role: 'minimize' },
        { label: 'تكبير/استعادة', click: () => { if (mainWindow) { if (mainWindow.isMaximized()) mainWindow.unmaximize(); else mainWindow.maximize(); } } },
        { label: 'إغلاق', role: 'close' },
      ],
    },
  ];
  if (isDev) {
    template.splice(2, 0, {
      label: 'أدوات',
      submenu: [
        { label: 'أدوات المطوّر', accelerator: 'CommandOrControl+Shift+I', click: () => { if (mainWindow) mainWindow.webContents.toggleDevTools(); } },
        { label: 'أدوات المطوّر (نافذة منفصلة)', click: () => { if (mainWindow) mainWindow.webContents.openDevTools({ mode: 'detach' }); } },
      ],
    });
  }
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function setupSession() {
  const ses = session.fromPartition(PARTITION);
  ses.setPermissionRequestHandler((wc, permission, callback) => {
    let ok = false;
    try { ok = isInternal(wc.getURL()); } catch (e) {}
    if (ok && (permission === 'media' || permission === 'notifications' || permission === 'clipboard-read' || permission === 'clipboard-sanitized-write')) return callback(true);
    callback(false);
  });
  ses.setPermissionCheckHandler((wc, permission, requestingOrigin) => {
    if (!isInternal(requestingOrigin || '')) return false;
    return permission === 'media' || permission === 'notifications' || permission === 'clipboard-read' || permission === 'clipboard-sanitized-write';
  });
  ses.webRequest.onBeforeRequest((details, cb) => {
    const u = details.url || '';
    if (/^http:\/\//i.test(u) || /^ws:\/\//i.test(u)) return cb({ cancel: true });
    cb({});
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
  });

  app.whenReady().then(() => {
    setupSession();
    buildMenu();
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });

  app.on('window-all-closed', () => {
    try { session.fromPartition(PARTITION).flushStorageData(); } catch (e) {}
    if (process.platform !== 'darwin') app.quit();
  });
  app.on('before-quit', () => {
    try { session.fromPartition(PARTITION).flushStorageData(); } catch (e) {}
  });
}

ipcMain.on('hatoomi:retry', () => retryLoad());
ipcMain.on('hatoomi:notify', (e, payload) => {
  if (!payload || payload.type !== 'storage-near-full' || storageWarned) return;
  storageWarned = true;
  try {
    const used = Math.round((+payload.used || 0) / 1048576);
    const quota = Math.round((+payload.quota || 0) / 1048576);
    dialog.showMessageBox(mainWindow, {
      type: 'warning',
      title: 'حتومي',
      message: 'مساحة التخزين قاربت الامتلاء',
      detail: 'المستخدم ' + used + ' م.ب من ' + quota + ' م.ب. احذف أجزاء مش محتاجة من الإعدادات ← التخزين والأوفلاين، أو فضّي مساحة على الجهاز.',
      buttons: ['حسنًا'],
    }).catch(() => {});
  } catch (err) {}
});
