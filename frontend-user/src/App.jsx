import React, { useState, useEffect, useCallback, useRef } from 'react'
import Sphere3D from './components/Sphere3D'
import ControlPanel from './components/ControlPanel'
import InfoPanel from './components/InfoPanel'
import CameraView from './components/CameraView'
import WinnerModal from './components/WinnerModal'
import GestureGuide from './components/GestureGuide'
import LoadingScreen from './components/LoadingScreen'
import AudioToggle from './components/AudioToggle'
import ThemeSelector from './components/ThemeSelector'
import { useHandGesture } from './hooks/useHandGesture'
import { useLottery } from './hooks/useLottery'
import { useTheme } from './hooks/useTheme'
import { useAudio } from './hooks/useAudio'
import { useToast } from './components/Toast'
import { loadNames, loadPrizes } from './utils/storage'

const DEMO_NAMES = [
  '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
  '郑十一', '王十二', '冯十三', '陈十四', '褚十五', '卫十六',
  '蒋十七', '沈十八', '韩十九', '杨二十', '朱廿一', '秦廿二',
  '尤廿三', '许廿四', '何廿五', '吕廿六', '施廿七', '张廿八',
  '孔廿九', '曹三十', '严卅一', '华卅二', '金卅三', '魏卅四',
  '陶卅五', '姜卅六',
]

export default function App() {
  const [appReady, setAppReady] = useState(false)
  const [names, setNames] = useState(() => {
    const saved = loadNames()
    return saved.length > 0 ? saved : DEMO_NAMES
  })
  const [prizes, setPrizes] = useState(loadPrizes)
  const [isSpinning, setIsSpinning] = useState(true)
  const [sphereSpeed, setSphereSpeed] = useState(0.5)
  const [sphereScale, setSphereScale] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const fistExpandingRef = useRef(true) // true=膨胀, false=收缩

  const { theme, themeId, setTheme } = useTheme()
  const audio = useAudio()
  const showToast = useToast()

  const {
    winners, forfeitRecords, currentPrize, isDrawing, isRolling, countdown,
    latestWinners, rollingNames, availableNames,
    startDraw, resetDraw, resetPrizeWinners, clearWinners, setCurrentPrize,
    getRemainingQuota, getPendingCount,
    confirmAttended, confirmForfeited,
  } = useLottery(names)

  const handleGesture = useCallback((gesture, handData) => {
    switch (gesture) {
      case 'open_palm':
        // 张开五指 → 直接开始抽奖
        setIsSpinning(false)
        if (isDrawing) break
        if (!currentPrize) {
          const available = prizes.find(p => getRemainingQuota(p) > 0)
          if (available) {
            setCurrentPrize(available)
            audio.playStart()
            startDraw(available)
          } else {
            showToast('所有奖项已抽完', 'warning')
          }
        } else if (names.length === 0) {
          showToast('请先导入抽奖名单', 'warning')
        } else if (getRemainingQuota(currentPrize) <= 0) {
          showToast(`「${currentPrize.name}」已抽完，请选择其他奖项`, 'warning')
        } else {
          audio.playStart()
          startDraw(currentPrize)
        }
        break
      case 'palm':
        break
      case 'fist':
        // 握紧拳头 → 控制球体收缩/膨胀（交替）
        setSphereScale(prev => {
          if (fistExpandingRef.current) {
            if (prev >= 1.8) { fistExpandingRef.current = false; return prev - 0.1 }
            return prev + 0.1
          } else {
            if (prev <= 0.4) { fistExpandingRef.current = true; return prev + 0.1 }
            return prev - 0.1
          }
        })
        break
      case 'fist_move':
        // 移动拳头 → 加速球体旋转
        if (handData?.speed) {
          setSphereSpeed(prev => Math.min(prev + handData.speed * 0.01, 3))
        }
        break
      case 'wave':
        // 挥手动作 → 重置/重新开始
        resetDraw()
        setIsSpinning(true)
        setSphereSpeed(0.5)
        setSphereScale(1)
        fistExpandingRef.current = true
        break
    }
  }, [isDrawing, currentPrize, names, prizes, startDraw, resetDraw, audio, showToast, getRemainingQuota, setCurrentPrize])

  const { videoRef, isActive: cameraActive, gesture, loading: cameraLoading,
    error: cameraError, start: startCamera, stop: stopCamera } = useHandGesture(handleGesture)

  // 手势离开 open_palm 时恢复旋转
  const prevGestureRef = useRef(null)
  useEffect(() => {
    if (prevGestureRef.current === 'open_palm' && gesture !== 'open_palm') {
      setIsSpinning(true)
    }
    prevGestureRef.current = gesture
  }, [gesture])

  // 倒计时音效
  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      audio.playCountdown()
    }
  }, [countdown, audio])

  // 抽奖完成后显示弹窗 + 音效
  useEffect(() => {
    if (latestWinners.length > 0 && !isDrawing && !showModal) {
      setShowModal(true)
      setIsSpinning(true)
      audio.playWin()
    }
  }, [latestWinners, isDrawing])

  // 所有中奖者都确认后关闭弹窗
  useEffect(() => {
    if (latestWinners.length === 0 && showModal) {
      setShowModal(false)
    }
  }, [latestWinners, showModal])

  // 监听全屏状态变化
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // 键盘快捷键
  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      switch (e.code) {
        case 'Space':
          e.preventDefault()
          if (!isDrawing && currentPrize) {
            audio.playStart()
            startDraw(currentPrize)
          }
          break
        case 'KeyR':
          resetDraw()
          setIsSpinning(true)
          break
        case 'KeyF':
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen()
          } else {
            document.exitFullscreen()
          }
          break
        case 'ArrowUp':
          setSphereSpeed(prev => Math.min(prev + 0.1, 3))
          break
        case 'ArrowDown':
          setSphereSpeed(prev => Math.max(prev - 0.1, 0.1))
          break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isDrawing, currentPrize, startDraw, resetDraw, audio])

  const handleStartDraw = (prize) => {
    if (!prize) return
    audio.playStart()
    startDraw(prize)
  }

  if (!appReady) {
    return <LoadingScreen onReady={() => setAppReady(true)} />
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: theme.bg }}>
      {/* 左侧控制面板 — 全屏时隐藏但不卸载 */}
      <div className={`flex-shrink-0 ${isFullscreen ? 'w-0 overflow-hidden' : ''}`}
        style={{ transition: 'width 0.3s ease' }}>
        <ControlPanel
          names={names}
          setNames={setNames}
          prizes={prizes}
          setPrizes={setPrizes}
          currentPrize={currentPrize}
          setCurrentPrize={setCurrentPrize}
          onStartDraw={handleStartDraw}
          onReset={(resetWinners) => {
            if (resetWinners && currentPrize) {
              resetPrizeWinners(currentPrize.name)
            } else {
              resetDraw()
            }
            setIsSpinning(true)
          }}
          isDrawing={isDrawing}
          availableCount={availableNames.length}
          onClearWinners={clearWinners}
          getRemainingQuota={getRemainingQuota}
        />
      </div>

      {/* 中间 3D 区域 */}
      <div className="flex-1 relative min-w-0">
        <Sphere3D
          names={availableNames.length > 0 ? availableNames : names}
          isSpinning={isSpinning && !isRolling}
          speed={isRolling ? Math.max(0.1, sphereSpeed * 0.3) : sphereSpeed}
          scale={sphereScale}
          highlightNames={isRolling ? rollingNames : latestWinners.map(w => w.name)}
          accentColor={theme.accent}
          particleColor={theme.particle}
        />

        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="text-9xl font-bold text-yellow-400 winner-entrance"
              style={{ textShadow: '0 0 60px rgba(255,215,0,0.5)' }}>
              {countdown > 0 ? countdown : '🎉'}
            </div>
          </div>
        )}

        {isRolling && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="text-4xl font-bold text-yellow-400 animate-pulse"
              style={{ textShadow: '0 0 30px rgba(255,215,0,0.6)' }}>
              🎰 抽取中...
            </div>
          </div>
        )}

        {currentPrize && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20
                        px-6 py-2 rounded-full bg-gray-800/70 backdrop-blur
                        border border-gray-600/30">
            <span className="text-sm text-gray-300">当前: </span>
            <span className="font-bold" style={{ color: currentPrize.color }}>
              {currentPrize.name}
            </span>
            <span className="text-sm text-gray-400 ml-2">({currentPrize.count}名)</span>
          </div>
        )}

        {!cameraActive && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20
                        px-4 py-2 rounded-lg bg-gray-800/50 backdrop-blur text-xs text-gray-400">
            空格: 抽奖 | ↑↓: 调速 | R: 重置 | F: 全屏
          </div>
        )}

        <div className="absolute bottom-4 right-4 z-20 space-y-2">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>速度</span>
            <input type="range" min="0.1" max="3" step="0.1" value={sphereSpeed}
              onChange={e => setSphereSpeed(parseFloat(e.target.value))}
              className="w-20 accent-yellow-400" />
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>大小</span>
            <input type="range" min="0.5" max="2" step="0.1" value={sphereScale}
              onChange={e => setSphereScale(parseFloat(e.target.value))}
              className="w-20 accent-yellow-400" />
          </div>
        </div>

        {/* 主题 + 音效 */}
        <div className="absolute top-4 right-4 z-20 flex gap-2">
          <AudioToggle enabled={audio.enabled} onToggle={audio.toggle} />
          <ThemeSelector themeId={themeId} onSelect={setTheme} />
        </div>
      </div>

      {/* 右侧信息面板 — 全屏时隐藏但不卸载 */}
      <div className={`flex-shrink-0 ${isFullscreen ? 'w-0 overflow-hidden' : ''}`}
        style={{ transition: 'width 0.3s ease' }}>
        <InfoPanel
          currentPrize={currentPrize}
          winners={winners}
          forfeitRecords={forfeitRecords}
          availableCount={availableNames.length}
          totalCount={names.length}
          pendingCount={winners.filter(w => w.status === 'pending').length}
          onConfirmAttended={(name) => {
            confirmAttended(name)
            showToast(`${name} 已确认到场`, 'success')
          }}
          onConfirmForfeited={(winner) => {
            confirmForfeited(winner)
            showToast(`${winner.name} 已弃奖，放回奖池`, 'info')
          }}
        />
      </div>

      {/* 摄像头 — 全屏时隐藏 */}
      <div className={isFullscreen ? 'hidden' : ''}>
        <CameraView
          videoRef={videoRef}
          isActive={cameraActive}
          gesture={gesture}
          loading={cameraLoading}
          error={cameraError}
          onStart={startCamera}
          onStop={stopCamera}
        />
      </div>

      {showModal && (
        <WinnerModal
          winners={latestWinners}
          prize={currentPrize}
          onAttended={(name) => {
            confirmAttended(name)
          }}
          onForfeited={(winner) => {
            confirmForfeited(winner)
            showToast(`${winner.name} 已弃奖，放回奖池`, 'info')
          }}
          onClose={() => setShowModal(false)}
        />
      )}

      <GestureGuide />
    </div>
  )
}
