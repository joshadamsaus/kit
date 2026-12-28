import { DeviceSettings, Eff, Pref } from '@repo/types'
import { BrowserWindow, ipcMain, nativeTheme } from 'electron'
import type ElectronStore from 'electron-store'

export type ThemePayload = { pref: Pref; eff: Eff }

export function themeService({ deviceStore }: { deviceStore: ElectronStore<DeviceSettings> }) {
  function effective(): Eff {
    return nativeTheme.shouldUseDarkColors ? 'dark' : 'light'
  }

  function payload(): ThemePayload {
    return { pref: deviceStore.get('theme') ?? 'system', eff: effective() }
  }

  function broadcast() {
    BrowserWindow.getAllWindows().forEach((w) => {
      w.webContents.send('theme:changed', payload())
    })
  }

  function setupThemeService() {
    nativeTheme.themeSource = deviceStore.get('theme') ?? 'system'

    ipcMain.handle('theme:get', () => payload())

    ipcMain.on('theme:set', (_, pref: Pref) => {
      nativeTheme.themeSource = pref
      deviceStore.set('theme', pref)
      broadcast()
    })

    nativeTheme.on('updated', broadcast)
  }

  return {
    setupThemeService
  }
}
