import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, ArrowRight, FolderKanban, UserCheck, Globe } from 'lucide-react'

const LIVE_EVENTS = [
  {
    id: 'lead',
    tag: 'LEAD PIPELINE',
    title: 'Mehta Digital · Website Redesign',
    status: 'Qualified → Handed to BDE',
    metric: '₹1,45,000',
    icon: UserCheck,
  },
  {
    id: 'project',
    tag: 'PROJECT DELIVERY',
    title: 'Neobank App · Design System',
    status: 'Milestone 2 Approved',
    metric: '74% Done',
    icon: FolderKanban,
  },
  {
    id: 'portal',
    tag: 'CLIENT PORTAL',
    title: 'WhatsApp Portal OTP Sent',
    status: 'Client Viewing Live Progress',
    metric: '12h Scoped',
    icon: Globe,
  },
]

/**
 * Subtle 3D-tilted live SaaS activity stack for Auth left panels.
 */
export const AuthLivePreview = () => {
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LIVE_EVENTS.length)
    }, 3200)
    return () => clearInterval(timer)
  }, [])

  const current = LIVE_EVENTS[activeIdx]
  const Icon = current.icon

  return (
    <div
      style={{
        marginTop: '20px',
        perspective: '900px',
        maxWidth: '400px',
        height: '104px',
      }}
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          transform: 'rotateY(7deg) rotateX(4deg)',
          transformStyle: 'preserve-3d',
          position: 'relative',
        }}
      >
        {/* Back 3D depth card */}
        <div
          style={{
            position: 'absolute',
            inset: '8px -8px -8px 10px',
            borderRadius: '16px',
            background: 'rgba(14, 59, 49, 0.08)',
            border: '1px solid rgba(15, 167, 110, 0.18)',
            transform: 'translateZ(-18px)',
            pointerEvents: 'none',
          }}
        />

        {/* Front Glass SaaS Card */}
        <div
          style={{
            position: 'relative',
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #E7E3DA',
            borderRadius: '16px',
            padding: '16px 18px',
            boxShadow: '0 18px 36px -14px rgba(14, 59, 49, 0.16)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                fontSize: '10px',
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: '#0E3B31',
                background: '#ECFDF5',
                padding: '3px 8px',
                borderRadius: '9999px',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '9999px',
                  background: '#0FA76E',
                }}
              />
              LIVE WORKSPACE SYNC
            </span>

            <div style={{ display: 'flex', gap: '4px' }}>
              {LIVE_EVENTS.map((ev, idx) => (
                <span
                  key={ev.id}
                  style={{
                    width: idx === activeIdx ? '14px' : '5px',
                    height: '5px',
                    borderRadius: '9999px',
                    background: idx === activeIdx ? '#0FA76E' : '#DFDBD0',
                    transition: 'all 0.25s ease',
                  }}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#0E3B31',
                    color: '#A7F3D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#26251F',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {current.title}
                  </div>
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: '#0FA76E',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '2px',
                    }}
                  >
                    <CheckCircle2 size={12} />
                    <span>{current.status}</span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#26251F',
                  background: '#FAF9F6',
                  border: '1px solid #E7E3DA',
                  padding: '4px 8px',
                  borderRadius: '8px',
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>{current.metric}</span>
                <ArrowRight size={11} style={{ color: '#0FA76E' }} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default AuthLivePreview
