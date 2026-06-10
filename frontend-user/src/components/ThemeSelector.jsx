import React, { useState } from 'react'
import { THEMES } from '../hooks/useTheme'

export default function ThemeSelector({ themeId, onSelect }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
              className="px-3 py-1.5 bg-gray-700/80 hover:bg-gray-600 rounded-lg
                       text-xs transition-colors flex items-center gap-1"
              aria-label="切换主题">
        🎨 主题
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-2 right-0 z-50 w-40 py-1 rounded-xl
                        bg-gray-800/95 backdrop-blur border border-gray-600/30 shadow-xl">
            {Object.values(THEMES).map(t => (
              <button key={t.id}
                      onClick={() => { onSelect(t.id); setOpen(false) }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-700/50
                        transition-colors flex items-center gap-2
                        ${themeId === t.id ? 'text-yellow-400' : 'text-gray-300'}`}>
                <span className="w-3 h-3 rounded-full" style={{ background: t.accent }} />
                {t.name}
                {themeId === t.id && <span className="ml-auto text-xs">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
