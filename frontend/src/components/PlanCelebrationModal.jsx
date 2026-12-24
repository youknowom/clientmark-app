import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Modal } from './ui'
import { motion } from 'framer-motion'
import { ArrowRight, X, Users, Target, FolderKanban, Building2, Check } from 'lucide-react'
import { ClientmarkMark } from './brand/ClientmarkLogo'

const PLAN_LIMITS = {
  Starter: [
    { label: 'Team Members', value: '10', icon: Users },
    { label: 'Lead Capacity', value: '1,000', icon: Target },
    { label: 'Active Projects', value: '20', icon: FolderKanban },
    { label: 'Branches', value: '2', icon: Building2 },
  ],
  Professional: [
    { label: 'Team Members', value: '25', icon: Users },
    { label: 'Lead Capacity', value: '10,000', icon: Target },
    { label: 'Active Projects', value: '100', icon: FolderKanban },
    { label: 'Branches', value: '5', icon: Building2 },
  ],
  Enterprise: [
    { label: 'Team Members', value: 'Unlimited', icon: Users },
    { label: 'Lead Capacity', value: 'Unlimited', icon: Target },
    { label: 'Active Projects', value: 'Unlimited', icon: FolderKanban },
    { label: 'Branches', value: 'Unlimited', icon: Building2 },
  ],
}

const CONFETTI = [
  { x: -135, y: -55, delay: 0, size: 6, color: '#34D399' },
  { x: 140, y: -48, delay: 0.12, size: 5, color: '#FBBF24' },
  { x: -120, y: 52, delay: 0.22, size: 5, color: '#6EE7B7' },
  { x: 128, y: 58, delay: 0.08, size: 6, color: '#FBBF24' },
  { x: 0, y: -88, delay: 0.18, size: 5, color: '#34D399' },
]

const BURST_COLORS = ['#10B981', '#34D399', '#6EE7B7', '#FBBF24', '#FDE68A', '#FFFFFF']

/**
 * Lightweight zero-dependency canvas cracker/confetti burst on modal entrance.
 */
const CelebrationConfettiBurst = ({ active }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    if (typeof window === 'undefined') return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined

    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const spawn = (originX, originY, count, angleMin, angleMax, speedMin, speedMax) =>
      Array.from({ length: count }, () => {
        const angle = angleMin + Math.random() * (angleMax - angleMin)
        const speed = speedMin + Math.random() * (speedMax - speedMin)
        return {
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 6,
          h: 3 + Math.random() * 4,
          color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.24,
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.08 + Math.random() * 0.12,
          gravity: 0.24 + Math.random() * 0.1,
          drag: 0.982,
          alpha: 1,
          isCircle: Math.random() < 0.22,
        }
      })

    const particles = [
      ...spawn(width * 0.5, height * 0.44, 52, -Math.PI, Math.PI, 4, 13),
      ...spawn(width * 0.14, height * 0.78, 34, -Math.PI * 0.42, -Math.PI * 0.18, 10, 18),
      ...spawn(width * 0.86, height * 0.78, 34, -Math.PI * 0.82, -Math.PI * 0.58, 10, 18),
    ]

    let rafId = 0
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      ctx.clearRect(0, 0, width, height)

      let alive = 0
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        p.vx *= p.drag
        p.vy = p.vy * p.drag + p.gravity
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.spin
        p.tilt += p.tiltSpeed

        if (elapsed > 1700) {
          p.alpha = Math.max(0, p.alpha - 0.025)
        }
        if (p.alpha <= 0.01 || p.y > height + 40) continue
        alive += 1

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        if (p.isCircle) {
          ctx.beginPath()
          ctx.arc(0, 0, p.h * 0.85, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.scale(1, Math.cos(p.tilt))
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        }
        ctx.restore()
      }

      if (alive > 0 && elapsed < 3200) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, width, height)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active])

  if (!active || typeof document === 'undefined') return null

  return createPortal(
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 10050,
      }}
    />,
    document.body
  )
}

const PlanCelebrationModal = ({
  show,
  onClose,
  onGoDashboard,
  planName = 'Professional',
  billingCycle = 'monthly',
  isVip = false,
}) => {
  const [tilt, setTilt] = useState({ rx: 4, ry: -6, gx: 50, gy: 30 })

  if (!show) return null

  const quotas = PLAN_LIMITS[planName] || PLAN_LIMITS.Professional

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 22,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    })
  }

  const handleCardLeave = () => {
    setTilt({ rx: 4, ry: -6, gx: 50, gy: 30 })
  }

  return (
    <>
      <CelebrationConfettiBurst active={show} />
      <Modal
      show={show}
      onHide={onClose}
      centered
      style={{
        background: 'transparent',
        border: 'none',
        boxShadow: 'none',
        padding: 0,
        maxWidth: '450px',
        width: 'calc(100% - 24px)',
        overflow: 'visible',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: 'linear-gradient(168deg, #0E3A2F 0%, #07221B 55%, #041511 100%)',
          color: '#FFFFFF',
          borderRadius: '24px',
          padding: '28px 26px 24px',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 32px 64px -16px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(16, 185, 129, 0.12)',
        }}
      >
        {/* Top subtle close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '30px',
            height: '30px',
            borderRadius: '9999px',
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.06)',
            color: 'rgba(255,255,255,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 3,
            outline: 'none',
          }}
        >
          <X size={14} />
        </button>

        {/* Ambient emerald glow */}
        <div
          style={{
            position: 'absolute',
            top: '-70px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '300px',
            height: '240px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0) 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Interactive 3D Metallic Membership Pass */}
        <div
          onMouseMove={handleCardMove}
          onMouseLeave={handleCardLeave}
          style={{
            perspective: '950px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            margin: '4px 0 22px',
            position: 'relative',
            height: '148px',
          }}
        >
          {/* Entrance shockwave ring */}
          <motion.div
            initial={{ scale: 0.55, opacity: 0.75 }}
            animate={{ scale: 1.65, opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: '210px',
              height: '120px',
              borderRadius: '24px',
              border: '2px solid rgba(52, 211, 153, 0.55)',
              pointerEvents: 'none',
            }}
          />
          {CONFETTI.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, 0.9, 0.35, 0.9],
                scale: [0.5, 1.1, 0.85, 1],
                x: p.x,
                y: [p.y, p.y - 6, p.y],
              }}
              transition={{
                duration: 3.2,
                delay: p.delay,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                width: `${p.size}px`,
                height: `${p.size}px`,
                borderRadius: '9999px',
                background: p.color,
                boxShadow: `0 0 10px ${p.color}`,
                pointerEvents: 'none',
              }}
            />
          ))}

          <motion.div
            initial={{ opacity: 0, scale: 0.74, rotateX: 28, rotateY: -22, y: 14 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              rotateX: tilt.rx,
              rotateY: tilt.ry,
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            style={{
              width: '272px',
              height: '140px',
              borderRadius: '18px',
              padding: '16px 18px',
              transformStyle: 'preserve-3d',
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 48%, rgba(4,21,17,0.4) 100%), linear-gradient(135deg, #134E3E 0%, #0A2E25 55%, #071F19 100%)`,
              border: '1px solid rgba(255, 255, 255, 0.24)',
              boxShadow: '0 22px 44px -10px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.3)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'grab',
              userSelect: 'none',
            }}
          >
            {/* Card top row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: 'translateZ(14px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '7px',
                    background: 'rgba(255,255,255,0.95)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                  }}
                >
                  <ClientmarkMark size={16} />
                </div>
                <span style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.92)' }}>
                  CLIENTMARK
                </span>
              </div>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '3px 8px',
                  borderRadius: '9999px',
                  background: isVip ? 'rgba(251, 191, 36, 0.18)' : 'rgba(52, 211, 153, 0.18)',
                  border: isVip ? '1px solid rgba(251, 191, 36, 0.45)' : '1px solid rgba(52, 211, 153, 0.4)',
                  color: isVip ? '#FDE68A' : '#A7F3D0',
                }}
              >
                {isVip ? 'VIP Pass' : 'Active'}
              </span>
            </div>

            {/* Card bottom row */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', transform: 'translateZ(18px)' }}>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
                  {billingCycle === 'yearly' ? 'Annual Plan' : 'Monthly Plan'}
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                  {planName}
                </div>
              </div>
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '9999px',
                  background: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.5)',
                }}
              >
                <Check size={14} color="#041511" strokeWidth={3} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean human headline */}
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <h2
            style={{
              fontSize: '23px',
              fontWeight: 700,
              color: '#FFFFFF',
              margin: '0 0 6px',
              letterSpacing: '-0.02em',
            }}
          >
            You’re on {planName}
          </h2>
          <p
            style={{
              fontSize: '13px',
              color: 'rgba(255,255,255,0.72)',
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {isVip
              ? 'Complimentary access applied — ₹0 billed. Your new limits are live.'
              : 'Your upgraded workspace limits and team tools are active right now.'}
          </p>
        </div>

        {/* Real unlocked plan quotas */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {quotas.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  background: 'rgba(16, 185, 129, 0.16)',
                  color: '#6EE7B7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={15} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                  {value}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.58)', lineHeight: 1.2 }}>
                  {label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clean single primary CTA + quiet secondary link */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          <motion.button
            type="button"
            onClick={onGoDashboard}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              borderRadius: '12px',
              padding: '12px 20px',
              background: '#FFFFFF',
              color: '#06231C',
              fontSize: '13.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 10px 24px -6px rgba(0,0,0,0.45)',
            }}
          >
            <span>Open Dashboard</span>
            <ArrowRight size={15} />
          </motion.button>

          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'rgba(255,255,255,0.62)',
              fontSize: '12.5px',
              fontWeight: 500,
              cursor: 'pointer',
              padding: '4px 10px',
            }}
          >
            Stay on Billing
          </button>
        </div>
      </motion.div>
    </Modal>
    </>
  )
}

export default PlanCelebrationModal
