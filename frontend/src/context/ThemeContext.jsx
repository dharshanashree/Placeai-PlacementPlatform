import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

export const THEMES = [
  { id: 'kumkum', label: 'Kumkum & Jasmine', swatch: '#ff7a3d' },
  { id: 'marina', label: 'Marina Teal', swatch: '#1fc4b0' },
  { id: 'sandalwood', label: 'Sandalwood', swatch: '#d99b5c' },
  { id: 'kanchipuram', label: 'Kanchipuram Silk', swatch: '#ff5c96' },
]

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('placeai_theme') || 'marina')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('placeai_theme', theme)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
