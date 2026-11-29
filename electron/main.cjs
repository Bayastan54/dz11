const { app, BrowserWindow, session } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const pagePath = path.join(__dirname, '../dist/index.html')
const pageURL = pathToFileURL(pagePath).href

function isAppMediaPermission(contents, permission, details) {
  return permission === 'media' &&
    details.isMainFrame &&
    details.requestingUrl === pageURL &&
    contents?.getURL() === pageURL
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1080,
    height: 780,
    title: app.getName(),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      partition: 'persist:dialog-bayastan',
    },
  })

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  window.webContents.on('page-title-updated', event => event.preventDefault())
  window.loadFile(pagePath)
}

app.whenReady().then(() => {
  const appSession = session.fromPartition('persist:dialog-bayastan')
  appSession.setPermissionCheckHandler((contents, permission, _origin, details) =>
    isAppMediaPermission(contents, permission, details))
  appSession.setPermissionRequestHandler((contents, permission, callback, details) =>
    callback(isAppMediaPermission(contents, permission, details)))

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
