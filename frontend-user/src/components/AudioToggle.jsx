import React from 'react'

export default function AudioToggle({ enabled, onToggle }) {
  return (
    <button onClick={onToggle}
            className="px-3 py-1.5 bg-gray-700/80 hover:bg-gray-600 rounded-lg
                     text-xs transition-colors"
            aria-label={enabled ? '关闭音效' : '开启音效'}>
      {enabled ? '🔊 音效' : '🔇 静音'}
    </button>
  )
}
