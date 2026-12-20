import React, { useEffect, useRef } from 'react'

/**
 * NavbarWinterVignette — Real, live animated Christmas & Winter night scene
 * confined strictly inside the floating pill navbar (snowfall ONLY in navbar):
 * - Real HTML5 Canvas snowfall clipped inside the navbar pill
 * - Starry winter-night sky + snowy ground drift
 * - Live gliding Santa + Sleigh + Reindeer across the navbar sky
 * - Left gap: live Christmas tree, waving person & snowman
 * - Right gap: nodding reindeer, hopping winter bird & snow-tipped pine tree
 */
export function NavbarWinterVignette() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return

    const ctx = canvas.getContext('2d')
    let rafId

    const sync = () => {
      const parent = canvas.parentElement
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = parent ? parent.clientWidth : 1200
      const h = parent ? parent.clientHeight : 60
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      return { w, h }
    }

    let { w, h } = sync()
    const onResize = () => {
      ;({ w, h } = sync())
    }
    window.addEventListener('resize', onResize)

    // Real multi-depth navbar snowfall particles
    const flakes = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.7,
      vy: Math.random() * 0.45 + 0.25,
      vx: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.5 + 0.35,
    }))

    let t = 0
    const render = () => {
      ctx.clearRect(0, 0, w, h)
      t += 0.015
      for (const f of flakes) {
        f.y += f.vy
        f.x += Math.sin(t + f.phase) * 0.22 + f.vx
        if (f.y > h + 4) {
          f.y = -4
          f.x = Math.random() * w
        }
        if (f.x > w + 4) f.x = -4
        else if (f.x < -4) f.x = w + 4

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(248, 250, 252, ${f.alpha})`
        ctx.fill()
      }
      rafId = requestAnimationFrame(render)
    }
    render()

    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="mj-nav-winter-layer" aria-hidden="true">
      {/* Real Canvas Snowfall strictly inside the navbar */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />

      {/* Starry Night Sky + Gliding Santa & Sleigh + Snowy Ground Drift */}
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        viewBox="0 0 1200 60"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle twinkling night stars */}
        <circle cx="240" cy="12" r="1.1" fill="#F8FAFC" opacity="0.65" className="mj-twinkle" />
        <circle cx="395" cy="10" r="0.9" fill="#BAE6FD" opacity="0.6" className="mj-twinkle-delay" />
        <circle cx="545" cy="13" r="1.2" fill="#FDE68A" opacity="0.55" className="mj-twinkle" />
        <circle cx="710" cy="9" r="1" fill="#F8FAFC" opacity="0.6" className="mj-twinkle-delay" />
        <circle cx="845" cy="14" r="1.1" fill="#BAE6FD" opacity="0.55" className="mj-twinkle" />
        <circle cx="965" cy="11" r="1" fill="#FDE68A" opacity="0.65" className="mj-twinkle-delay" />

        {/* Live Animated Santa + Sleigh + Reindeer gliding across the navbar */}
        <g className="mj-sleigh-glide">
          {/* Sleigh runners & body */}
          <path d="M4 22 Q12 24 22 22 L25 19" stroke="#E3A94F" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M4 17 L18 17 L21 21 L6 21 Z" fill="#E05E3A" />
          {/* Santa silhouette + cap */}
          <circle cx="11" cy="13" r="2.6" fill="#FDE68A" />
          <path d="M8.5 11.8 C9 9, 13.5 9, 14 11.8 Z" fill="#E05E3A" />
          <circle cx="14.2" cy="10" r="0.9" fill="#FFFFFF" />
          {/* Reins */}
          <path d="M18 17 Q28 19 36 16" stroke="rgba(248,250,252,0.45)" strokeWidth="0.7" fill="none" />
          {/* Lead Reindeer pulling */}
          <ellipse cx="40" cy="17.5" rx="4.2" ry="2.2" fill="#A47148" />
          <line x1="37" y1="19.5" x2="35.5" y2="23" stroke="#A47148" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="42.5" y1="19.5" x2="44.5" y2="23" stroke="#A47148" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="44.5" cy="15.2" r="1.7" fill="#A47148" />
          <path d="M44.5 13.5 L44 10.5 M45.5 13.5 L47 11" stroke="#CBD5E1" strokeWidth="0.8" strokeLinecap="round" />
          {/* Glowing red nose */}
          <circle cx="46.4" cy="15.3" r="1.1" fill="#FF5734" />
        </g>

        {/* Snowy ground drift across bottom rim */}
        <path
          d="M0 49 Q160 43 320 49 T640 48 T940 50 T1200 47 L1200 60 L0 60 Z"
          fill="rgba(226, 232, 240, 0.22)"
        />
        <path
          d="M0 53 Q200 48 400 53 T800 52 T1200 53 L1200 60 L0 60 Z"
          fill="rgba(248, 250, 252, 0.36)"
        />
      </svg>

      {/* LEFT GAP SCENE: Layered Snow-Tipped Christmas Trees + Waving Person + Snowman */}
      <svg className="mj-nav-scene-left" viewBox="0 0 215 56" fill="none">
        <g transform="translate(10, 6)">
          <rect x="13" y="42" width="4" height="6" rx="1" fill="#785233" />
          <polygon points="15,24 1,42 29,42" fill="#065F46" />
          <polygon points="15,16 3,32 27,32" fill="#047857" />
          <polygon points="15,9 5,23 25,23" fill="#059669" />
          <polygon points="15,4 8,14 22,14" fill="#10B981" />
          <path d="M15 4 L11 10 Q15 11.5 19 10 Z" fill="#F8FAFC" />
          <path d="M6 22 Q10 24 14 22 M16 22 Q20 24 24 22" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" opacity="0.88" />
          <path d="M3 31 Q8 33 13 31 M17 31 Q22 33 27 31" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
          <polygon points="15,0 16.3,2.7 19.2,3.1 17.1,5.1 17.6,8 15,6.6 12.4,8 12.9,5.1 10.8,3.1 13.7,2.7" fill="#FBBF24" className="mj-twinkle" />
          <circle cx="11" cy="18" r="1.4" fill="#FF5734" className="mj-twinkle-delay" />
          <circle cx="19" cy="27" r="1.5" fill="#FBBF24" className="mj-twinkle" />
          <circle cx="9" cy="36" r="1.5" fill="#38BDF8" className="mj-twinkle-delay" />
          <circle cx="20" cy="38" r="1.4" fill="#FF5734" className="mj-twinkle" />
        </g>

        <g transform="translate(44, 18)" opacity="0.92">
          <rect x="8.5" y="29" width="3" height="5" rx="1" fill="#785233" />
          <polygon points="10,12 1,29 19,29" fill="#065F46" />
          <polygon points="10,4 3,19 17,19" fill="#059669" />
          <path d="M10 4 L7 9 Q10 10.5 13 9 Z" fill="#F8FAFC" />
          <circle cx="10" cy="22" r="1.3" fill="#FBBF24" className="mj-twinkle-delay" />
        </g>

        {/* Live Waving Winter Person */}
        <g transform="translate(74, 21)">
          <line x1="6" y1="22" x2="5" y2="30" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="10" y1="22" x2="11" y2="30" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M3 13 C3 10, 13 10, 13 13 L14 23 L2 23 Z" fill="#0FA76E" />
          <rect x="4" y="10.5" width="8" height="2.6" rx="1.3" fill="#E05E3A" />
          <line x1="12" y1="14" x2="18.5" y2="8.5" stroke="#18E299" strokeWidth="2.1" strokeLinecap="round" className="mj-wave-arm" />
          <circle cx="8" cy="7.5" r="3.4" fill="#FDE68A" />
          <path d="M4.5 6.8 C5 3.2, 11 3.2, 11.5 6.8 Z" fill="#E05E3A" />
          <circle cx="8" cy="3" r="1.4" fill="#FFFFFF" />
        </g>

        {/* Snowman */}
        <g transform="translate(104, 20)">
          <circle cx="9" cy="24" r="6.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.9" />
          <circle cx="9" cy="14.5" r="4.6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.9" />
          <rect x="5" y="17.8" width="8" height="2.2" rx="1" fill="#E05E3A" />
          <circle cx="7.5" cy="13.5" r="0.7" fill="#0D0D0D" />
          <circle cx="10.5" cy="13.5" r="0.7" fill="#0D0D0D" />
          <circle cx="9" cy="22.5" r="0.75" fill="#0D0D0D" />
          <circle cx="9" cy="25.5" r="0.75" fill="#0D0D0D" />
          <polygon points="9,14.5 13.5,15.2 9,15.8" fill="#F97316" />
          <rect x="4.8" y="9.2" width="8.4" height="1.6" rx="0.8" fill="#1E293B" />
          <rect x="6.4" y="5.4" width="5.2" height="4" rx="0.8" fill="#1E293B" />
        </g>
      </svg>

      {/* RIGHT GAP SCENE: Live Nodding Reindeer + Hopping Robin + Pine Tree */}
      <svg className="mj-nav-scene-right" viewBox="0 0 190 56" fill="none">
        <g transform="translate(24, 33)" className="mj-bird-hop">
          <ellipse cx="7.5" cy="7.5" rx="5.2" ry="3.9" fill="#64748B" />
          <ellipse cx="5.8" cy="8.2" rx="2.9" ry="2.3" fill="#E05E3A" />
          <circle cx="4" cy="6.2" r="0.7" fill="#0D0D0D" />
          <polygon points="2.2,6.8 -1,7.5 2.2,8.4" fill="#FBBF24" />
          <line x1="6.2" y1="11" x2="6.2" y2="15" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="8.8" y1="11" x2="8.8" y2="15" stroke="#94A3B8" strokeWidth="1.2" />
        </g>

        <g transform="translate(64, 19)">
          <line x1="9" y1="22" x2="8" y2="31" stroke="#855836" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="13" y1="22" x2="14" y2="31" stroke="#855836" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="22" y1="22" x2="21" y2="31" stroke="#855836" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="26" y1="22" x2="27" y2="31" stroke="#855836" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="7" y="14" width="22" height="10" rx="5" fill="#A47148" />
          <circle cx="29.5" cy="16.5" r="2" fill="#F8FAFC" />
          <rect x="7.5" y="13.5" width="6.5" height="2.2" rx="1.1" fill="#18E299" />
          <g className="mj-reindeer-head">
            <path d="M9 17 L6 9 L12 8 L14 16 Z" fill="#A47148" />
            <ellipse cx="6.2" cy="9" rx="4.8" ry="3.5" fill="#A47148" />
            <path d="M8 6 L7 1 M7 3.2 L4.2 2.2 M10.8 6 L12.4 1 M11.8 3.2 L14.5 2.5" stroke="#CBD5E1" strokeWidth="1.35" strokeLinecap="round" />
            <circle cx="5.6" cy="8.2" r="0.75" fill="#0D0D0D" />
            <circle cx="1.5" cy="9.2" r="1.9" fill="#FF5734" className="mj-twinkle" />
          </g>
        </g>

        <g transform="translate(128, 12)">
          <rect x="10.5" y="33" width="4" height="6" rx="1" fill="#785233" />
          <polygon points="12.5,16 1,33 24,33" fill="#065F46" />
          <polygon points="12.5,5 3.5,20 21.5,20" fill="#059669" />
          <path d="M12.5 5 L9 11 Q12.5 12.5 16 11 Z" fill="#F8FAFC" />
          <circle cx="12.5" cy="3" r="1.9" fill="#FBBF24" className="mj-twinkle" />
          <circle cx="8" cy="24" r="1.4" fill="#FF5734" className="mj-twinkle-delay" />
          <circle cx="16.5" cy="28" r="1.4" fill="#38BDF8" className="mj-twinkle" />
        </g>
      </svg>
    </div>
  )
}

export default NavbarWinterVignette
