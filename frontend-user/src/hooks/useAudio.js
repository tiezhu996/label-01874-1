import { useState, useRef, useCallback, useEffect } from 'react'

const AUDIO_KEY = 'lottery_audio_enabled'

// 使用 Web Audio API 生成简单音效，无需外部音频文件
function createAudioContext() {
  try {
    return new (window.AudioContext || window.webkitAudioContext)()
  } catch {
    return null
  }
}

function playTone(ctx, frequency, duration, type = 'sine', volume = 0.3) {
  if (!ctx) return
  try {
    if (ctx.state === 'suspended') ctx.resume()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, ctx.currentTime)
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch {
    // 静默处理
  }
}

export function useAudio() {
  const [enabled, setEnabled] = useState(() => {
    return localStorage.getItem(AUDIO_KEY) !== 'false'
  })
  const ctxRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(AUDIO_KEY, String(enabled))
  }, [enabled])

  const ensureCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = createAudioContext()
    return ctxRef.current
  }, [])

  const playCountdown = useCallback(() => {
    if (!enabled) return
    const ctx = ensureCtx()
    playTone(ctx, 800, 0.15, 'square', 0.2)
  }, [enabled, ensureCtx])

  const playWin = useCallback(() => {
    if (!enabled) return
    const ctx = ensureCtx()
    // 上升音阶庆祝音效
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(ctx, freq, 0.3, 'sine', 0.25), i * 120)
    })
  }, [enabled, ensureCtx])

  const playClick = useCallback(() => {
    if (!enabled) return
    const ctx = ensureCtx()
    playTone(ctx, 600, 0.05, 'sine', 0.15)
  }, [enabled, ensureCtx])

  const playStart = useCallback(() => {
    if (!enabled) return
    const ctx = ensureCtx()
    playTone(ctx, 440, 0.2, 'triangle', 0.2)
    setTimeout(() => playTone(ctx, 660, 0.2, 'triangle', 0.2), 150)
  }, [enabled, ensureCtx])

  const toggle = useCallback(() => {
    setEnabled(prev => !prev)
  }, [])

  return { enabled, toggle, playCountdown, playWin, playClick, playStart }
}
