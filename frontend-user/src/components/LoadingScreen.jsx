import React, { useState, useEffect } from 'react'

export default function LoadingScreen({ onReady }) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('正在加载核心资源...')
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const steps = [
      { pct: 30, msg: '正在加载 3D 渲染引擎...' },
      { pct: 60, msg: '正在初始化界面组件...' },
      { pct: 90, msg: '即将就绪...' },
      { pct: 100, msg: '加载完成' },
    ]

    async function load() {
      try {
        for (const step of steps) {
          if (cancelled) return
          await new Promise(r => setTimeout(r, 300))
          setProgress(step.pct)
          setStatus(step.msg)
        }
        if (!cancelled) {
          setTimeout(() => onReady(), 200)
        }
      } catch (err) {
        if (!cancelled) {
          setError('资源加载失败，请检查网络后刷新页面重试')
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [onReady])

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#0a0a1a]">
      <div className="text-6xl mb-6">🎉</div>
      <h1 className="text-2xl font-bold text-white mb-2">年会抽奖系统</h1>

      {error ? (
        <div className="text-center mt-4">
          <p className="text-red-400 text-sm mb-4">{error}</p>
          <button onClick={() => window.location.reload()}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition-colors">
            🔄 重新加载
          </button>
        </div>
      ) : (
        <div className="w-64 mt-4">
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-yellow-400 to-red-400 rounded-full
                          transition-all duration-500 ease-out"
                 style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">{status}</p>
        </div>
      )}
    </div>
  )
}
