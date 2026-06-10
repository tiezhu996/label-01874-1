import React, { useState, useCallback, createContext, useContext } from 'react'

const ModalContext = createContext(null)

export function useModal() {
  const ctx = useContext(ModalContext)
  if (!ctx) throw new Error('useModal must be used within ModalProvider')
  return ctx
}

function ConfirmDialog({ title, message, onConfirm, onCancel, confirmText, cancelText, type }) {
  const colorMap = {
    danger: 'from-red-500 to-red-600 hover:from-red-400 hover:to-red-500',
    warning: 'from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500',
    info: 'from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500',
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm"
         onClick={onCancel} role="dialog" aria-modal="true" aria-label={title}>
      <div className="relative max-w-sm w-full mx-4 p-6 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-gray-600/30 shadow-2xl"
           onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        <p className="text-sm text-gray-300 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel}
                  className="px-4 py-2 bg-gray-700/80 hover:bg-gray-600 rounded-lg text-sm transition-colors">
            {cancelText || '取消'}
          </button>
          <button onClick={onConfirm}
                  className={`px-4 py-2 bg-gradient-to-r ${colorMap[type] || colorMap.info}
                    rounded-lg text-sm font-bold transition-all`}>
            {confirmText || '确认'}
          </button>
        </div>
      </div>
    </div>
  )
}

function InputDialog({ title, placeholder, onConfirm, onCancel, multiline }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const handleConfirm = () => {
    if (!value.trim()) {
      setError('内容不能为空')
      return
    }
    setError('')
    onConfirm(value)
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm"
         onClick={onCancel} role="dialog" aria-modal="true" aria-label={title}>
      <div className="relative max-w-md w-full mx-4 p-6 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-gray-600/30 shadow-2xl"
           onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-white mb-4">{title}</h3>
        {multiline ? (
          <textarea
            value={value}
            onChange={e => { setValue(e.target.value); setError('') }}
            placeholder={placeholder}
            rows={5}
            className="w-full bg-gray-700/80 rounded-lg px-3 py-2 text-sm text-white
                       placeholder-gray-400 border border-gray-600/50 focus:border-blue-400/50
                       focus:outline-none resize-none"
            autoFocus
          />
        ) : (
          <input
            value={value}
            onChange={e => { setValue(e.target.value); setError('') }}
            placeholder={placeholder}
            className="w-full bg-gray-700/80 rounded-lg px-3 py-2 text-sm text-white
                       placeholder-gray-400 border border-gray-600/50 focus:border-blue-400/50
                       focus:outline-none"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && handleConfirm()}
          />
        )}
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        <div className="flex gap-3 justify-end mt-4">
          <button onClick={onCancel}
                  className="px-4 py-2 bg-gray-700/80 hover:bg-gray-600 rounded-lg text-sm transition-colors">
            取消
          </button>
          <button onClick={handleConfirm}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600
                    hover:from-blue-400 hover:to-blue-500 rounded-lg text-sm font-bold transition-all">
            确认
          </button>
        </div>
      </div>
    </div>
  )
}

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null)

  const showConfirm = useCallback(({ title, message, type, confirmText, cancelText }) => {
    return new Promise((resolve) => {
      setModal(
        <ConfirmDialog
          title={title}
          message={message}
          type={type || 'info'}
          confirmText={confirmText}
          cancelText={cancelText}
          onConfirm={() => { setModal(null); resolve(true) }}
          onCancel={() => { setModal(null); resolve(false) }}
        />
      )
    })
  }, [])

  const showInput = useCallback(({ title, placeholder, multiline }) => {
    return new Promise((resolve) => {
      setModal(
        <InputDialog
          title={title}
          placeholder={placeholder}
          multiline={multiline}
          onConfirm={(val) => { setModal(null); resolve(val) }}
          onCancel={() => { setModal(null); resolve(null) }}
        />
      )
    })
  }, [])

  const showTip = useCallback(({ title, message }) => {
    return new Promise((resolve) => {
      setModal(
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm"
             onClick={() => { setModal(null); resolve() }} role="dialog" aria-modal="true" aria-label={title}>
          <div className="relative max-w-sm w-full mx-4 p-6 rounded-2xl bg-gradient-to-b
                          from-gray-800/95 to-gray-900/95 border border-gray-600/30 shadow-2xl"
               onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
            <p className="text-sm text-gray-300 mb-6 whitespace-pre-wrap">{message}</p>
            <div className="flex justify-end">
              <button onClick={() => { setModal(null); resolve() }}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600
                        hover:from-blue-400 hover:to-blue-500 rounded-lg text-sm font-bold transition-all">
                知道了
              </button>
            </div>
          </div>
        </div>
      )
    })
  }, [])

  return (
    <ModalContext.Provider value={{ showConfirm, showInput, showTip }}>
      {children}
      {modal}
    </ModalContext.Provider>
  )
}
