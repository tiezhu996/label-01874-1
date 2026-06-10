import { useState, useEffect, useRef, useCallback } from 'react'

export function useHandGesture(onGesture) {
  const [isActive, setIsActive] = useState(false)
  const [gesture, setGesture] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const videoRef = useRef(null)
  const modelRef = useRef(null)
  const rafRef = useRef(null)
  const streamRef = useRef(null)
  const gestureCallbackRef = useRef(onGesture)
  const lastGestureRef = useRef(null)
  const gestureStableCountRef = useRef(0)
  // 拳头位置追踪
  const lastFistPosRef = useRef(null)
  const fistFrameCount = useRef(0)
  // 挥手轨迹追踪（基于手腕水平位移）
  const lastWristPosRef = useRef(null)
  const waveDirectionRef = useRef(null)
  const waveSwitchCountRef = useRef(0)
  const waveCooldownRef = useRef(0)

  gestureCallbackRef.current = onGesture

  const classifyGesture = useCallback((landmarks) => {
    if (!landmarks || landmarks.length === 0) return null

    const thumbTip = landmarks[4]
    const thumbIp = landmarks[3]
    const indexTip = landmarks[8]
    const indexPip = landmarks[6]
    const middleTip = landmarks[12]
    const middlePip = landmarks[10]
    const ringTip = landmarks[16]
    const ringPip = landmarks[14]
    const pinkyTip = landmarks[20]
    const pinkyPip = landmarks[18]

    const thumbExtended = Math.abs(thumbTip[0] - thumbIp[0]) > 12
    const indexExtended = indexTip[1] < indexPip[1] - 4
    const middleExtended = middleTip[1] < middlePip[1] - 4
    const ringExtended = ringTip[1] < ringPip[1] - 4
    const pinkyExtended = pinkyTip[1] < pinkyPip[1] - 4

    const extendedFingers = [
      thumbExtended, indexExtended, middleExtended, ringExtended, pinkyExtended,
    ].filter(Boolean).length

    if (extendedFingers === 5) return 'open_palm'
    if (extendedFingers >= 2) return 'palm'
    if (extendedFingers <= 1) return 'fist'
    return null
  }, [])

  const detect = useCallback(async () => {
    if (!modelRef.current || !videoRef.current) return
    if (videoRef.current.readyState < 2) {
      rafRef.current = requestAnimationFrame(detect)
      return
    }

    try {
      const predictions = await modelRef.current.estimateHands(videoRef.current)
      if (predictions.length > 0) {
        const lm = predictions[0].landmarks
        const wrist = lm[0]
        const currentWristPos = { x: wrist[0], y: wrist[1] }
        const horizontalMove = lastWristPosRef.current
          ? Math.abs(currentWristPos.x - lastWristPosRef.current.x)
          : 0
        const detected = classifyGesture(lm)

        if (waveCooldownRef.current > 0) waveCooldownRef.current--

        const isPalmLike = detected === 'palm' || detected === 'open_palm'
        if (isPalmLike) {
          if (lastWristPosRef.current) {
            const dx = currentWristPos.x - lastWristPosRef.current.x
            if (Math.abs(dx) > 4) {
              const currentDir = dx > 0 ? 'right' : 'left'
              if (waveDirectionRef.current && currentDir !== waveDirectionRef.current) {
                waveSwitchCountRef.current++
              }
              waveDirectionRef.current = currentDir
            }
          }
          lastWristPosRef.current = currentWristPos
        } else {
          lastWristPosRef.current = null
          waveDirectionRef.current = null
          waveSwitchCountRef.current = 0
        }

        if (detected) {
          if (detected === lastGestureRef.current) {
            gestureStableCountRef.current++
          } else {
            gestureStableCountRef.current = 0
            lastGestureRef.current = detected
            lastFistPosRef.current = null
            fistFrameCount.current = 0
          }

          // 手掌状态下左右摆手判定为挥手（palm 或 open_palm 均可触发）
          if (isPalmLike && waveCooldownRef.current === 0 && waveSwitchCountRef.current >= 1) {
            setGesture('wave')
            gestureCallbackRef.current?.('wave', { switches: waveSwitchCountRef.current })
            waveCooldownRef.current = 18
            waveSwitchCountRef.current = 0
            waveDirectionRef.current = null
            gestureStableCountRef.current = 0
            lastGestureRef.current = 'wave'
            rafRef.current = requestAnimationFrame(detect)
            return
          }

          // palm 不触发任何操作，仅用于挥手轨迹追踪
          if (detected !== 'palm') {
            const stableThreshold = detected === 'open_palm' ? 8 : 3
            if (gestureStableCountRef.current === stableThreshold) {
              setGesture(detected)
              gestureCallbackRef.current?.(detected, null)
            }
          }

          // 拳头移动追踪 — 稳定后每帧都检测
          if (detected === 'fist' && gestureStableCountRef.current >= 3) {
            const currentPos = { x: wrist[0], y: wrist[1] }
            if (lastFistPosRef.current) {
              const dx = currentPos.x - lastFistPosRef.current.x
              const dy = currentPos.y - lastFistPosRef.current.y
              const moveSpeed = Math.sqrt(dx * dx + dy * dy)
              // 移动超过阈值触发加速
              if (moveSpeed > 3) {
                setGesture('fist_move')
                gestureCallbackRef.current?.('fist_move', { speed: moveSpeed })
              }
            }
            lastFistPosRef.current = currentPos
            fistFrameCount.current++
          }
        } else {
          lastGestureRef.current = null
          gestureStableCountRef.current = 0
          lastFistPosRef.current = null
          fistFrameCount.current = 0
          lastWristPosRef.current = null
          waveDirectionRef.current = null
          waveSwitchCountRef.current = 0
          setGesture(null)
        }
      } else {
        lastGestureRef.current = null
        gestureStableCountRef.current = 0
        lastFistPosRef.current = null
        fistFrameCount.current = 0
        lastWristPosRef.current = null
        waveDirectionRef.current = null
        waveSwitchCountRef.current = 0
        setGesture(null)
      }
    } catch (e) {
      // 静默处理检测错误
    }

    rafRef.current = requestAnimationFrame(detect)
  }, [classifyGesture])

  const start = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' }
      })
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      const tf = await import('@tensorflow/tfjs')
      await tf.ready()
      const handpose = await import('@tensorflow-models/handpose')
      modelRef.current = await handpose.load()

      setIsActive(true)
      setLoading(false)
      rafRef.current = requestAnimationFrame(detect)
    } catch (err) {
      let msg = err.message || '未知错误'
      if (err.name === 'NotAllowedError') {
        msg = 'NotAllowedError: Permission denied'
      } else if (err.name === 'NotFoundError') {
        msg = 'NotFoundError: Requested device not found'
      } else if (err.name === 'NotReadableError') {
        msg = 'NotReadableError: Device in use'
      }
      setError(msg)
      setLoading(false)
    }
  }, [detect])

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    modelRef.current = null
    setIsActive(false)
    setGesture(null)
    lastFistPosRef.current = null
    fistFrameCount.current = 0
    lastWristPosRef.current = null
    waveDirectionRef.current = null
    waveSwitchCountRef.current = 0
    waveCooldownRef.current = 0
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  return { videoRef, isActive, gesture, loading, error, start, stop }
}
