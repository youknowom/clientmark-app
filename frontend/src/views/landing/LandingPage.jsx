import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Cookies from 'js-cookie'
import { toast } from 'react-hot-toast'
import apiClient from '../../api/axiosClient'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import { ClientmarkCopilot } from '../../components/brand/ClientmarkCopilot'
import '../../styles/modern-landing.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ─── SVG Icons ─────────────────────────────────────────────────────────────────
const BrandLogo = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill="#FF5A36" />
    <path d="M8 10h16M8 16h11M8 22h14" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="24" cy="22" r="2.8" fill="#FF5A36" stroke="#FFFFFF" strokeWidth="1.8" />
  </svg>
)

const ArrowRightIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
)

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13.5 4L6.5 11l-4-4" />
  </svg>
)

export default function LandingPage() {
  const containerRef = useRef(null)
  const heroRef = useRef(null)

  const [scrolled, setScrolled] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('pipeline')
  const [billingCycle, setBillingCycle] = useState('annual')
  const [teamSize, setTeamSize] = useState(15)
  const [openFaq, setOpenFaq] = useState(0)

  // Interactive Pipeline Simulator Demo State
  const [simulatedLeads, setSimulatedLeads] = useState([
    { id: 1, name: 'Apex Logistics Corp', value: '$12,400', stage: 'discovery', rep: 'Priya S.', probability: '40%' },
    { id: 2, name: 'CloudScale Technologies', value: '$24,800', stage: 'telecalling', rep: 'Rohan P.', probability: '65%' },
    { id: 3, name: 'Zenith Health Systems', value: '$38,500', stage: 'proposal', rep: 'Aman K.', probability: '85%' },
    { id: 4, name: 'HyperTech AI Labs', value: '$56,000', stage: 'closed', rep: 'Sarah M.', probability: '100%' },
  ])

  // Advance deal in pipeline simulator
  const advanceLeadStage = (leadId) => {
    const stageFlow = ['discovery', 'telecalling', 'proposal', 'closed']
    setSimulatedLeads((prev) =>
      prev.map((ld) => {
        if (ld.id !== leadId) return ld
        const currentIdx = stageFlow.indexOf(ld.stage)
        const nextStage = stageFlow[(currentIdx + 1) % stageFlow.length]
        const probMap = { discovery: '40%', telecalling: '65%', proposal: '85%', closed: '100%' }
        return { ...ld, stage: nextStage, probability: probMap[nextStage] }
      })
    )
    toast.success('Deal advanced across stages! Pipeline value recalculated.', { id: 'sim-toast' })
  }

  // Instant 1-Click Sandbox Demo Login
  const handleDemoLogin = async () => {
    try {
      setDemoLoading(true)
      toast.loading('Launching Acme Agency demo sandbox...', { id: 'demo-launch' })
      const res = await apiClient.post('/tenant/demo-login')
      toast.dismiss('demo-launch')

      if (res.data?.success && res.data?.token) {
        Cookies.set('token', res.data.token, {
          expires: 7,
          sameSite: 'Lax',
          secure: window.location.protocol === 'https:',
        })
        Cookies.set('isDemoMode', 'true', {
          expires: 7,
          sameSite: 'Lax',
          secure: window.location.protocol === 'https:',
        })
        sessionStorage.setItem('isDemoMode', 'true')
        toast.success('Welcome to the Live Demo Sandbox!')
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 400)
      } else {
        toast.error(res.data?.message || 'Failed to start demo workspace.')
      }
    } catch (err) {
      toast.dismiss('demo-launch')
      toast.error(err?.response?.data?.message || 'Could not launch demo workspace.')
    } finally {
      setDemoLoading(false)
    }
  }

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Clientmark — The AI-Assisted Organization Workspace SaaS'

    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scoped GSAP Animations using official useGSAP hook
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.gsap-hero-pill', { y: 20, opacity: 0, duration: 0.5 })
        .from('.gsap-hero-h1', { y: 30, opacity: 0, duration: 0.7 }, '-=0.3')
        .from('.gsap-hero-p', { y: 20, opacity: 0, duration: 0.55 }, '-=0.35')
        .from('.gsap-hero-cta', { y: 16, opacity: 0, stagger: 0.1, duration: 0.5 }, '-=0.3')
        .from('.gsap-hero-showcase', { y: 45, opacity: 0, duration: 0.8 }, '-=0.35')

      // Subtle float oscillation on showcase highlight
      gsap.to('.gsap-float-badge', {
        y: -8,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    },
    { scope: heroRef }
  )

  // Calculations for ROI Slider
  const hoursSavedPerWeek = Math.round(teamSize * 6.5)
  const annualSavingsDollars = (teamSize * 1920).toLocaleString()
  const conversionLift = Math.min(45, Math.round(20 + teamSize * 0.4))

  return (
    <div ref={containerRef} className="cml-root">
      {/* ─── Ambient Glow Mesh Layer ─── */}
      <div className="cml-ambient-glow" />
      <div className="cml-grid-mesh" />

      {/* ─── Modern Fixed Header Navigation ─── */}
      <header className={`cml-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="cml-nav-inner">
          <Link to="/" className="cml-brand">
            <BrandLogo size={28} />
            <span className="cml-brand-name">Clientmark</span>
            <span className="cml-brand-badge">2.0 AI</span>
          </Link>

          <nav className="cml-nav-links">
            <a href="#showcase" className="cml-nav-link">Interactive Tour</a>
            <a href="#capabilities" className="cml-nav-link">Capabilities</a>
            <a href="#roi" className="cml-nav-link">ROI Calculator</a>
            <a href="#pricing" className="cml-nav-link">Pricing</a>
            <a href="#faq" className="cml-nav-link">FAQ</a>
          </nav>

          <div className="cml-nav-actions">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="cml-btn-demo"
            >
              <span className="cml-live-beacon" />
              <span>{demoLoading ? 'Launching...' : 'Live Sandbox'}</span>
            </button>
            <Link to="/login" className="cml-btn-ghost">Sign In</Link>
            <Link to="/register" className="cml-btn-primary">Get Started</Link>
          </div>
        </div>
      </header>

      {/* ─── Hero Section with High-Impact Typography ─── */}
      <section ref={heroRef} className="cml-hero">
        <div className="cml-hero-inner">
          {/* Status Pill Tag */}
          <div className="cml-pill-tag gsap-hero-pill">
            <span className="cml-live-beacon" />
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#E2E8F0' }}>
              Clientmark 2.0 Launch: AI-Assisted Organization Workspace
            </span>
          </div>

          {/* Main Display Headline with Editorial Serif Accent */}
          <h1 className="cml-h1 gsap-hero-h1">
            The AI-Assisted Customizable <br />
            <span className="cml-serif-accent cml-gradient-text">Workspace for Modern Teams</span>
          </h1>

          {/* Subheading */}
          <p className="cml-subhead gsap-hero-p" style={{ maxWidth: '780px', margin: '24px auto 0' }}>
            Clientmark adapts to how your company actually operates. Generate custom departments, dynamic
            deal pipelines, and role-based portals with our Gemini AI Setup Assistant in 60 seconds.
          </p>

          {/* Action CTAs */}
          <div className="cml-hero-cta-group gsap-hero-cta">
            <Link to="/register" className="cml-btn-primary" style={{ padding: '14px 28px', fontSize: '15.5px' }}>
              <span>Start 14-day free trial</span>
              <ArrowRightIcon />
            </Link>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="cml-btn-ghost"
              style={{ padding: '14px 26px', fontSize: '15.5px', gap: '10px' }}
            >
              <span className="cml-live-beacon" />
              <span>{demoLoading ? 'Launching...' : '⚡ Explore Live Interactive Sandbox'}</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="cml-trust-strip gsap-hero-cta">
            <div className="cml-trust-item">
              <CheckIcon />
              <span>No credit card required</span>
            </div>
            <div className="cml-trust-item">
              <CheckIcon />
              <span>Ready in 60 seconds</span>
            </div>
            <div className="cml-trust-item">
              <CheckIcon />
              <span>Complete multi-tenant data isolation</span>
            </div>
          </div>

          {/* ─── Interactive Showcase Canvas ─── */}
          <div id="showcase" className="cml-showcase gsap-hero-showcase">
            {/* Window Control Header & Tabs */}
            <div className="cml-showcase-bar">
              <div className="cml-window-dots">
                <span className="cml-window-dot red" />
                <span className="cml-window-dot yellow" />
                <span className="cml-window-dot green" />
                <span style={{ fontSize: '12px', color: '#64748B', marginLeft: '10px', fontFamily: 'var(--cm-font-mono)' }}>
                  clientmark.app/workspace/acme-agency
                </span>
              </div>

              <div className="cml-tabs">
                <button
                  type="button"
                  onClick={() => setActiveTab('pipeline')}
                  className={`cml-tab-btn ${activeTab === 'pipeline' ? 'active' : ''}`}
                >
                  <span>🎯</span> Dynamic Pipelines
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ai-blueprint')}
                  className={`cml-tab-btn ${activeTab === 'ai-blueprint' ? 'active' : ''}`}
                >
                  <span>⚡</span> AI Blueprint Engine
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('roles')}
                  className={`cml-tab-btn ${activeTab === 'roles' ? 'active' : ''}`}
                >
                  <span>🛡️</span> Role-Based Portals
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('whatsapp')}
                  className={`cml-tab-btn ${activeTab === 'whatsapp' ? 'active' : ''}`}
                >
                  <span>💬</span> WhatsApp Cloud Hub
                </button>
              </div>
            </div>

            {/* Showcase Body */}
            <div className="cml-showcase-body">
              <AnimatePresence mode="wait">
                {activeTab === 'pipeline' && (
                  <motion.div
                    key="tab-pipeline"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#FFFFFF' }}>
                          Custom Deal Pipeline: Enterprise Solutions (Live Simulator)
                        </h4>
                        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94A3B8' }}>
                          Click "Advance Deal" on any card below to simulate dynamic stage transitions and real-time revenue calculations.
                        </p>
                      </div>
                      <span className="cml-brand-badge gsap-float-badge">
                        Total Pipeline: $131,700
                      </span>
                    </div>

                    <div className="cml-pipeline-grid">
                      {/* Discovery Stage */}
                      <div className="cml-pipeline-col">
                        <div className="cml-col-header">
                          <span style={{ fontSize: '13px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                            1. Discovery
                          </span>
                          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                            {simulatedLeads.filter((l) => l.stage === 'discovery').length}
                          </span>
                        </div>
                        {simulatedLeads.filter((l) => l.stage === 'discovery').map((lead) => (
                          <div key={lead.id} className="cml-lead-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <strong style={{ fontSize: '14px', color: '#FFFFFF' }}>{lead.name}</strong>
                              <span style={{ color: '#FF5A36', fontWeight: 700, fontSize: '13px' }}>{lead.value}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94A3B8', marginTop: '10px' }}>
                              <span>Rep: {lead.rep}</span>
                              <span style={{ color: '#F59E0B' }}>Win: {lead.probability}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => advanceLeadStage(lead.id)}
                              style={{
                                marginTop: '10px',
                                width: '100%',
                                background: 'rgba(255, 90, 54, 0.15)',
                                border: '1px solid rgba(255, 90, 54, 0.3)',
                                color: '#FF5A36',
                                borderRadius: '6px',
                                padding: '5px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              👉 Move to Telecalling
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Telecalling Stage */}
                      <div className="cml-pipeline-col">
                        <div className="cml-col-header">
                          <span style={{ fontSize: '13px', fontWeight: 700, color: '#38BDF8', textTransform: 'uppercase' }}>
                            2. Telecalling
                          </span>
                          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                            {simulatedLeads.filter((l) => l.stage === 'telecalling').length}
                          </span>
                        </div>
                        {simulatedLeads.filter((l) => l.stage === 'telecalling').map((lead) => (
                          <div key={lead.id} className="cml-lead-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <strong style={{ fontSize: '14px', color: '#FFFFFF' }}>{lead.name}</strong>
                              <span style={{ color: '#FF5A36', fontWeight: 700, fontSize: '13px' }}>{lead.value}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94A3B8', marginTop: '10px' }}>
                              <span>Rep: {lead.rep}</span>
                              <span style={{ color: '#38BDF8' }}>Win: {lead.probability}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => advanceLeadStage(lead.id)}
                              style={{
                                marginTop: '10px',
                                width: '100%',
                                background: 'rgba(56, 189, 248, 0.15)',
                                border: '1px solid rgba(56, 189, 248, 0.3)',
                                color: '#38BDF8',
                                borderRadius: '6px',
                                padding: '5px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              👉 Move to Proposal
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Proposal Made Stage */}
                      <div className="cml-pipeline-col">
                        <div className="cml-col-header">
                          <span style={{ fontSize: '13px', fontWeight: 700, color: '#A78BFA', textTransform: 'uppercase' }}>
                            3. Proposal Made
                          </span>
                          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                            {simulatedLeads.filter((l) => l.stage === 'proposal').length}
                          </span>
                        </div>
                        {simulatedLeads.filter((l) => l.stage === 'proposal').map((lead) => (
                          <div key={lead.id} className="cml-lead-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <strong style={{ fontSize: '14px', color: '#FFFFFF' }}>{lead.name}</strong>
                              <span style={{ color: '#FF5A36', fontWeight: 700, fontSize: '13px' }}>{lead.value}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94A3B8', marginTop: '10px' }}>
                              <span>Rep: {lead.rep}</span>
                              <span style={{ color: '#A78BFA' }}>Win: {lead.probability}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => advanceLeadStage(lead.id)}
                              style={{
                                marginTop: '10px',
                                width: '100%',
                                background: 'rgba(167, 139, 250, 0.15)',
                                border: '1px solid rgba(167, 139, 250, 0.3)',
                                color: '#A78BFA',
                                borderRadius: '6px',
                                padding: '5px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              👉 Close as Won 🎉
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Closed Won Stage */}
                      <div className="cml-pipeline-col">
                        <div className="cml-col-header">
                          <span style={{ fontSize: '13px', fontWeight: 700, color: '#10B981', textTransform: 'uppercase' }}>
                            4. Closed Won
                          </span>
                          <span style={{ fontSize: '11px', background: 'rgba(16, 185, 129, 0.15)', color: '#10B981', padding: '2px 6px', borderRadius: '4px' }}>
                            {simulatedLeads.filter((l) => l.stage === 'closed').length}
                          </span>
                        </div>
                        {simulatedLeads.filter((l) => l.stage === 'closed').map((lead) => (
                          <div key={lead.id} className="cml-lead-card" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <strong style={{ fontSize: '14px', color: '#FFFFFF' }}>{lead.name}</strong>
                              <span style={{ color: '#10B981', fontWeight: 700, fontSize: '13px' }}>{lead.value}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94A3B8', marginTop: '10px' }}>
                              <span>Won by: {lead.rep}</span>
                              <span style={{ color: '#10B981' }}>100% Won</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => advanceLeadStage(lead.id)}
                              style={{
                                marginTop: '10px',
                                width: '100%',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                color: '#94A3B8',
                                borderRadius: '6px',
                                padding: '5px',
                                fontSize: '11.5px',
                                cursor: 'pointer',
                              }}
                            >
                              ↺ Reset Cycle
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'ai-blueprint' && (
                  <motion.div
                    key="tab-ai"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                      <span style={{ fontSize: '20px' }}>🤖</span>
                      <div>
                        <strong style={{ color: '#FFFFFF', fontSize: '16px' }}>Gemini AI Workspace Setup Blueprint</strong>
                        <p style={{ margin: 0, color: '#94A3B8', fontSize: '13px' }}>Prompt: "Performance Marketing & Creative Agency, 24 team members"</p>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ fontSize: '12px', color: '#FF5A36', fontWeight: 700, textTransform: 'uppercase' }}>4 Departments Generated</span>
                        <ul style={{ margin: '10px 0 0', paddingLeft: '18px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: '1.8' }}>
                          <li>Growth & Acquisition</li>
                          <li>Creative & Content Studio</li>
                          <li>Client Strategy & Delivery</li>
                          <li>Finance & Operations</li>
                        </ul>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ fontSize: '12px', color: '#38BDF8', fontWeight: 700, textTransform: 'uppercase' }}>6 Decoupled Custom Roles</span>
                        <ul style={{ margin: '10px 0 0', paddingLeft: '18px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: '1.8' }}>
                          <li>Performance Media Buyer</li>
                          <li>Outbound SDR Specialist</li>
                          <li>Creative Art Director</li>
                          <li>Client Success Partner</li>
                        </ul>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ fontSize: '12px', color: '#10B981', fontWeight: 700, textTransform: 'uppercase' }}>3 Tailored Pipelines</span>
                        <ul style={{ margin: '10px 0 0', paddingLeft: '18px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: '1.8' }}>
                          <li>Agency Inbound Retainers</li>
                          <li>Performance Audit Outreach</li>
                          <li>Monthly Client Handover</li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'roles' && (
                  <motion.div
                    key="tab-roles"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                      <strong style={{ color: '#FFFFFF', fontSize: '16px' }}>Dynamic Role Perspective Switcher</strong>
                      <span style={{ fontSize: '12px', color: '#94A3B8' }}>Every employee only sees what their role requires</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                      <div style={{ background: 'rgba(255,90,54,0.06)', border: '1px solid rgba(255,90,54,0.25)', borderRadius: '10px', padding: '16px' }}>
                        <span style={{ color: '#FF5A36', fontWeight: 700, fontSize: '13px' }}>👑 CEO / Admin Portal</span>
                        <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px' }}>
                          Company-wide MRR, team velocity, subscription tier, billing, and organizational RBAC controls.
                        </p>
                      </div>
                      <div style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.25)', borderRadius: '10px', padding: '16px' }}>
                        <span style={{ color: '#38BDF8', fontWeight: 700, fontSize: '13px' }}>💼 Sales Director Portal</span>
                        <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px' }}>
                          Pipeline health, SDR calling quotas, deal conversion stages, and branch revenue leaderboards.
                        </p>
                      </div>
                      <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '10px', padding: '16px' }}>
                        <span style={{ color: '#10B981', fontWeight: 700, fontSize: '13px' }}>🎧 Telecaller & SDR Portal</span>
                        <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '8px' }}>
                          Distraction-free auto-dialer, instant WhatsApp template dispatch, and one-click lead disposition.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'whatsapp' && (
                  <motion.div
                    key="tab-wa"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <span style={{ fontSize: '24px' }}>💬</span>
                      <div>
                        <strong style={{ color: '#FFFFFF', fontSize: '16px' }}>Native WhatsApp Cloud API Integration</strong>
                        <p style={{ margin: 0, color: '#94A3B8', fontSize: '13px' }}>Direct conversation logs synced into lead history with verified delivery receipts</p>
                      </div>
                    </div>
                    <div style={{ background: '#0B141A', borderRadius: '10px', padding: '16px', maxWidth: '480px', margin: '0 auto', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div style={{ background: '#005C4B', color: '#FFFFFF', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '8px' }}>
                        Hi Arjun, here is your customized proposal for CloudScale IO: clientmark.app/quote/9842. Let us know when to schedule kickoff!
                        <div style={{ textAlign: 'right', fontSize: '10px', opacity: 0.7, marginTop: '4px' }}>10:42 AM ✓✓</div>
                      </div>
                      <div style={{ background: '#202C33', color: '#FFFFFF', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', width: 'fit-content' }}>
                        Received! Reviewing with our VP now. Looks fantastic.
                        <div style={{ textAlign: 'right', fontSize: '10px', opacity: 0.7, marginTop: '4px' }}>10:45 AM</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Bento Grid of Capabilities ─── */}
      <section id="capabilities" className="cml-bento-section">
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
          <span className="cml-micro-label">Platform Architecture</span>
          <h2 className="cml-h2" style={{ marginTop: '12px' }}>
            Built for Real Organizations, <br />
            <span className="cml-serif-accent cml-gradient-text">Not Generic Spreadsheets</span>
          </h2>
          <p className="cml-subhead" style={{ marginTop: '14px' }}>
            Every company is structured differently. Clientmark adapts to your operational DNA instead of forcing you into rigid templates.
          </p>
        </div>

        <div className="cml-bento-grid">
          {/* Card 1 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box">⚡</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              AI Workspace Blueprint
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              Enter your company niche and team size. Our Gemini LLM engine generates customized departments, roles, and pipelines in under 30 seconds.
            </p>
          </div>

          {/* Card 2 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box" style={{ background: 'rgba(56, 189, 248, 0.1)', borderColor: 'rgba(56, 189, 248, 0.25)', color: '#38BDF8' }}>🎯</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Dynamic Deal Pipelines
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              Create multiple pipelines with customizable stages, win probabilities, and automated lead movement without code changes.
            </p>
          </div>

          {/* Card 3 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box" style={{ background: 'rgba(167, 139, 250, 0.1)', borderColor: 'rgba(167, 139, 250, 0.25)', color: '#A78BFA' }}>🛡️</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Decoupled Custom Roles
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              No hardcoded restrictions. Build unique roles like "Account Strategist" or "Operations Lead" with granular capabilities.
            </p>
          </div>

          {/* Card 4 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.25)', color: '#10B981' }}>🚀</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Tokenized Employee Invites
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              Invite teammates via cryptographic links. Employees set their own credentials and land directly in their assigned department portal.
            </p>
          </div>

          {/* Card 5 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box" style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.25)', color: '#F59E0B' }}>💬</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              WhatsApp CRM Integration
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              Engage prospective buyers on WhatsApp directly from lead cards with templated outreach and conversation history auditing.
            </p>
          </div>

          {/* Card 6 */}
          <div className="cml-bento-card">
            <div className="cml-card-icon-box" style={{ background: 'rgba(236, 72, 153, 0.1)', borderColor: 'rgba(236, 72, 153, 0.25)', color: '#EC4899' }}>📊</div>
            <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              Multi-Branch Telemetry
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
              360° operational visibility. Track caller activity, deal closing speed, project delivery milestones, and branch revenue in real time.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Interactive ROI Calculator ─── */}
      <section id="roi" className="cml-roi-section">
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
          <span className="cml-micro-label">Interactive Impact Model</span>
          <h2 className="cml-h2" style={{ marginTop: '12px' }}>
            Calculate Your Organization's <br />
            <span className="cml-serif-accent cml-gradient-text">Time & Capital Recovered</span>
          </h2>
          <p className="cml-subhead" style={{ marginTop: '14px' }}>
            Adjust your current team size to project the weekly hours saved and operational efficiency gained.
          </p>
        </div>

        <div className="cml-roi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '16px', fontWeight: 600, color: '#FFFFFF' }}>
              Active Organization Team Size:
            </span>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#FF5A36' }}>
              {teamSize} People
            </span>
          </div>

          <input
            type="range"
            min="5"
            max="120"
            value={teamSize}
            onChange={(e) => setTeamSize(Number(e.target.value))}
            className="cml-slider"
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '30px' }}>
            <div className="cml-roi-metric">
              <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>
                Hours Saved / Week
              </span>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#38BDF8', marginTop: '6px' }}>
                {hoursSavedPerWeek} hrs
              </div>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Recovered from manual data entry</span>
            </div>

            <div className="cml-roi-metric">
              <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>
                Annual Capital Saved
              </span>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#10B981', marginTop: '6px' }}>
                ${annualSavingsDollars}
              </div>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Operational velocity gain</span>
            </div>

            <div className="cml-roi-metric">
              <span style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>
                Deal Conversion Lift
              </span>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#FF5A36', marginTop: '6px' }}>
                +{conversionLift}%
              </div>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Faster lead response times</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pricing Matrix with Monthly / Annual Toggle ─── */}
      <section id="pricing" className="cml-pricing-section">
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
          <span className="cml-micro-label">Transparent Scalable Tiers</span>
          <h2 className="cml-h2" style={{ marginTop: '12px' }}>
            Predictable Pricing for <br />
            <span className="cml-serif-accent cml-gradient-text">Teams of Every Size</span>
          </h2>

          <div className="cml-billing-toggle">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`cml-toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`cml-toggle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
            >
              Annual Billing
              <span style={{ background: '#10B981', color: '#FFFFFF', fontSize: '10px', padding: '1px 6px', borderRadius: '9999px', fontWeight: 700 }}>
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <div className="cml-pricing-grid">
          {/* Starter */}
          <div className="cml-pricing-card">
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Starter</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '6px 0 20px' }}>For boutique agencies and new founders</p>
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFFFFF', marginBottom: '20px' }}>
              $0 <span style={{ fontSize: '14px', color: '#94A3B8', fontWeight: 400 }}>/ forever</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 3 team members</li>
              <li>✓ 100 leads / month</li>
              <li>✓ Default pipeline & stages</li>
              <li>✓ Email invitations</li>
            </ul>
            <Link to="/register" className="cml-btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
              Create Free Account
            </Link>
          </div>

          {/* Growth */}
          <div className="cml-pricing-card">
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Growth</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '6px 0 20px' }}>For scaling commercial sales teams</p>
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFFFFF', marginBottom: '20px' }}>
              {billingCycle === 'annual' ? '$15' : '$19'} <span style={{ fontSize: '14px', color: '#94A3B8', fontWeight: 400 }}>/ seat / mo</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 15 team members</li>
              <li>✓ 5,000 leads / month</li>
              <li>✓ 3 custom pipelines</li>
              <li>✓ Gemini AI Setup Assistant</li>
              <li>✓ Native WhatsApp messaging</li>
            </ul>
            <Link to="/register" className="cml-btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Professional (Popular) */}
          <div className="cml-pricing-card featured">
            <div style={{ position: 'absolute', top: '-12px', right: '20px', background: '#FF5A36', color: '#FFFFFF', fontSize: '10.5px', fontWeight: 800, padding: '2px 10px', borderRadius: '9999px', textTransform: 'uppercase' }}>
              Most Popular
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Professional</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '6px 0 20px' }}>For multi-department organizations</p>
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FF5A36', marginBottom: '20px' }}>
              {billingCycle === 'annual' ? '$39' : '$49'} <span style={{ fontSize: '14px', color: '#94A3B8', fontWeight: 400 }}>/ seat / mo</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Up to 50 team members</li>
              <li>✓ 25,000 leads / month</li>
              <li>✓ Unlimited pipelines & stages</li>
              <li>✓ Decoupled custom roles</li>
              <li>✓ Telemetry & audit logs</li>
              <li>✓ Priority 24/7 Slack support</li>
            </ul>
            <Link to="/register" className="cml-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Enterprise */}
          <div className="cml-pricing-card">
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Enterprise</h4>
            <p style={{ color: '#94A3B8', fontSize: '13px', margin: '6px 0 20px' }}>For high-volume multi-tenant enterprises</p>
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFFFFF', marginBottom: '20px' }}>
              Custom
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', color: '#E2E8F0', fontSize: '13.5px', lineHeight: 2.1, flexGrow: 1 }}>
              <li>✓ Unlimited team seats</li>
              <li>✓ Dedicated database tenancy</li>
              <li>✓ Custom webhooks & SSO</li>
              <li>✓ White-label custom domain</li>
              <li>✓ 99.99% uptime SLA</li>
            </ul>
            <a href="mailto:sales@clientmark.app" className="cml-btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
              Contact Enterprise
            </a>
          </div>
        </div>
      </section>

      {/* ─── Frequently Asked Questions ─── */}
      <section id="faq" className="cml-faq-section">
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
          <span className="cml-micro-label">Knowledge Base</span>
          <h2 className="cml-h2" style={{ marginTop: '12px' }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div className="cml-faq-container">
          {[
            {
              q: 'Can we define custom roles beyond standard Admin and Telecaller?',
              a: 'Yes, absolutely. Clientmark 2.0 fully decouples role titles from system permissions. You can create roles like "Inbound Marketing SDR", "Delivery Architect", or "Senior Account Lead", attach them to departments, and assign granular view/edit rights.',
            },
            {
              q: 'How does the AI Workspace Setup Assistant generate our organization?',
              a: 'During onboarding, you describe your industry and team structure. Our Gemini LLM engine automatically proposes recommended departments, custom roles, pipeline stages, and dashboard presets, which you can preview, adjust, or accept with one click.',
            },
            {
              q: 'Can leads and deals be transitioned dynamically across stages?',
              a: 'Yes. You can manage multiple sales and project pipelines with custom stages. Leads can be moved smoothly via the interactive Kanban board or batch transferred between team members with automatic history logging.',
            },
            {
              q: 'How are new team members invited and authenticated?',
              a: 'Administrators generate secure cryptographic invitation tokens. Employees click the link, configure their password, and immediately land in their assigned department portal with the correct permissions already applied.',
            },
            {
              q: 'Is multi-tenant data strictly isolated?',
              a: 'Yes. Every database collection, webhook, file upload, and realtime socket event is strictly scoped and guarded by tenantId compound indexing and authentication middleware.',
            },
          ].map((item, idx) => (
            <div key={idx} className={`cml-faq-item ${openFaq === idx ? 'open' : ''}`}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="cml-faq-question"
              >
                <span>{item.q}</span>
                <span style={{ fontSize: '18px', color: '#FF5A36' }}>{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <div className="cml-faq-answer">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ─── Pre-Footer High-Impact Banner ─── */}
      <section style={{ padding: '60px 24px 100px', textAlign: 'center' }}>
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(255, 90, 54, 0.12) 0%, rgba(139, 92, 246, 0.08) 100%)',
            border: '1px solid rgba(255, 90, 54, 0.3)',
            borderRadius: '24px',
            padding: '60px 30px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <h2 className="cml-h2" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)' }}>
            Ready to Build a Workspace That <br />
            <span className="cml-serif-accent cml-gradient-text">Adapts to Your Company?</span>
          </h2>
          <p className="cml-subhead" style={{ maxWidth: '640px', margin: '20px auto 36px' }}>
            Join forward-thinking agencies and commercial teams who refuse to be constrained by rigid, outdated software.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/register" className="cml-btn-primary" style={{ padding: '14px 28px', fontSize: '15.5px' }}>
              <span>Start 14-day free trial</span>
              <ArrowRightIcon />
            </Link>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="cml-btn-ghost"
              style={{ padding: '14px 26px', fontSize: '15.5px' }}
            >
              <span>{demoLoading ? 'Launching...' : '⚡ Try Interactive Sandbox Demo'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── Modern Dark Footer ─── */}
      <footer className="cml-footer">
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BrandLogo size={24} />
            <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: '15px' }}>Clientmark 2.0</span>
            <span style={{ color: '#64748B', fontSize: '13px' }}>— AI Organization Workspace SaaS</span>
          </div>

          <div style={{ display: 'flex', gap: '24px', fontSize: '13px', color: '#94A3B8' }}>
            <Link to="/login" style={{ color: 'inherit', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/register" style={{ color: 'inherit', textDecoration: 'none' }}>Start Trial</Link>
            <a href="#showcase" style={{ color: 'inherit', textDecoration: 'none' }}>Interactive Tour</a>
            <a href="#pricing" style={{ color: 'inherit', textDecoration: 'none' }}>Pricing</a>
          </div>

          <div style={{ color: '#64748B', fontSize: '12.5px' }}>
            © {new Date().getFullYear()} Clientmark Technologies. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Floating AI Copilot Widget */}
      <ClientmarkCopilot />
    </div>
  )
}
