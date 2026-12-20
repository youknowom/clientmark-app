import React, { useEffect, useState } from 'react'
import { Check, MessageCircle, PhoneCall, ArrowRight } from 'lucide-react'
import './living-hero.css'

const LEAD_STATES = [
  {
    status: 'New Lead',
    meta: 'Inbound · 2m ago',
    bg: 'rgba(227, 169, 79, 0.16)',
    border: 'rgba(227, 169, 79, 0.42)',
    color: '#8A5D12',
    dot: '#E3A94F',
    ping: false,
  },
  {
    status: 'Calling...',
    meta: 'Telecaller · Live',
    bg: 'rgba(212, 250, 232, 0.92)',
    border: 'rgba(15, 167, 110, 0.36)',
    color: '#0B7A51',
    dot: '#0FA76E',
    ping: true,
  },
  {
    status: 'Interested',
    meta: 'Callback scheduled',
    bg: 'rgba(55, 114, 207, 0.12)',
    border: 'rgba(55, 114, 207, 0.3)',
    color: '#23519B',
    dot: '#3772CF',
    ping: false,
  },
  {
    status: 'Qualified',
    meta: 'Handed to BDE',
    bg: 'rgba(212, 250, 232, 0.95)',
    border: 'rgba(15, 167, 110, 0.45)',
    color: '#0B7A51',
    dot: '#0FA76E',
    ping: false,
  },
]

const PROJECT_STATES = [
  {
    status: 'Project Created',
    meta: 'Phase plan ready',
    bg: '#F4F1EA',
    border: '#E7E3DA',
    color: '#635D4E',
    dot: '#8C8371',
  },
  {
    status: 'In Progress',
    meta: 'Dev update posted',
    bg: 'rgba(55, 114, 207, 0.11)',
    border: 'rgba(55, 114, 207, 0.28)',
    color: '#23519B',
    dot: '#3772CF',
  },
  {
    status: 'Milestone Completed',
    meta: 'Phase 2 signed off',
    bg: 'rgba(212, 250, 232, 0.92)',
    border: 'rgba(15, 167, 110, 0.36)',
    color: '#0B7A51',
    dot: '#0FA76E',
  },
  {
    status: 'Client Review',
    meta: 'Shared on portal',
    bg: 'rgba(227, 169, 79, 0.16)',
    border: 'rgba(227, 169, 79, 0.4)',
    color: '#8A5D12',
    dot: '#E3A94F',
  },
  {
    status: 'Completed',
    meta: 'Ready for handover',
    bg: 'rgba(212, 250, 232, 0.98)',
    border: 'rgba(15, 167, 110, 0.48)',
    color: '#0B7A51',
    dot: '#0FA76E',
  },
]

const PORTAL_STEPS = [
  { pct: 42, label: 'Wireframes live', done: false },
  { pct: 74, label: 'Design approved', done: false },
  { pct: 100, label: 'Milestone verified', done: true },
]

/**
 * LivingHeroEcosystem — Subtle, continuously animated SaaS background showing:
 * Lead Generation -> Telecaller -> Sales -> Project Management -> Client Portal.
 * Renders real translucent React UI elements + organic SVG workflow curves &
 * travelling emerald particles around the left/right edges while leaving the
 * center hero text completely clear and calm.
 */
export function LivingHeroEcosystem() {
  const [leadIdx, setLeadIdx] = useState(0)
  const [projectIdx, setProjectIdx] = useState(1)
  const [portalIdx, setPortalIdx] = useState(1)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Staggered, non-synchronized timers so transitions feel organic and alive
  useEffect(() => {
    if (reducedMotion) return

    const leadTimer = setInterval(() => {
      setLeadIdx((i) => (i + 1) % LEAD_STATES.length)
    }, 2800)

    const projStart = setTimeout(() => {
      setProjectIdx((i) => (i + 1) % PROJECT_STATES.length)
    }, 900)
    const projTimer = setInterval(() => {
      setProjectIdx((i) => (i + 1) % PROJECT_STATES.length)
    }, 3400)

    const portalStart = setTimeout(() => {
      setPortalIdx((i) => (i + 1) % PORTAL_STEPS.length)
    }, 1600)
    const portalTimer = setInterval(() => {
      setPortalIdx((i) => (i + 1) % PORTAL_STEPS.length)
    }, 3800)

    return () => {
      clearInterval(leadTimer)
      clearTimeout(projStart)
      clearInterval(projTimer)
      clearTimeout(portalStart)
      clearInterval(portalTimer)
    }
  }, [reducedMotion])

  const lead = LEAD_STATES[leadIdx]
  const proj = PROJECT_STATES[projectIdx]
  const portal = PORTAL_STEPS[portalIdx]

  return (
    <div className="lhe-root" aria-hidden="true">
      {/* Organic Curved SVG Workflow Paths & Travelling Emerald Particles */}
      <svg
        className="lhe-svg"
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="lhe-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Left incoming lead flow sweeping down & gently across horizon */}
        <path
          id="lhe-flow-bottom"
          className="lhe-path-base"
          d="M -20 235 C 145 235, 195 360, 195 455 C 195 615, 420 672, 720 672 C 1020 672, 1245 612, 1245 452 C 1245 355, 1295 292, 1465 292"
        />
        <path
          className="lhe-path-soft"
          d="M -20 235 C 145 235, 195 360, 195 455 C 195 615, 420 672, 720 672 C 1020 672, 1245 612, 1245 452 C 1245 355, 1295 292, 1465 292"
        />

        {/* Secondary left branch arc */}
        <path
          id="lhe-flow-left"
          className="lhe-path-base"
          d="M -10 470 C 120 470, 180 515, 290 595 C 370 652, 495 688, 660 690"
        />

        {/* Secondary right branch arc */}
        <path
          id="lhe-flow-right"
          className="lhe-path-base"
          d="M 780 690 C 950 688, 1085 650, 1170 590 C 1260 526, 1320 492, 1460 492"
        />

        {/* Subtle glowing workflow nodes */}
        {[
          { cx: 195, cy: 455, delay: '0s' },
          { cx: 345, cy: 618, delay: '-1.5s' },
          { cx: 720, cy: 672, delay: '-2.6s' },
          { cx: 1095, cy: 616, delay: '-3.4s' },
          { cx: 1245, cy: 452, delay: '-0.9s' },
        ].map((pt, idx) => (
          <g key={idx}>
            <circle cx={pt.cx} cy={pt.cy} r="9" className="lhe-node-halo" style={{ animationDelay: pt.delay }} />
            <circle cx={pt.cx} cy={pt.cy} r="3" className="lhe-node-core" />
          </g>
        ))}

        {/* Smooth travelling green workflow particles (immediately visible on load) */}
        {!reducedMotion && (
          <>
            <circle r="3.4" fill="#18E299" filter="url(#lhe-glow)">
              <animateMotion dur="9.5s" begin="-1.6s" repeatCount="indefinite" rotate="auto">
                <mpath href="#lhe-flow-bottom" />
              </animateMotion>
            </circle>
            <circle r="2.6" fill="#0FA76E" opacity="0.85">
              <animateMotion dur="9.5s" begin="-6.3s" repeatCount="indefinite" rotate="auto">
                <mpath href="#lhe-flow-bottom" />
              </animateMotion>
            </circle>
            <circle r="2.8" fill="#18E299" filter="url(#lhe-glow)" opacity="0.88">
              <animateMotion dur="7s" begin="-2.0s" repeatCount="indefinite">
                <mpath href="#lhe-flow-left" />
              </animateMotion>
            </circle>
            <circle r="2.8" fill="#18E299" filter="url(#lhe-glow)" opacity="0.88">
              <animateMotion dur="7.4s" begin="-3.7s" repeatCount="indefinite">
                <mpath href="#lhe-flow-right" />
              </animateMotion>
            </circle>
          </>
        )}
      </svg>

      {/* Subtle center quiet radial mask so typography stays razor sharp */}
      <div className="lhe-center-quiet" />

      {/* Translucent Edge UI Cards */}
      <div className="lhe-cards-layer">
        {/* LEFT EDGE: Floating Lead Pipeline Card */}
        <div className="lhe-card lhe-lead-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="lhe-eyebrow">LD-1042</span>
            <span className="lhe-eyebrow" style={{ color: '#0FA76E' }}>PIPELINE</span>
          </div>
          <div className="lhe-card-title">Mehta Digital</div>
          <div className="lhe-card-meta">Website Redesign Inquiry</div>

          <div className="lhe-status-row">
            <span
              key={lead.status}
              className="lhe-status-chip lhe-status-fade"
              style={{
                backgroundColor: lead.bg,
                border: `1px solid ${lead.border}`,
                color: lead.color,
              }}
            >
              <span
                className={`lhe-dot ${lead.ping ? 'lhe-dot-ping' : ''}`}
                style={{ backgroundColor: lead.dot, color: lead.dot }}
              />
              {lead.status}
            </span>
            <span style={{ fontSize: '10px', color: '#8C8371' }}>{lead.meta}</span>
          </div>
        </div>

        {/* LEFT EDGE: Telecaller Activity Pill */}
        <div className="lhe-pill lhe-lead-pill">
          <PhoneCall size={13} color="#0FA76E" />
          <span>Telecaller · Follow-up saved</span>
        </div>

        {/* LEFT EDGE: Sales Handoff Pill */}
        <div className="lhe-pill lhe-handoff-pill">
          <span>Telecaller</span>
          <ArrowRight size={12} color="#8C8371" />
          <span style={{ color: '#0B7A51', fontWeight: 600 }}>BDE</span>
        </div>

        {/* RIGHT EDGE: Subtle WhatsApp Ping */}
        <div className="lhe-pill lhe-wa-pill">
          <MessageCircle size={13} color="#0FA76E" />
          <span>Portal link sent on WhatsApp</span>
        </div>

        {/* RIGHT EDGE: Floating Project Status Card */}
        <div className="lhe-card lhe-project-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="lhe-eyebrow">PRJ-2001</span>
            <span className="lhe-eyebrow" style={{ color: '#8A6337' }}>DELIVERY</span>
          </div>
          <div className="lhe-card-title">Neobank Redesign</div>
          <div className="lhe-card-meta">Phase 2 · Design System</div>

          <div className="lhe-status-row">
            <span
              key={proj.status}
              className="lhe-status-chip lhe-status-fade"
              style={{
                backgroundColor: proj.bg,
                border: `1px solid ${proj.border}`,
                color: proj.color,
              }}
            >
              <span className="lhe-dot" style={{ backgroundColor: proj.dot }} />
              {proj.status}
            </span>
          </div>
        </div>

        {/* RIGHT EDGE: Minimal Client Portal Card w/ Progress & Occasional Checkmark */}
        <div className="lhe-card lhe-portal-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div>
              <div className="lhe-eyebrow" style={{ color: '#0FA76E' }}>CLIENT PORTAL</div>
              <div className="lhe-card-title">Live Project Tracking</div>
            </div>
            <span className={`lhe-check-pop ${portal.done ? 'is-complete' : ''}`}>
              <Check size={11} strokeWidth={2.8} />
            </span>
          </div>

          <div className="lhe-progress-track">
            <div className="lhe-progress-fill" style={{ width: `${portal.pct}%` }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '7px' }}>
            <span key={portal.label} className="lhe-status-fade" style={{ fontSize: '10.5px', color: '#4F4B42', fontWeight: 500 }}>
              {portal.label}
            </span>
            <span className="lhe-eyebrow cm-tabular-nums" style={{ color: '#0B7A51', fontWeight: 600 }}>
              {portal.pct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LivingHeroEcosystem
