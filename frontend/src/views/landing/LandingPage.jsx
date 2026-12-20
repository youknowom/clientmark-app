import React, { useState, useEffect, useRef, Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { toast } from 'react-hot-toast'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import '../../styles/saas-production.css'

// Sub-components
import HeroThreeBackground from './HeroThreeBackground'
import ContinuousScrollStory from './ContinuousScrollStory'
import OnboardingStepper from './OnboardingStepper'
import FeatureBentoGrid from './FeatureBentoGrid'
import TechnicalArchitectureDiagram from './TechnicalArchitectureDiagram'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ─── Precision SVG Icons (Linear/Vercel Style) ─────────────────────────────────
const BrandMark = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="7" fill="#0E1118" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" />
    <path d="M7 10h18M7 16h12M7 22h16" stroke="#FF5734" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="25" cy="16" r="2.2" fill="#FFFFFF" />
  </svg>
)

const ArrowRight = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
)

const Check = ({ size = 14, color = '#10B981' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
)

const MenuIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const CloseIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

// ─── Interactive Spotlight Card (React Bits Pattern) ──────────────────────────
const SpotlightCard = ({ children, className = '', style = {} }) => {
  const cardRef = useRef(null)
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 })
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`saas-spotlight-card ${className}`}
      style={{
        ...style,
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.25s ease',
          background: `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255, 87, 52, 0.09), transparent 70%)`,
          borderRadius: 'inherit',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  )
}

// ─── Main Landing Page Component ─────────────────────────────────────────────
export default function LandingPage() {
  const rootRef = useRef(null)
  const heroRef = useRef(null)

  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [billingCycle, setBillingCycle] = useState('annual')
  const [openFaq, setOpenFaq] = useState(0)

  // Interactive Operating Canvas State
  const [selectedRole, setSelectedRole] = useState('admin') // 'admin' | 'sales' | 'telecaller'
  const [activePipelineId, setActivePipelineId] = useState('enterprise') // 'enterprise' | 'outbound'
  const [selectedLeadDrawer, setSelectedLeadDrawer] = useState(null)

  // Realistic Lead Pipeline Data (Matches real database models)
  const [kanbanLeads, setKanbanLeads] = useState([
    {
      id: 1,
      name: 'Aether Health Inc',
      contact: 'Kavita Rao • VP Systems',
      value: '₹28,00,000',
      numericVal: 2800000,
      stage: 'discovery',
      rep: 'Priya S.',
      prob: '35%',
      lastActivity: 'WhatsApp message sent 12m ago',
      source: 'Inbound Webhook',
    },
    {
      id: 2,
      name: 'Vertex Logistics Global',
      contact: 'Marcus Vance • Operations Lead',
      value: '₹42,50,000',
      numericVal: 4250000,
      stage: 'qualification',
      rep: 'Rohan P.',
      prob: '60%',
      lastActivity: 'Discovery call completed',
      source: 'Partner Referral',
    },
    {
      id: 3,
      name: 'Synapse Data Networks',
      contact: 'Elena Chen • Head of Infra',
      value: '₹64,00,000',
      numericVal: 6400000,
      stage: 'proposal',
      rep: 'Aman K.',
      prob: '85%',
      lastActivity: 'Security review approved',
      source: 'Direct Outbound',
    },
    {
      id: 4,
      name: 'HyperScale AI Cloud',
      contact: 'David Miller • CTO',
      value: '₹85,00,000',
      numericVal: 8500000,
      stage: 'closed',
      rep: 'Sarah M.',
      prob: '100%',
      lastActivity: 'Contract countersigned',
      source: 'Enterprise RFP',
    },
  ])

  // Move a lead across stages in the realistic canvas
  const advanceLeadStage = (leadId, e) => {
    e?.stopPropagation()
    const stageFlow = ['discovery', 'qualification', 'proposal', 'closed']
    const probMap = { discovery: '35%', qualification: '60%', proposal: '85%', closed: '100%' }

    setKanbanLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead
        const currentIdx = stageFlow.indexOf(lead.stage)
        const nextIdx = (currentIdx + 1) % stageFlow.length
        const nextStage = stageFlow[nextIdx]
        return {
          ...lead,
          stage: nextStage,
          prob: probMap[nextStage],
          lastActivity: nextStage === 'closed' ? 'Contract won & handover initiated' : `Stage transferred to ${nextStage}`,
        }
      })
    )
    toast.success('Lead stage transferred. Revenue probability updated.', {
      style: { background: '#121620', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' },
    })
  }

  // Calculate live total pipeline value
  const totalPipelineValue = kanbanLeads
    .reduce((sum, item) => sum + item.numericVal, 0)
    .toLocaleString('en-IN')

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Clientmark — CRM + Project Management + Client Portal in One System'

    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // GSAP Choreographed Entrance for Hero & Product Canvas
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.gsap-hero-pill', { y: 16, opacity: 0, duration: 0.45 })
        .from('.gsap-hero-title', { y: 24, opacity: 0, duration: 0.65 }, '-=0.25')
        .from('.gsap-hero-lead', { y: 18, opacity: 0, duration: 0.55 }, '-=0.35')
        .from('.gsap-hero-actions', { y: 16, opacity: 0, duration: 0.5 }, '-=0.3')
        .from('.gsap-hero-canvas', { y: 35, opacity: 0, duration: 0.75 }, '-=0.35')
    },
    { scope: heroRef }
  )

  return (
    <div ref={rootRef} className="saas-root">
      {/* ─── Ambient Grid Texture & Top Rim Lighting ─── */}
      <div className="saas-bg-grid" />
      <div className="saas-top-light" />

      {/* ─── Fixed Header Navigation ─── */}
      <header className={`saas-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="saas-nav-inner">
          <Link to="/" className="saas-brand">
            <BrandMark size={28} />
            <span className="saas-brand-text">Clientmark</span>
            <span className="saas-brand-tag">Workspace</span>
          </Link>

          <nav className="saas-nav-links">
            <a href="#canvas" className="saas-nav-link">Operating Canvas</a>
            <a href="#story" className="saas-nav-link">Connected Story</a>
            <a href="#onboarding" className="saas-nav-link">Setup Wizard</a>
            <a href="#capabilities" className="saas-nav-link">Capabilities</a>
            <a href="#architecture" className="saas-nav-link">Architecture</a>
            <a href="#pricing" className="saas-nav-link">Pricing</a>
            <a href="#faq" className="saas-nav-link">FAQ</a>
          </nav>

          <div className="saas-nav-actions">
            <Link to="/login" className="saas-btn-ghost">Sign In</Link>
            <Link to="/register" className="saas-btn-primary">
              <span>Create Workspace</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            type="button"
            className="saas-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </header>

      {/* ─── Mobile Sheet Menu (AnimatePresence) ─── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="saas-mobile-sheet"
          >
            <div className="saas-mobile-sheet-links">
              <a href="#canvas" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Operating Canvas</a>
              <a href="#story" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Connected Story</a>
              <a href="#onboarding" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Setup Wizard</a>
              <a href="#capabilities" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Capabilities</a>
              <a href="#architecture" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Architecture</a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">Pricing</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="saas-mobile-sheet-link">FAQ</a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="saas-btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="saas-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Create Workspace
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Hero Section ─── */}
      <section ref={heroRef} className="saas-hero" style={{ position: 'relative' }}>
        {/* Subtle WebGL Connected Node 3D Background */}
        <HeroThreeBackground />

        <div className="saas-hero-container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Status Pill */}
          <div className="saas-pill gsap-hero-pill">
            <span className="saas-pulse-dot" />
            <span style={{ fontWeight: 600, color: '#E2E8F0' }}>
              The Continuous CRM, Delivery & Client Portal System
            </span>
          </div>

          {/* Headline Addressing Scattered Context */}
          <h1 className="saas-h1 gsap-hero-title">
            Stop losing client context between <br />
            <span className="saas-accent-text">sales, Slack, and spreadsheets.</span>
          </h1>

          {/* Subheading */}
          <p className="saas-lead gsap-hero-lead" style={{ maxWidth: '820px', margin: '22px auto 0' }}>
            When a lead closes, your client shouldn’t have to ask "where are we?"
            Clientmark unifies lead qualification, milestone project delivery, and external client portals in one continuous, multi-tenant workspace.
          </p>

          {/* Hero CTAs */}
          <div className="saas-hero-actions gsap-hero-actions">
            <Link to="/register" className="saas-btn-primary" style={{ padding: '13px 28px', fontSize: '15px' }}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={15} />
            </Link>
            <a href="#story" className="saas-btn-secondary" style={{ padding: '13px 24px', fontSize: '15px' }}>
              <span>Watch Connected Story ↓</span>
            </a>
          </div>

          {/* Genuine Technical Guarantees */}
          <div className="saas-hero-guarantees gsap-hero-actions">
            <div className="saas-guarantee-item">
              <Check size={13} color="#10B981" />
              <span>Multi-tenant database isolation (tenantId)</span>
            </div>
            <div className="saas-guarantee-item">
              <Check size={13} color="#10B981" />
              <span>Decoupled atomic RBAC permissions</span>
            </div>
            <div className="saas-guarantee-item">
              <Check size={13} color="#10B981" />
              <span>Native WhatsApp Cloud API webhook sync</span>
            </div>
          </div>

          {/* ─── Centerpiece: Realistic Product Operating Canvas ─── */}
          <div id="canvas" className="saas-canvas gsap-hero-canvas">
            {/* Window Chrome Header Bar */}
            <div className="saas-canvas-topbar">
              <div className="saas-window-dots">
                <span style={{ background: '#FF5F56' }} />
                <span style={{ background: '#FFBD2E' }} />
                <span style={{ background: '#27C93F' }} />
                <span style={{ color: '#475569', fontSize: '11px', fontFamily: 'var(--cm-font-mono)', marginLeft: '12px' }}>
                  clientmark.app/workspace/acme-agency
                </span>
              </div>

              {/* Dynamic Role Perspective Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Perspective:</span>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '6px', padding: '2px', border: '1px solid var(--cm-border-hairline)' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
                    style={{
                      border: 'none',
                      background: selectedRole === 'admin' ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: selectedRole === 'admin' ? '#FFFFFF' : '#94A3B8',
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    👑 Executive Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('sales')}
                    style={{
                      border: 'none',
                      background: selectedRole === 'sales' ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: selectedRole === 'sales' ? '#FFFFFF' : '#94A3B8',
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    💼 Sales Director
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('telecaller')}
                    style={{
                      border: 'none',
                      background: selectedRole === 'telecaller' ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: selectedRole === 'telecaller' ? '#FFFFFF' : '#94A3B8',
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    🎧 Outbound SDR
                  </button>
                </div>
              </div>
            </div>

            {/* Inner Operating Canvas Grid */}
            <div className="saas-canvas-layout">
              {/* Left Workspace Sidebar */}
              <div className="saas-canvas-sidebar">
                <div>
                  <div className="saas-sidebar-group-title">Organization</div>
                  <div className="saas-canvas-workspace-selector" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <span style={{ fontWeight: 600, color: '#FFFFFF' }}>Acme Agency</span>
                    <span style={{ fontSize: '10px', color: '#10B981' }}>Active</span>
                  </div>
                </div>

                <div>
                  <div className="saas-sidebar-group-title">Departments</div>
                  <div className="saas-sidebar-item active">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF5734' }} />
                    <span>Growth & Revenue</span>
                  </div>
                  <div className="saas-sidebar-item">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#38BDF8' }} />
                    <span>Client Delivery</span>
                  </div>
                  <div className="saas-sidebar-item">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8B5CF6' }} />
                    <span>Operations & Audit</span>
                  </div>
                </div>

                <div>
                  <div className="saas-sidebar-group-title">Workspaces</div>
                  <div className="saas-sidebar-item active">
                    <span>🎯 Lead Pipelines</span>
                  </div>
                  <div className="saas-sidebar-item">
                    <span>💬 WhatsApp CRM</span>
                  </div>
                  <div className="saas-sidebar-item">
                    <span>🚀 Project Deliveries</span>
                  </div>
                  {selectedRole === 'admin' && (
                    <div className="saas-sidebar-item">
                      <span>🛡️ Roles & Permissions</span>
                    </div>
                  )}
                  {selectedRole === 'admin' && (
                    <div className="saas-sidebar-item">
                      <span>📊 Cross-Branch Telemetry</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Main Canvas Workspace Board */}
              <div className="saas-canvas-main">
                {/* Pipeline Top Control Bar */}
                <div className="saas-pipeline-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="saas-h3">
                        {activePipelineId === 'enterprise' ? 'Enterprise Strategic Retainers' : 'Inbound Velocity Deals'}
                      </span>
                      <span className="saas-canvas-role-badge">
                        Live Board
                      </span>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#94A3B8' }}>
                      Interactive Pipeline Simulator • Click "Advance Stage" on any deal card to simulate progression
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'var(--cm-font-mono)' }}>
                      Total Valuation: <strong style={{ color: '#FF5734' }}>₹{totalPipelineValue}</strong>
                    </div>
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '6px', padding: '2px', border: '1px solid var(--cm-border-hairline)' }}>
                      <button
                        type="button"
                        onClick={() => setActivePipelineId('enterprise')}
                        style={{
                          border: 'none',
                          background: activePipelineId === 'enterprise' ? 'rgba(255,255,255,0.1)' : 'transparent',
                          color: activePipelineId === 'enterprise' ? '#FFFFFF' : '#94A3B8',
                          fontSize: '11px',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Enterprise Pipeline
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePipelineId('outbound')}
                        style={{
                          border: 'none',
                          background: activePipelineId === 'outbound' ? 'rgba(255,255,255,0.1)' : 'transparent',
                          color: activePipelineId === 'outbound' ? '#FFFFFF' : '#94A3B8',
                          fontSize: '11px',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Velocity Pipeline
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4-Column Real Kanban Stages */}
                <div className="saas-kanban-cols">
                  {/* Stage 1: Discovery */}
                  <div className="saas-kanban-col">
                    <div className="saas-col-title-bar">
                      <span style={{ color: '#94A3B8' }}>1. Discovery & Needs</span>
                      <span style={{ fontFamily: 'var(--cm-font-mono)', fontSize: '11px', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                        {kanbanLeads.filter((l) => l.stage === 'discovery').length}
                      </span>
                    </div>

                    {kanbanLeads.filter((l) => l.stage === 'discovery').map((lead) => (
                      <div key={lead.id} onClick={() => setSelectedLeadDrawer(lead)} className="saas-deal-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <strong style={{ fontSize: '13.5px', color: '#FFFFFF' }}>{lead.name}</strong>
                          <span style={{ color: '#FF5734', fontWeight: 700, fontSize: '12.5px' }}>{lead.value}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '6px' }}>{lead.contact}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <span>Rep: {lead.rep}</span>
                          <span style={{ color: '#F59E0B' }}>Win: {lead.prob}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => advanceLeadStage(lead.id, e)}
                          style={{
                            marginTop: '10px',
                            width: '100%',
                            background: 'rgba(255, 87, 52, 0.12)',
                            border: '1px solid rgba(255, 87, 52, 0.3)',
                            color: '#FF5734',
                            borderRadius: '4px',
                            padding: '5px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          👉 Advance to Qualification
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Stage 2: Qualification */}
                  <div className="saas-kanban-col">
                    <div className="saas-col-title-bar">
                      <span style={{ color: '#38BDF8' }}>2. Technical Qualification</span>
                      <span style={{ fontFamily: 'var(--cm-font-mono)', fontSize: '11px', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                        {kanbanLeads.filter((l) => l.stage === 'qualification').length}
                      </span>
                    </div>

                    {kanbanLeads.filter((l) => l.stage === 'qualification').map((lead) => (
                      <div key={lead.id} onClick={() => setSelectedLeadDrawer(lead)} className="saas-deal-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <strong style={{ fontSize: '13.5px', color: '#FFFFFF' }}>{lead.name}</strong>
                          <span style={{ color: '#FF5734', fontWeight: 700, fontSize: '12.5px' }}>{lead.value}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '6px' }}>{lead.contact}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <span>Rep: {lead.rep}</span>
                          <span style={{ color: '#38BDF8' }}>Win: {lead.prob}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => advanceLeadStage(lead.id, e)}
                          style={{
                            marginTop: '10px',
                            width: '100%',
                            background: 'rgba(56, 189, 248, 0.12)',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            color: '#38BDF8',
                            borderRadius: '4px',
                            padding: '5px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          👉 Advance to Proposal
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Stage 3: Proposal */}
                  <div className="saas-kanban-col">
                    <div className="saas-col-title-bar">
                      <span style={{ color: '#8B5CF6' }}>3. Proposal Presented</span>
                      <span style={{ fontFamily: 'var(--cm-font-mono)', fontSize: '11px', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                        {kanbanLeads.filter((l) => l.stage === 'proposal').length}
                      </span>
                    </div>

                    {kanbanLeads.filter((l) => l.stage === 'proposal').map((lead) => (
                      <div key={lead.id} onClick={() => setSelectedLeadDrawer(lead)} className="saas-deal-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <strong style={{ fontSize: '13.5px', color: '#FFFFFF' }}>{lead.name}</strong>
                          <span style={{ color: '#FF5734', fontWeight: 700, fontSize: '12.5px' }}>{lead.value}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '6px' }}>{lead.contact}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <span>Rep: {lead.rep}</span>
                          <span style={{ color: '#8B5CF6' }}>Win: {lead.prob}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => advanceLeadStage(lead.id, e)}
                          style={{
                            marginTop: '10px',
                            width: '100%',
                            background: 'rgba(139, 92, 246, 0.15)',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                            color: '#A78BFA',
                            borderRadius: '4px',
                            padding: '5px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          👉 Close as Won 🎉
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Stage 4: Closed Won */}
                  <div className="saas-kanban-col">
                    <div className="saas-col-title-bar">
                      <span style={{ color: '#10B981' }}>4. Closed Won</span>
                      <span style={{ fontFamily: 'var(--cm-font-mono)', fontSize: '11px', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', padding: '1px 6px', borderRadius: '4px' }}>
                        {kanbanLeads.filter((l) => l.stage === 'closed').length}
                      </span>
                    </div>

                    {kanbanLeads.filter((l) => l.stage === 'closed').map((lead) => (
                      <div key={lead.id} onClick={() => setSelectedLeadDrawer(lead)} className="saas-deal-card" style={{ borderColor: 'rgba(16, 185, 129, 0.35)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <strong style={{ fontSize: '13.5px', color: '#FFFFFF' }}>{lead.name}</strong>
                          <span style={{ color: '#10B981', fontWeight: 700, fontSize: '12.5px' }}>{lead.value}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '6px' }}>{lead.contact}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#10B981', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <span>Won by: {lead.rep}</span>
                          <span>100% Won</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => advanceLeadStage(lead.id, e)}
                          style={{
                            marginTop: '10px',
                            width: '100%',
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid var(--cm-border-hairline)',
                            color: '#94A3B8',
                            borderRadius: '4px',
                            padding: '5px',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          ↺ Reset Cycle
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lead Inspection Flyout (Clickable Detail) */}
                {selectedLeadDrawer && (
                  <div style={{ marginTop: '12px', background: '#090C12', border: '1px solid var(--cm-border-subtle)', borderRadius: '8px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '20px' }}>💬</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF' }}>
                          Active Audit for {selectedLeadDrawer.name} ({selectedLeadDrawer.value})
                        </div>
                        <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                          {selectedLeadDrawer.lastActivity} • Assigned to {selectedLeadDrawer.rep}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadDrawer(null)}
                      style={{ background: 'transparent', border: '1px solid var(--cm-border-hairline)', color: '#94A3B8', borderRadius: '4px', padding: '4px 10px', fontSize: '11.5px', cursor: 'pointer' }}
                    >
                      Close Inspector
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SHOWPIECE: Continuous Pinned GSAP Scroll Story (Lead -> Project -> Portal) ─── */}
      <section id="story">
        <ContinuousScrollStory />
      </section>

      {/* ─── ONBOARDING: Interactive 3-Step Setup Wizard ─── */}
      <section id="onboarding" className="saas-section" style={{ background: '#05070A', borderTop: '1px solid var(--cm-border-hairline)', borderBottom: '1px solid var(--cm-border-hairline)' }}>
        <OnboardingStepper />
      </section>

      {/* ─── CAPABILITIES: Asymmetric Bento Grid with Live Mini-UIs ─── */}
      <section id="capabilities" className="saas-section">
        <FeatureBentoGrid />
      </section>

      {/* ─── ARCHITECTURE: Verified Multi-Tenant Security & Isolation ─── */}
      <section id="architecture" className="saas-section" style={{ background: '#05070A', borderTop: '1px solid var(--cm-border-hairline)', borderBottom: '1px solid var(--cm-border-hairline)' }}>
        <TechnicalArchitectureDiagram />
      </section>

      {/* ─── PRICING: Transparent Stripe Plans (Matching Seed Database) ─── */}
      <section id="pricing" className="saas-section">
        <div className="saas-section-header">
          <span className="saas-micro-badge">Verified Stripe Database Plans</span>
          <h2 className="saas-h2" style={{ marginTop: '10px' }}>
            Transparent Pricing Built for Growing Agencies
          </h2>
          <p className="saas-lead" style={{ marginTop: '14px' }}>
            Directly mapped to real billing tiers. No hidden charges or per-contact micro-fees.
          </p>

          <div style={{ marginTop: '24px', display: 'inline-flex', background: 'rgba(255,255,255,0.04)', padding: '4px', borderRadius: '8px', border: '1px solid var(--cm-border-hairline)' }}>
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              style={{
                border: 'none',
                background: billingCycle === 'monthly' ? '#FF5734' : 'transparent',
                color: billingCycle === 'monthly' ? '#FFFFFF' : '#94A3B8',
                fontSize: '13px',
                fontWeight: 600,
                padding: '6px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              style={{
                border: 'none',
                background: billingCycle === 'annual' ? '#FF5734' : 'transparent',
                color: billingCycle === 'annual' ? '#FFFFFF' : '#94A3B8',
                fontSize: '13px',
                fontWeight: 600,
                padding: '6px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              Annual Billing
              <span style={{ fontSize: '10px', background: '#10B981', color: '#FFFFFF', padding: '1px 6px', borderRadius: '9999px', fontWeight: 700 }}>
                2 Months Free
              </span>
            </button>
          </div>
        </div>

        <div className="saas-pricing-grid">
          {/* Free Tier */}
          <div className="saas-price-card">
            <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Free</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '4px 0 18px' }}>For small teams and agency evaluation</p>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#FFFFFF', marginBottom: '18px' }}>
              ₹0 <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 400 }}>/ forever</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', color: '#CBD5E1', fontSize: '13px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 3 team members</li>
              <li>✓ Up to 100 leads</li>
              <li>✓ 1 branch location</li>
              <li>✓ Up to 5 active projects</li>
              <li>✓ Standard email support</li>
            </ul>
            <Link to="/register" className="saas-btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Create Account
            </Link>
          </div>

          {/* Starter Tier */}
          <div className="saas-price-card">
            <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Starter</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '4px 0 18px' }}>For active agencies closing deals and executing projects</p>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#FFFFFF', marginBottom: '18px' }}>
              {billingCycle === 'annual' ? '₹9,990' : '₹999'} <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 400 }}>{billingCycle === 'annual' ? '/ year' : '/ month'}</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', color: '#CBD5E1', fontSize: '13px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 10 team members</li>
              <li>✓ Up to 1,000 leads</li>
              <li>✓ 2 branch locations</li>
              <li>✓ Up to 20 active projects</li>
              <li>✓ WhatsApp notifications & client OTP</li>
              <li>✓ Export & performance reports</li>
            </ul>
            <Link to="/register" className="saas-btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Professional Tier (Most Popular) */}
          <div className="saas-price-card featured">
            <div style={{ position: 'absolute', top: '-11px', right: '16px', background: '#FF5734', color: '#FFFFFF', fontSize: '10px', fontWeight: 800, padding: '2px 9px', borderRadius: '4px', textTransform: 'uppercase' }}>
              Most Popular
            </div>
            <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Professional</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '4px 0 18px' }}>For established agencies scaling multiple sales & dev teams</p>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#FF5734', marginBottom: '18px' }}>
              {billingCycle === 'annual' ? '₹24,990' : '₹2,499'} <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 400 }}>{billingCycle === 'annual' ? '/ year' : '/ month'}</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', color: '#CBD5E1', fontSize: '13px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 25 team members</li>
              <li>✓ Up to 10,000 leads</li>
              <li>✓ 5 branch locations</li>
              <li>✓ Up to 100 active projects</li>
              <li>✓ Full WhatsApp integration & templates</li>
              <li>✓ Advanced reports & performance analytics</li>
              <li>✓ API access & webhooks</li>
              <li>✓ Priority customer support</li>
            </ul>
            <Link to="/register" className="saas-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Enterprise Tier */}
          <div className="saas-price-card">
            <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Enterprise</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '4px 0 18px' }}>For large firms requiring unlimited scale and custom pipelines</p>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#FFFFFF', marginBottom: '18px' }}>
              {billingCycle === 'annual' ? '₹49,990' : '₹4,999'} <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 400 }}>{billingCycle === 'annual' ? '/ year' : '/ month'}</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', color: '#CBD5E1', fontSize: '13px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Unlimited team members</li>
              <li>✓ Unlimited leads & pipelines</li>
              <li>✓ Unlimited branch locations</li>
              <li>✓ Unlimited active projects</li>
              <li>✓ Dedicated tenant shard & white-label domain</li>
              <li>✓ Custom webhooks & SSO integration</li>
              <li>✓ 99.99% uptime SLA</li>
            </ul>
            <Link to="/register" className="saas-btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Architectural FAQs ─── */}
      <section id="faq" className="saas-section" style={{ background: '#05070A', borderTop: '1px solid var(--cm-border-hairline)' }}>
        <div className="saas-section-header">
          <span className="saas-micro-badge">System Architecture & Inquiries</span>
          <h2 className="saas-h2" style={{ marginTop: '10px' }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div className="saas-faq-list">
          {[
            {
              q: 'How does Clientmark bridge the gap between sales and project delivery?',
              a: 'In typical setups, sales closes a client in a CRM and manually forwards notes over Slack or email to delivery leads. In Clientmark, closing a deal card automatically instantiates the project milestone board and generates the authenticated client preview portal without re-entering data.',
            },
            {
              q: 'How does Clientmark isolate multi-tenant data?',
              a: 'Every database query, REST endpoint, file upload, and realtime WebSocket event is strictly scoped with compound indexing on tenantId. Cross-tenant access is deterministically blocked at both the database and middleware layers.',
            },
            {
              q: 'Can we define custom roles beyond standard sales reps?',
              a: 'Yes. You can create titles like "Outbound SDR Specialist", "Lead Architect", or "Billing Coordinator", map them into departments, and assign granular view, edit, transfer, or billing entitlements without any code modifications.',
            },
            {
              q: 'How does the native WhatsApp Cloud integration work?',
              a: 'Clientmark connects directly to the WhatsApp Business Cloud API. Messages, templated quotes, and status receipts are automatically audited into each prospect’s lead history, providing full conversational transparency across team members.',
            },
            {
              q: 'Do external clients need to register an account to view project progress?',
              a: 'No. Each project generates a cryptographically hashed, single-tenant preview link (e.g. /project-preview/:token). Clients click the link to see approved milestones, delivery files, and progress bars without creating third-party passwords.',
            },
          ].map((item, idx) => (
            <div key={idx} className={`saas-faq-item ${openFaq === idx ? 'open' : ''}`}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="saas-faq-header"
              >
                <span>{item.q}</span>
                <span style={{ fontSize: '18px', color: '#FF5734' }}>{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <div className="saas-faq-body">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ─── Final Conversion Action Banner ─── */}
      <section style={{ padding: '60px 24px 100px', textAlign: 'center' }}>
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            background: 'linear-gradient(180deg, #10141D 0%, #0B0E14 100%)',
            border: '1px solid var(--cm-border-subtle)',
            borderRadius: '16px',
            padding: '56px 28px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '400px',
              height: '250px',
              background: 'radial-gradient(circle, rgba(255, 87, 52, 0.15) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <h2 className="saas-h2" style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', position: 'relative', zIndex: 1 }}>
            Ready to unify sales, delivery, and client visibility <br />
            <span className="saas-accent-text">in one continuous system?</span>
          </h2>
          <p className="saas-lead" style={{ maxWidth: '640px', margin: '18px auto 32px', position: 'relative', zIndex: 1 }}>
            Set up custom departments, dynamic deal pipelines, and role-governed workspaces in under 2 minutes.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
            <Link to="/register" className="saas-btn-primary" style={{ padding: '13px 28px', fontSize: '15px' }}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/login" className="saas-btn-secondary" style={{ padding: '13px 24px', fontSize: '15px' }}>
              <span>Sign in to Workspace</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Production Footer ─── */}
      <footer className="saas-footer">
        <div className="saas-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BrandMark size={22} />
            <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: '14px' }}>Clientmark</span>
            <span style={{ color: '#64748B', fontSize: '12.5px' }}>— Multi-Tenant Organization Workspace SaaS</span>
          </div>

          <div className="saas-status-badge">
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
            <span>All Systems Operational (Tenant Shards Healthy)</span>
          </div>

          <div style={{ display: 'flex', gap: '22px', fontSize: '13px' }}>
            <Link to="/login" style={{ color: 'inherit', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/register" style={{ color: 'inherit', textDecoration: 'none' }}>Start Trial</Link>
            <a href="#canvas" style={{ color: 'inherit', textDecoration: 'none' }}>Operating Canvas</a>
            <a href="#story" style={{ color: 'inherit', textDecoration: 'none' }}>Connected Story</a>
            <a href="#pricing" style={{ color: 'inherit', textDecoration: 'none' }}>Pricing</a>
          </div>
        </div>

        <div style={{ maxWidth: '1240px', margin: '24px auto 0', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#475569', flexWrap: 'wrap', gap: '12px' }}>
          <div>© {new Date().getFullYear()} Clientmark Technologies Inc. All rights reserved.</div>
          <div>Multi-tenant compound indexing • Decoupled RBAC • WhatsApp Business Cloud</div>
        </div>
      </footer>
    </div>
  )
}
