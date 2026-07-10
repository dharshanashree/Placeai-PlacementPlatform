import React, { useState } from 'react'
import { Palette } from 'lucide-react'
import { useTheme, THEMES } from '../context/ThemeContext'

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-11 h-11 rounded-xl panel flex items-center justify-center panel-hover"
        title="Change theme"
      >
        <Palette size={18} className="text-brand-primary" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 panel p-2 z-50 shadow-xl">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTheme(t.id); setOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-bg-panel2 ${theme === t.id ? 'bg-bg-panel2' : ''}`}
            >
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.swatch }} />
              <span className="text-text-primary">{t.label}</span>
              {theme === t.id && <span className="ml-auto text-brand-primary text-xs">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
