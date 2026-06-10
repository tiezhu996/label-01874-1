import React, { useEffect, useState, useCallback, createContext, useContext } from 'react'

const ToastContext = createContext(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

const ICONS = {
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
}

function ToastItem({ toast, onRemove }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true)
      setTimeout(() => onRemove(toast.id), 300)
    }, toast.duration || 3000)
    return () => clearTimeout(timer)
  }, [toast, onRemove])

  const bgMap = {
    success: 'from-green-600/90 to-green-700/90 border-green-400/40',
    error: 'from-red-600/90 to-red-700/90 border-red-400/40',
    warning: 'from-yellow-600/90 to-yellow-700/90 border-yellow-400/40',
    info: 'from-blue-600/90 to-blue-700/90 border-blue-400/40',
  }

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md
        shadow-lg bg-gradient-to-r ${bgMap[toast.type] || bgMap.info}
        transition-all duration-300 ${exiting ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'}`}
      role="alert"
    >
      <span className="text-lg">{ICONS[toast.type] || ICONS.info}</span>
      <span className="text-sm text-white">{toast.message}</span>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type, duration }])
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
