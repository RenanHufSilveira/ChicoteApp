import { useState, useEffect, useRef, useCallback } from 'react'
import './WhipAnimation.css'

function playWhipSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const sampleRate = ctx.sampleRate

    const swooshLen = Math.floor(sampleRate * 0.25)
    const swooshBuf = ctx.createBuffer(1, swooshLen, sampleRate)
    const swooshData = swooshBuf.getChannelData(0)
    for (let i = 0; i < swooshLen; i++) {
      const t = i / sampleRate
      const env = Math.sin(Math.PI * t / 0.25) * Math.exp(-t * 6)
      const freq = 200 + 1500 * (t / 0.25)
      swooshData[i] = (Math.random() * 2 - 1) * env * 0.15 *
        (0.5 + 0.5 * Math.sin(2 * Math.PI * freq * t))
    }

    const crackLen = Math.floor(sampleRate * 0.08)
    const crackBuf = ctx.createBuffer(1, crackLen, sampleRate)
    const crackData = crackBuf.getChannelData(0)
    for (let i = 0; i < crackLen; i++) {
      const t = i / sampleRate
      const attack = t < 0.001 ? t / 0.001 : 1
      const decay = Math.exp(-t * 120)
      const noise = (Math.random() * 2 - 1)
      const hi = Math.sin(2 * Math.PI * (6000 + 12000 * Math.exp(-t * 150)) * t)
      crackData[i] = (noise * 0.6 + hi * 0.4) * attack * decay
    }

    const bodyLen = Math.floor(sampleRate * 0.5)
    const bodyBuf = ctx.createBuffer(1, bodyLen, sampleRate)
    const bodyData = bodyBuf.getChannelData(0)
    for (let i = 0; i < bodyLen; i++) {
      const t = i / sampleRate
      const decay = Math.exp(-t * 8)
      const tone = Math.sin(2 * Math.PI * (180 + 120 * Math.exp(-t * 5)) * t)
      const rumble = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 12)
      const noise = (Math.random() * 2 - 1) * Math.exp(-t * 25)
      bodyData[i] = (tone * 0.35 + rumble * 0.15 + noise * 0.5) * decay * 0.25
    }

    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -20
    compressor.knee.value = 10
    compressor.ratio.value = 8
    compressor.attack.value = 0.001
    compressor.release.value = 0.1
    compressor.connect(ctx.destination)

    const s1 = ctx.createBufferSource()
    s1.buffer = swooshBuf
    const g1 = ctx.createGain()
    g1.gain.value = 0.7
    s1.connect(g1).connect(compressor)
    s1.start(ctx.currentTime)

    const s2 = ctx.createBufferSource()
    s2.buffer = crackBuf
    const g2 = ctx.createGain()
    g2.gain.value = 1.0
    s2.connect(g2).connect(compressor)
    s2.start(ctx.currentTime + 0.12)

    const s3 = ctx.createBufferSource()
    s3.buffer = bodyBuf
    const g3 = ctx.createGain()
    g3.gain.value = 0.5
    s3.connect(g3).connect(compressor)
    s3.start(ctx.currentTime + 0.13)

    s3.onended = () => ctx.close()
  } catch (e) {
    console.warn('Som indisponível:', e)
  }
}

// SVG viewBox: 440x200, posicionado em top:10px no container
// y=100 no SVG = 10 + 100 = 110px no container
const SVG_TOP = 10
const SVG_HEIGHT = 200
const VIEWBOX_HEIGHT = 200

function svgYToContainer(svgY) {
  return SVG_TOP + (svgY / VIEWBOX_HEIGHT) * SVG_HEIGHT
}

function getWhipPath(progress) {
  const points = []
  const numPoints = 20

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints
    const x = t * 420
    const waveDelay = t * 0.4
    const localProgress = Math.max(0, Math.min(1, (progress - waveDelay) / (1 - waveDelay)))
    const amplitude = (20 + t * 60) * Math.sin(localProgress * Math.PI)
    const freq = 1 + t * 2
    const wave = Math.sin(localProgress * Math.PI * freq - t * Math.PI * 3)
    const damping = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1
    const y = 100 + wave * amplitude * damping
    points.push({ x, y })
  }

  if (points.length < 2) return { path: 'M 0,100 L 420,100', lastY: 100 }

  let d = `M ${points[0].x},${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const cpx = (prev.x + curr.x) / 2
    d += ` Q ${prev.x + (curr.x - prev.x) * 0.5},${prev.y} ${cpx},${(prev.y + curr.y) / 2}`
  }
  const last = points[points.length - 1]
  d += ` L ${last.x},${last.y}`

  return { path: d, lastY: last.y }
}

export default function WhipAnimation({ trigger, muted = false }) {
  const [animating, setAnimating] = useState(false)
  const [whipPath, setWhipPath] = useState('M 0,100 C 140,100 280,100 420,100')
  const [tipContainerY, setTipContainerY] = useState(110)
  const [showSpark, setShowSpark] = useState(false)
  const prevTrigger = useRef(0)
  const rafRef = useRef(null)

  const animate = useCallback(() => {
    const duration = 800
    const crackTime = 0.55
    const startTime = performance.now()
    let sparked = false

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)

      const { path, lastY } = getWhipPath(progress)
      setWhipPath(path)
      setTipContainerY(svgYToContainer(lastY))

      if (progress >= crackTime && !sparked) {
        sparked = true
        setShowSpark(true)
        setTimeout(() => setShowSpark(false), 400)
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setWhipPath('M 0,100 C 140,100 280,100 420,100')
        setTipContainerY(110)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    if (trigger > prevTrigger.current) {
      prevTrigger.current = trigger
      setAnimating(true)
      if (!muted) playWhipSound()
      animate()

      const timer = setTimeout(() => setAnimating(false), 1200)
      return () => {
        clearTimeout(timer)
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
      }
    }
  }, [trigger, muted, animate])

  return (
    <div className="whip-container">
      <div className="whip-scene">
        {/* Cabo - topo alinhado com saída do chicote */}
        <div className="whip-handle">
          <div className="handle-grip" />
          <div className="handle-grip" />
          <div className="handle-grip" />
          <div className="handle-pommel" />
        </div>

        {/* Corpo do chicote */}
        <svg className="whip-body" viewBox="0 0 440 200">
          <defs>
            <linearGradient id="whipGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5C3317" />
              <stop offset="30%" stopColor="#8B4513" />
              <stop offset="60%" stopColor="#A0522D" />
              <stop offset="100%" stopColor="#6B3410" />
            </linearGradient>
            <linearGradient id="whipHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D2691E" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#CD853F" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8B4513" stopOpacity="0.2" />
            </linearGradient>
            <filter id="whipShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.4" />
            </filter>
          </defs>
          <path d={whipPath} fill="none" stroke="rgba(0,0,0,0.2)"
            strokeWidth="10" strokeLinecap="round" transform="translate(0,4)" />
          <path d={whipPath} fill="none" stroke="url(#whipGrad)"
            strokeWidth="8" strokeLinecap="round" filter="url(#whipShadow)" />
          <path d={whipPath} fill="none" stroke="url(#whipHighlight)"
            strokeWidth="3" strokeLinecap="round" style={{ transform: 'translateY(-1px)' }} />
          <path d={whipPath} fill="none" stroke="#4A2508"
            strokeWidth="1" strokeLinecap="round" strokeDasharray="8 12" opacity="0.3" />
        </svg>

        {/* Ponta (cracker) */}
        <div className="whip-cracker" style={{ top: `${tipContainerY - 4}px` }}>
          <div className="cracker-strand" />
          <div className="cracker-strand short" />
        </div>

        {/* Faíscas */}
        {showSpark && (
          <div className="whip-spark-container" style={{ top: `${tipContainerY - 30}px` }}>
            <div className="spark spark-1" />
            <div className="spark spark-2" />
            <div className="spark spark-3" />
            <div className="spark spark-4" />
            <div className="spark-flash" />
          </div>
        )}
      </div>

      {animating && (
        <div className="whip-text"><span>CRACK!</span></div>
      )}
    </div>
  )
}
