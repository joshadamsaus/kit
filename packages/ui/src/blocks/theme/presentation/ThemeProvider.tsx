/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

type Pref = 'light' | 'dark' | 'system'
type Eff = 'light' | 'dark'
type ThemeCtx = { pref: Pref; eff?: Eff; setPref: (p: Pref) => void }

const ThemeContext = createContext<ThemeCtx | null>(null)

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeState, setThemeState] = useState<{ pref: Pref; eff?: Eff }>({
    pref: 'system',
    eff: undefined
  })

  useEffect(() => {
    const applyEff = (eff: Eff) => {
      document.documentElement.classList.toggle('dark', eff === 'dark')
    }

    window.api.theme.get().then(({ pref, eff }: { pref: Pref; eff: Eff }) => {
      setThemeState({ pref, eff })
      applyEff(eff)
    })

    const handler = ({ pref, eff }: { pref: Pref; eff: Eff }) => {
      setThemeState({ pref, eff })
      applyEff(eff)
    }

    window.api.theme.on(handler)
    return () => window.api.theme.off(handler)
  }, [])

  const update = useCallback((p: Pref) => {
    window.api.theme.set(p)
  }, [])

  return (
    <ThemeContext.Provider value={{ pref: themeState.pref, eff: themeState.eff, setPref: update }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const theme = useContext(ThemeContext)

  if (!theme) {
    throw new Error('useTheme must be used within an ThemeProvider')
  }

  return theme
}
