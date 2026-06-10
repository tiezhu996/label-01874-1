import React, { useState, useEffect } from 'react'

const GUIDE_KEY = 'lottery_gesture_guide_shown'

const steps = [
  {
    icon: '✋',
    gesture: '张开五指',
    action: '直接开始抽奖',
    animation: 'animate-bounce',
  },
  {
    icon: '✊',
    gesture: '握紧拳头',
    action: '控制球体收缩/膨胀',
    animation: 'animate-pulse',
  },
  {
    icon: '👊',
    gesture: '移动拳头',
    action: '加速球体旋转',
    animation: 'animate-pulse',
  },
  {
    icon: '👋',
    gesture: '手掌挥手',
    action: '重置/重新开始',
    animation: 'animate-wiggle',
  },
]

export default function GestureGuide() {
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const shown = localStorage.getItem(GUIDE_KEY)
    if (!shown) {
      setVisible(true)
    }
  }, [])

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      handleClose()
    }
  }

  const handleClose = () => {
    localStorage.setItem(GUIDE_KEY, 'true')
    setVisible(false)
  }

  if (!visible) return null

  const current = steps[step]

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm"
         role="dialog" aria-modal="true" aria-label="手势引导">
      <div className="relative max-w-md w-full mx-4 p-8 rounded-2xl bg-gradient-to-b
                      from-gray-800/95 to-gray-900/95 border border-blue-400/30 shadow-2xl">
        <div className="text-center">
          <p className="text-xs text-blue-400 mb-2">手势引导 ({step + 1}/{steps.length})</p>
          <div className={`text-8xl my-6 ${current.animation}`}>
            {current.icon}
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{current.gesture}</h3>
          <p className="text-gray-400 mb-8">{current.action}</p>

          <div className="flex gap-2 mb-4 justify-center">
            {steps.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-colors
                ${i === step ? 'bg-blue-400' : 'bg-gray-600'}`} />
            ))}
          </div>

          <div className="flex gap-3 justify-center">
            <button onClick={handleClose}
                    className="px-4 py-2 bg-gray-700/80 hover:bg-gray-600 rounded-lg text-sm transition-colors">
              跳过
            </button>
            <button onClick={handleNext}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600
                      hover:from-blue-400 hover:to-blue-500 rounded-lg text-sm font-bold transition-all">
              {step < steps.length - 1 ? '下一步' : '开始使用'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
