// Zarvora Lockin for Windows and Mac.
// The app's screens are bundled (works offline) and served from lockin://app/. Account requests to
// lockin://app/api/... are forwarded to the Lockin server with this app's own session token, which is
// kept encrypted by the operating system. Sign-in happens in the person's normal browser with a code.
const { app, BrowserWindow, protocol, net, shell, ipcMain, safeStorage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const API = process.env.LOCKIN_API || 'https://zarvora-lockin.zarvora79.workers.dev';
const SCHEME = 'lockin';
const ORIGIN = `${SCHEME}://app`;
const APP_DIR = path.join(__dirname, 'app');

// Server requests go through Node's own HTTPS client first: some networks (seen in Pakistan) reset
// Chromium-style connections to Cloudflare at random while ordinary HTTPS clients get through.
// Chromium's network stack stays as the fallback.
async function serverFetch(url, init) {
  try {
    return await fetch(url, { ...init, redirect: init.redirect || 'follow' });
  } catch {
    return net.fetch(url, { ...init, bypassCustomProtocolHandlers: true });
  }
}

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

// ---- session token (encrypted at rest when the OS offers it) ----------------------------------
const tokenFile = () => path.join(app.getPath('userData'), 'session.bin');
function readToken() {
  try {
    const raw = fs.readFileSync(tokenFile());
    const text = safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString('utf8');
    return /^[a-f0-9]{64}$/.test(text) ? text : '';
  } catch {
    return '';
  }
}
function writeToken(token) {
  const data = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(token) : Buffer.from(token, 'utf8');
  fs.writeFileSync(tokenFile(), data, { mode: 0o600 });
}
function clearToken() {
  fs.rmSync(tokenFile(), { force: true });
}

// ---- lockin://app/ : bundled screens + account requests -------------------------------------
async function serve(request) {
  const url = new URL(request.url);
  if (url.host !== 'app') return new Response('Not found', { status: 404 });
  if (url.pathname.startsWith('/api/')) return forward(request, url);
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(APP_DIR, rel));
  if (!file.startsWith(APP_DIR + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return new Response('Not found', { status: 404 });
  }
  return net.fetch(pathToFileURL(file).toString());
}

async function forward(request, url) {
  const headers = new Headers({ origin: API, accept: 'application/json' });
  const type = request.headers.get('content-type');
  if (type) headers.set('content-type', type);
  const token = readToken();
  if (token) headers.set('authorization', `Bearer ${token}`);
  const body = request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer();
  let response;
  const send = () =>
    serverFetch(API + url.pathname + url.search, {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
    });
  try {
    try {
      response = await send();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 700)); // one retry for a flaky connection
      response = await send();
    }
  } catch {
    return new Response(JSON.stringify({ error: 'You are offline.' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    });
  }
  const signedOut =
    (url.pathname === '/api/logout' && request.method === 'POST') ||
    (url.pathname === '/api/account' && request.method === 'DELETE' && response.ok);
  if (signedOut) clearToken();
  const out = new Headers();
  for (const name of ['content-type', 'cache-control', 'location']) {
    const value = response.headers.get(name);
    if (value) out.set(name, value);
  }
  return new Response(response.body, { status: response.status, headers: out });
}

// ---- sign-in with a code approved in the browser --------------------------------------------
let activeLink = '';
const post = (pathname, data) =>
  serverFetch(API + pathname, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: API },
    body: JSON.stringify(data),
  });

async function waitForApproval(link, sender) {
  activeLink = link.secret;
  const until = Date.parse(link.expiresAt) || Date.now() + 600_000;
  while (Date.now() < until && activeLink === link.secret) {
    await new Promise((resolve) => setTimeout(resolve, Math.max(1, link.interval || 2) * 1000));
    let response;
    try {
      response = await post('/api/link/claim', { secret: link.secret });
    } catch {
      continue; // offline for a moment
    }
    if (response.status === 200) {
      const data = await response.json();
      if (typeof data.token === 'string') writeToken(data.token);
      if (!sender.isDestroyed()) sender.send('lockin:signed-in');
      return;
    }
    if (response.status !== 202) return;
  }
}

ipcMain.handle('lockin:sign-in', async (event) => {
  const response = await post('/api/link/start', {});
  if (!response.ok) throw new Error('Sign-in could not start.');
  const link = await response.json();
  if (!/^https:\/\//.test(link.approveUrl) && !API.startsWith('http://127.0.0.1')) throw new Error('Bad link.');
  if (process.env.LOCKIN_TEST_NO_BROWSER !== '1') await shell.openExternal(link.approveUrl);
  waitForApproval(link, event.sender);
  return { code: link.code };
});

ipcMain.on('lockin:open-external', (_event, url) => {
  if (/^https:\/\//.test(url)) shell.openExternal(url);
});

// ---- window ----------------------------------------------------------------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 380,
    minHeight: 600,
    title: 'Zarvora Lockin',
    backgroundColor: '#10110d',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'app', 'icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: true,
    },
  });
  // Anything outside the app (help links, payment pages) opens in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith(ORIGIN + '/')) return;
    event.preventDefault();
    if (/^https:\/\//.test(url)) shell.openExternal(url);
  });
  win.loadURL(`${ORIGIN}/index.html`);
  return win;
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.whenReady().then(() => {
    protocol.handle(SCHEME, serve);
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
