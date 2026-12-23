// Mini Todo — Electron ana süreç
// Pencere, sistem tepsisi, hatırlatıcı zamanlayıcı ve bildirimler burada yönetilir.
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, nativeImage, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { execFile } = require('node:child_process');

const APP_NAME = 'Mini Todo';
const DATA_FILE = path.join(app.getPath('userData'), 'todos.json');
const ICON_PATH = path.join(__dirname, 'assets', 'icon.png');

let win = null;
let tray = null;
let todos = [];
let timer = null;
let quitting = false;

// ---------- veri ----------
function loadTodos() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
  } catch (e) {
    console.error('Kaydedilemedi:', e);
  }
}

// ---------- tarih yardımcıları ----------
function pad(n) { return String(n).padStart(2, '0'); }
function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function nowHM(d = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ---------- bildirim ----------
function notify(title, body, onClick) {
  if (!Notification.isSupported()) {
    // Yedek: masaüstü bildirim aracı
    execFile('notify-send', ['-a', APP_NAME, title, body], () => {});
    return;
  }
  const n = new Notification({
    title,
    body,
    icon: ICON_PATH,
    silent: false,
    urgency: 'normal'
  });
  n.on('click', () => {
    showWindow();
    if (onClick) onClick();
  });
  n.show();
}

// ---------- hatırlatıcı kontrolü ----------
function checkReminders() {
  const now = new Date();
  const t = todayStr(now);
  const hm = nowHM(now);
  let changed = false;

  for (const it of todos) {
    if (it.done || !it.remindAt) continue;
    // remindAt: "YYYY-MM-DDTHH:MM" (yerel saat)
    const [d, time] = it.remindAt.split('T');
    if (!d || !time) continue;
    if (d < t || (d === t && time <= hm)) {
      if (it.notifiedFor === it.remindAt) continue;
      it.notifiedFor = it.remindAt;
      changed = true;
      const late = d < t || time < hm;
      notify(
        late ? '⏰ Geciken hatırlatıcı' : '⏰ Hatırlatıcı',
        it.title + (it.due ? `  ·  Son tarih: ${it.due}` : ''),
        () => focusItem(it.id)
      );
    }
  }
  if (changed) {
    saveTodos();
    if (win && !win.isDestroyed()) win.webContents.send('todos:changed', todos);
  }
  updateTray();
}

function focusItem(id) {
  if (win && !win.isDestroyed()) win.webContents.send('todos:focus', id);
}

// ---------- tepsi ----------
function updateTray() {
  if (!tray) return;
  const open = todos.filter(t => !t.done).length;
  const overdue = todos.filter(t => !t.done && t.due && t.due < todayStr()).length;
  tray.setToolTip(`${APP_NAME} — ${open} açık iş${overdue ? `, ${overdue} gecikmiş` : ''}`);
  const menu = Menu.buildFromTemplate([
    { label: `${open} açık iş${overdue ? ` · ${overdue} gecikmiş` : ''}`, enabled: false },
    { type: 'separator' },
    { label: 'Pencereyi göster', click: showWindow },
    { label: 'Yeni iş ekle…', click: () => { showWindow(); if (win) win.webContents.send('todos:new'); } },
    { type: 'separator' },
    { label: 'Çıkış', click: () => { quitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu);
}

function createTray() {
  try {
    const img = nativeImage.createFromPath(ICON_PATH);
    tray = new Tray(img.resize({ width: 22, height: 22 }));
    tray.on('click', () => (win && win.isVisible() ? win.hide() : showWindow()));
    updateTray();
  } catch (e) {
    console.error('Tepsi oluşturulamadı:', e);
  }
}

// ---------- pencere ----------
function showWindow() {
  if (!win || win.isDestroyed()) return createWindow();
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 760,
    height: 760,
    minWidth: 420,
    minHeight: 480,
    title: APP_NAME,
    icon: ICON_PATH,
    backgroundColor: '#f4f5f9',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  // Çarpıdan kapanınca uygulama tamamen çıkar
  win.on('close', () => { quitting = true; });

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.on('closed', () => { win = null; if (tray) { tray.destroy(); tray = null; } });
}

// ---------- IPC ----------
ipcMain.handle('todos:load', () => todos);
ipcMain.handle('todos:save', (_e, list) => {
  todos = Array.isArray(list) ? list : [];
  saveTodos();
  updateTray();
  return true;
});
ipcMain.handle('shell:openExternal', (_e, url) => {
  // Yalnızca http/https adreslerine izin ver
  try {
    const u = new URL(String(url));
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      shell.openExternal(u.toString());
      return true;
    }
  } catch { /* geçersiz adres */ }
  return false;
});
ipcMain.handle('notify:test', () => {
  notify('🔔 Test bildirimi', 'Mini Todo bildirimleri çalışıyor.');
  return true;
});
ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  dataFile: DATA_FILE,
  notifications: Notification.isSupported()
}));

// ---------- yaşam döngüsü ----------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', showWindow);

  app.whenReady().then(() => {
    app.setName(APP_NAME);
    todos = loadTodos();
    createWindow();
    createTray();
    checkReminders();
    timer = setInterval(checkReminders, 20 * 1000);
  });

  app.on('before-quit', () => { quitting = true; if (timer) { clearInterval(timer); timer = null; } });
  app.on('window-all-closed', () => { app.quit(); });
  app.on('activate', showWindow);
}
