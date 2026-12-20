import React, { useEffect, useRef, useState } from 'react'

/**
 * WinterFrostOverlay — Ultra-subtle, calm snowfall tuned specifically
 * for warm ivory (#FAF9F6) backgrounds so flakes are visible without
 * competing with hero typography or LivingHeroEcosystem particles.
 */
export function WinterFrostOverlay({ active = true }) {
  const canvasRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!active || reducedMotion || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let rafId

    const syncSize = () => {
      const parent = canvas.parentElement
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = parent ? parent.clientWidth : window.innerWidth
      const h = parent ? parent.clientHeight : window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      return { w, h }
    }

    let { w, h } = syncSize()
    const onResize = () => {
      ;({ w, h } = syncSize())
    }
    window.addEventListener('resize', onResize)

    const count = w < 768 ? 18 : 34
    const flakes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 1.2,
      vy: Math.random() * 0.42 + 0.22,
      vx: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      // Alternate soft ice-slate & muted forest-mint so flakes show cleanly on #FAF9F6
      tint: i % 3 === 0 ? '15, 167, 110' : '100, 116, 139',
      alpha: Math.random() * 0.16 + 0.12,
    }))

    let t = 0
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      t += 0.008
      for (const f of flakes) {
        f.y += f.vy
        f.x += Math.sin(t + f.phase) * 0.24 + f.vx
        if (f.y > h + 8) {
          f.y = -8
          f.x = Math.random() * w
        }
        if (f.x > w + 8) f.x = -8
        else if (f.x < -8) f.x = w + 8

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${f.tint}, ${f.alpha})`
        ctx.fill()
      }
      rafId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(rafId)
    }
  }, [active, reducedMotion])

  if (!active || reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'none',
      }}
    />
  )
}

export default WinterFrostOverlay
