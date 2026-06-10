import React, { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function WinnerModal({ winners, prize, onClose }) {
  useEffect(() => {
    if (winners.length === 0) return

    // 烟花效果
    const duration = 3000
    const end = Date.now() + duration
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FF69B4']

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [winners])

  if (winners.length === 0) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
         onClick={onClose} role="dialog" aria-modal="true" aria-label="中奖结果">
      <div className="relative max-w-lg w-full mx-4 p-8 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-yellow-400/30
                      shadow-2xl winner-entrance"
           onClick={e => e.stopPropagation()}>
        {/* 装饰 */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">🎉</div>

        <div className="text-center mt-4">
          <h2 className="text-sm text-gray-400 mb-1">恭喜获得</h2>
          <h1 className="text-3xl font-bold mb-6"
              style={{ color: prize?.color || '#FFD700' }}>
            {prize?.name || '大奖'}
          </h1>

          <div className="space-y-3 mb-8">
            {winners.map((w, i) => (
              <div key={i}
                   className="text-2xl font-bold text-white py-3 px-6 rounded-xl
                            bg-gradient-to-r from-yellow-500/20 to-red-500/20
                            border border-yellow-400/20 winner-entrance"
                   style={{ animationDelay: `${i * 0.2}s` }}>
                🏆 {w.name}
              </div>
            ))}
          </div>

          <button onClick={onClose}
                  className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-red-500
                           hover:from-yellow-400 hover:to-red-400 rounded-xl
                           font-bold transition-all">
            确认
          </button>
        </div>
      </div>
    </div>
  )
}
