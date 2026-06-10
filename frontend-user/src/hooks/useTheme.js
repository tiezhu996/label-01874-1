import { useState, useCallback, useEffect } from 'react'

const THEME_KEY = 'lottery_theme'

export const THEMES = {
  dark: {
    id: 'dark',
    name: '🌙 深邃夜空',
    bg: '#0a0a1a',
    panelBg: 'rgba(17,24,39,0.9)',
    accent: '#FFD700',
    particle: '#4488ff',
    textPrimary: '#ffffff',
    textSecondary: '#9ca3af',
  },
  red: {
    id: 'red',
    name: '🏮 喜庆红',
    bg: '#1a0505',
    panelBg: 'rgba(40,10,10,0.9)',
    accent: '#FF4444',
    particle: '#ff6666',
    textPrimary: '#ffffff',
    textSecondary: '#d4a0a0',
  },
  blue: {
    id: 'blue',
    name: '🌊 科技蓝',
    bg: '#050a1a',
    panelBg: 'rgba(10,15,40,0.9)',
    accent: '#00BFFF',
    particle: '#0088ff',
    textPrimary: '#ffffff',
    textSecondary: '#8ab4d0',
  },
  green: {
    id: 'green',
    name: '🌿 自然绿',
    bg: '#051a0a',
    panelBg: 'rgba(10,40,15,0.9)',
    accent: '#00FF88',
    particle: '#22cc66',
    textPrimary: '#ffffff',
    textSecondary: '#8ad0a0',
  },
}

export function useTheme() {
  const [themeId, setThemeId] = useState(() => {
    return localStorage.getItem(THEME_KEY) || 'dark'
  })

  const theme = THEMES[themeId] || THEMES.dark

  const setTheme = useCallback((id) => {
    setThemeId(id)
    localStorage.setItem(THEME_KEY, id)
  }, [])

  useEffect(() => {
    document.body.style.background = theme.bg
  }, [theme.bg])

  return { theme, themeId, setTheme, themes: THEMES }
}
