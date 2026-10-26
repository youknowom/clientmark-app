import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Cookies from 'js-cookie'
import { toast } from 'react-hot-toast'
import apiClient from '../../api/axiosClient'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import ChatbotWidget from '../../components/ChatbotWidget'
import '../sidebarCSS/landing.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ─── SVG Icons ─────────────────────────────────────────────────────────────────
const LogoMark = ({ size = 26, color = '#E05E3A' }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill={color} />
    <path d="M8 10h16M8 16h11M8 22h14" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="24" cy="22" r="2.8" fill={color} stroke="white" strokeWidth="1.6" />
  </svg>
)

const IconArrowRight = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
)

const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13.5 4L6.5 11l-4-4" />
  </svg>
)

// ─── Capability Data ─────────────────────────────────────────────────────────
const capabilities = [
  {
    icon: '⚡',
    title: 'AI Organization Blueprint',
    badge: 'New in 2.0',
    desc: 'Input your company niche and team size. Our Gemini LLM engine generates custom departments, tailored roles, and operational pipelines in under 30 seconds.',
  },
  {
    icon: '🎯',
    title: 'Tenant-Configurable Pipelines',
    badge: 'Drag & Move',
    desc: 'Create custom deal pipelines with unlimited stages, color-coded categories, and flexible progression rules. No more rigid hardcoded stage lockouts.',
  },
  {
    icon: '🛡️',
    title: 'Decoupled Roles & Permissions',
    badge: 'Enterprise Security',
    desc: 'Map atomic capabilities to any role title. Custom titles like "Outbound Lead Specialist" or "Solutions Architect" get exact, governed access.',
  },
  {
    icon: '🚀',
    title: 'Cryptographic Invitations',
    badge: 'Zero Password Sharing',
    desc: 'Invite colleagues via tokenized activation links. Employees configure their own credentials with automated department and role assignment.',
  },
  {
    icon: '💬',
    title: 'Native WhatsApp Messaging',
    badge: 'Direct CRM Chat',
    desc: 'Trigger templated quotes, deal updates, and instant follow-up reminders directly from prospect profiles with verified webhook logging.',
  },
  {
    icon: '📊',
    title: 'Cross-Branch Analytics',
    badge: 'Live Realtime',
    desc: 'Gain 360° operational visibility. Track telecaller calling volume, deal velocity, project milestone health, and revenue conversion in real time.',
  },
]

// ─── Pricing Data with Monthly vs Annual ─────────────────────────────────────
const pricingPlans = [
  {
    plan: 'Starter',
    monthlyPrice: 0,
    annualPrice: 0,
    desc: 'For boutique agencies evaluating modern workspace customization',
    features: ['3 team members', '100 leads / month', '1 default pipeline', 'Email invitations', 'Community support'],
    cta: 'Create Free Account',
    popular: false,
    solid: false,
  },
  {
    plan: 'Growth',
    monthlyPrice: 1499,
    annualPrice: 1199,
    desc: 'For active commercial teams scaling deals and delivery',
    features: ['15 team members', '5,000 leads / month', '3 custom pipelines', 'AI Setup Assistant', 'WhatsApp messaging', 'Conversion analytics'],
    cta: 'Start 14-Day Free Trial',
    popular: false,
    solid: false,
  },
  {
    plan: 'Professional',
    monthlyPrice: 2999,
    annualPrice: 2399,
    desc: 'For multi-department organizations with complex workflows',
    features: ['40 team members', '25,000 leads / month', 'Unlimited pipelines & stages', 'Custom roles & departments', 'Audit logs & telemetry', 'Priority 24/7 support'],
    cta: 'Start 14-Day Free Trial',
    popular: true,
    solid: true,
  },
  {
    plan: 'Enterprise',
    monthlyPrice: 'Custom',
    annualPrice: 'Custom',
    desc: 'For high-volume multi-tenant enterprises requiring dedicated SLAs',
    features: ['Unlimited team seats', 'Unlimited lead volume', 'Dedicated database tenancy', 'Custom webhook integrations', 'White-label custom domain', '99.99% uptime guarantee'],
    cta: 'Talk to Architecture Team',
    popular: false,
    solid: false,
  },
]

// ─── FAQs ───────────────────────────────────────────────────────────────────
const faqs = [
  {
    q: 'Can we define custom roles beyond Admin, Telecaller, and BDE?',
    a: 'Yes, absolutely. Clientmark 2.0 fully decouples roles from system permissions. You can create titles like "Inside Sales Rep", "DevOps Engineer", or "Project Director", assign them to departments, and grant granular permissions without any hardcoded switch lockouts.',
  },
  {
    q: 'How does the AI Workspace Setup Assistant work?',
    a: 'When an organization registers, our Gemini LLM assistant analyzes your industry niche, team structure, and operational requirements. It generates a complete blueprint with recommended departments, custom roles, pipeline stages, and brand themes for admin preview and one-click provisioning.',
  },
  {
    q: 'Can we customize our sales stages and deal pipelines?',
    a: 'Yes. You can configure multiple pipelines (e.g. "Enterprise Deals", "Inbound Agency Leads") with custom stage names, colors, categories, and order. Leads can be transitioned smoothly via visual Kanban board or automated endpoints.',
  },
  {
    q: 'How are new employees onboarded?',
    a: 'Administrators generate secure cryptographic invitation tokens sent via email or direct link. Employees set their own passwords, automatically joining the organization with their assigned department and role already configured.',
  },
  {
    q: 'Is tenant data isolated and safe?',
    a: 'Yes. Every database query, webhook, file upload, and realtime socket event is strictly scoped by tenantId with compound indexing and middleware authorization guards.',
  },
]

export default function LandingPage() {
  const rootRef = useRef(null)
  const navRef = useRef(null)
  const heroRef = useRef(null)

  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const [billingCycle, setBillingCycle] = useState('annual') // 'monthly' | 'annual'
  const [activeShowcaseTab, setActiveShowcaseTab] = useState('pipeline')
  const [teamSizeSlider, setTeamSizeSlider] = useState(12)
  const [expandedFaq, setExpandedFaq] = useState(0)

  // Interactive Pipeline Simulator Demo State
  const [simulatedLeads, setSimulatedLeads] = useState([
    { id: 1, name: 'Apex Logistics', value: '₹1,80,000', stage: 'new', rep: 'Priya S.' },
    { id: 2, name: 'CloudScale IO', value: '₹3,40,000', stage: 'telecalling', rep: 'Rohan P.' },
    { id: 3, name: 'Zenith Health', value: '₹5,20,000', stage: 'sales', rep: 'Aman K.' },
    { id: 4, name: 'HyperTech Labs', value: '₹7,50,000', stage: 'closed', rep: 'Sarah M.' },
  ])

  // Move simulated lead to next stage in interactive demo
  const advanceSimulatedLead = (leadId) => {
    const stageOrder = ['new', 'telecalling', 'sales', 'closed']
    setSimulatedLeads((prev) =>
      prev.map((ld) => {
        if (ld.id !== leadId) return ld
        const currentIdx = stageOrder.indexOf(ld.stage)
        const nextStage = stageOrder[(currentIdx + 1) % stageOrder.length]
        return { ...ld, stage: nextStage }
      })
    )
    toast.success('Lead stage advanced smoothly via dynamic pipeline!', { id: 'sim-toast' })
  }

  // 1-Click Sandbox Demo Login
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
        toast.error(res.data?.message || 'Failed to start demo.')
      }
    } catch (err) {
      toast.dismiss('demo-launch')
      toast.error(err?.response?.data?.message || 'Could not load demo sandbox.')
    } finally {
      setDemoLoading(false)
    }
  }

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Clientmark 2.0 — The AI-Assisted Organization Workspace SaaS'

    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // GSAP Choreographed Entrance for Hero & Floating Elements
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.gsap-hero-badge', { y: 18, opacity: 0, duration: 0.5 })
        .from('.gsap-hero-title', { y: 26, opacity: 0, duration: 0.65 }, '-=0.3')
        .from('.gsap-hero-sub', { y: 20, opacity: 0, duration: 0.55 }, '-=0.35')
        .from('.gsap-hero-cta', { y: 16, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.3')
        .from('.gsap-mock-container', { y: 40, opacity: 0, duration: 0.8 }, '-=0.35')

      // Floating badge gentle oscillation
      gsap.to('.gsap-float-1', {
        y: -10,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.to('.gsap-float-2', {
        y: 10,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.6,
      })
    },
    { scope: heroRef }
  )

  // Computed ROI calculation
  const calculatedHoursSaved = teamSizeSlider * 6.5
  const calculatedSavings = teamSizeSlider * 1800
  const calculatedLeadLift = Math.min(42, 22 + Math.floor(teamSizeSlider / 4))

  return (
    <div ref={rootRef} className="lp2-root">
      {/* ─── Ambient Glow Background ─── */}
      <div className="cm-hero-glow-bg" />

      {/* ─── Fixed Glass Navigation ─── */}
      <header ref={navRef} className={`lp2-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="lp2-nav-inner">
          <Link to="/" className="lp2-brand">
            <LogoMark size={28} />
            <span className="lp2-brand-name">Clientmark</span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#E05E3A',
                background: 'rgba(224, 94, 58, 0.12)',
                padding: '2px 8px',
                borderRadius: '9999px',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              2.0 AI
            </span>
          </Link>

          <nav className="lp2-nav-links">
            <a href="#capabilities" className="lp2-nav-link">Capabilities</a>
            <a href="#showcase" className="lp2-nav-link">Interactive Tour</a>
            <a href="#roi" className="lp2-nav-link">ROI Calculator</a>
            <a href="#pricing" className="lp2-nav-link">Pricing</a>
            <a href="#faq" className="lp2-nav-link">FAQ</a>
          </nav>

          <div className="lp2-nav-actions">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="lp2-btn-ghost"
              style={{
                borderColor: 'rgba(224, 94, 58, 0.35)',
                color: '#E05E3A',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>⚡</span> {demoLoading ? 'Launching...' : 'Live Sandbox'}
            </button>
            <Link to="/login" className="lp2-btn-ghost">Sign In</Link>
            <Link to="/register" className="lp2-btn-cta">Start Free Trial</Link>
          </div>

          <button
            className="lp2-hamburger"
            aria-label="Open mobile menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span /><span /><span />
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="lp2-mobile-menu">
            <a href="#capabilities" onClick={() => setMobileOpen(false)} className="lp2-mobile-link">Capabilities</a>
            <a href="#showcase" onClick={() => setMobileOpen(false)} className="lp2-mobile-link">Interactive Tour</a>
            <a href="#pricing" onClick={() => setMobileOpen(false)} className="lp2-mobile-link">Pricing</a>
            <a href="#faq" onClick={() => setMobileOpen(false)} className="lp2-mobile-link">FAQ</a>
            <div className="lp2-mobile-actions">
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading}
                className="lp2-btn-ghost"
                style={{ color: '#E05E3A', fontWeight: 600 }}
              >
                ⚡ Explore Live Sandbox
              </button>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="lp2-btn-ghost">Sign In</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="lp2-btn-cta">Start Free Trial</Link>
            </div>
          </div>
        )}
      </header>

      {/* ─── Hero Section with Kinetic Typography ─── */}
      <section ref={heroRef} className="lp2-hero" style={{ position: 'relative', zIndex: 10 }}>
        <div className="lp2-hero-content text-center">
          {/* Micro-badge */}
          <div className="gsap-hero-badge d-inline-flex align-items-center justify-content-center">
            <div className="lp2-hero-badge" style={{ gap: '8px' }}>
              <span className="lp2-badge-dot" style={{ backgroundColor: '#10B981' }} />
              <span>Clientmark 2.0 • AI-Assisted Organization Workspace SaaS</span>
            </div>
          </div>

          {/* Master Headline with Plus Jakarta Sans & Instrument Serif */}
          <h1 className="cm-display-heading gsap-hero-title mt-3 mb-3">
            The workspace tailored to{' '}
            <span className="cm-serif-italic cm-text-gradient-coral">how your company operates</span>,
            not the other way around.
          </h1>

          {/* Subtitle */}
          <p className="lp2-hero-sub gsap-hero-sub mx-auto" style={{ maxWidth: '780px', fontSize: '18px', lineHeight: 1.6 }}>
            Eliminate rigid, hardcoded CRMs. Clientmark combines an <strong>AI Organization Setup Assistant</strong>,
            custom departments, dynamic role permissions, and visual deal pipelines into one unified platform.
          </p>

          {/* Hero CTAs */}
          <div className="lp2-hero-actions gsap-hero-cta justify-content-center mt-4">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Link to="/register" className="lp2-btn-hero-primary d-inline-flex align-items-center gap-2">
                Launch Workspace in 2 Minutes <IconArrowRight />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading}
                className="lp2-btn-hero-ghost d-inline-flex align-items-center gap-2"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderColor: 'rgba(224, 94, 58, 0.4)',
                  color: '#111827',
                  fontWeight: 600,
                }}
              >
                <span style={{ color: '#E05E3A', fontSize: '16px' }}>⚡</span>
                {demoLoading ? 'Preparing Demo...' : 'Explore Live Sandbox'}
              </button>
            </motion.div>
          </div>

          {/* Trust Guarantees */}
          <div className="lp2-hero-trust gsap-hero-cta justify-content-center mt-3">
            <span className="lp2-trust-item">
              <span style={{ color: '#10B981' }}><IconCheck /></span> 14-day free trial
            </span>
            <span className="lp2-trust-item">
              <span style={{ color: '#10B981' }}><IconCheck /></span> No credit card required
            </span>
            <span className="lp2-trust-item">
              <span style={{ color: '#10B981' }}><IconCheck /></span> Zero code migration
            </span>
          </div>
        </div>

        {/* ─── Mock Product Visual with Floating Badges ─── */}
        <div className="lp2-hero-visual gsap-mock-container" style={{ position: 'relative' }}>
          {/* Floating Badge 1 (Top Left) */}
          <div
            className="cm-floating-badge gsap-float-1"
            style={{ top: '15%', left: '-30px', display: 'flex' }}
          >
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
            <div>
              <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>DEAL ADVANCED</div>
              <strong style={{ fontSize: '13px', color: '#111827' }}>Apex Logistics → Closed Won</strong>
            </div>
          </div>

          {/* Floating Badge 2 (Bottom Right) */}
          <div
            className="cm-floating-badge gsap-float-2"
            style={{ bottom: '15%', right: '-30px', display: 'flex' }}
          >
            <div style={{ fontSize: '18px' }}>🤖</div>
            <div>
              <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>AI SETUP ASSISTANT</div>
              <strong style={{ fontSize: '13px', color: '#111827' }}>Generated 3 Departments & 6 Roles</strong>
            </div>
          </div>

          {/* Mock Product Frame */}
          <div className="lp2-mock-wrap" style={{ position: 'relative', zIndex: 10 }}>
            <div className="lp2-mock">
              {/* Header */}
              <div className="lp2-mock-header">
                <div className="lp2-mock-logo">
                  <LogoMark size={20} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Clientmark HQ</span>
                  <span style={{ fontSize: 11, color: '#10B981', background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '2px 8px', borderRadius: 9999, fontWeight: 600 }}>
                    AI Configured
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 11, color: '#6B7280', padding: '4px 10px', background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 6 }}>
                    ⌘K Universal Search
                  </div>
                  <div style={{ width: 26, height: 26, background: '#E05E3A', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: 10, fontWeight: 700 }}>
                    A
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="lp2-mock-body">
                <div className="lp2-mock-sidebar">
                  {[
                    { name: 'Dashboard', active: true },
                    { name: 'Pipeline Stages', active: false },
                    { name: 'Departments', active: false },
                    { name: 'Custom Roles', active: false },
                    { name: 'WhatsApp Hub', active: false },
                    { name: 'Reports', active: false },
                  ].map((item) => (
                    <div key={item.name} className={`lp2-mock-nav-item ${item.active ? 'active' : ''}`}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.active ? '#E05E3A' : '#D1D5DB' }} />
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>

                <div className="lp2-mock-content">
                  <div className="lp2-mock-cards">
                    {[
                      { label: 'Active Pipeline Deals', val: '₹1.84 Cr', trend: '+24% this month', color: '#10B981' },
                      { label: 'Won Conversion Rate', val: '28.4%', trend: 'Highest this quarter', color: '#10B981' },
                      { label: 'Active Departments', val: '4 Teams', trend: 'PMO, Sales, DevOps, QA', color: '#E05E3A' },
                      { label: 'Configured Roles', val: '8 Titles', trend: 'Strictly zero lockout', color: '#6366F1' },
                    ].map((card) => (
                      <div key={card.label} className="lp2-mock-card">
                        <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 500, marginBottom: 4 }}>{card.label}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>{card.val}</div>
                        <div style={{ fontSize: 10, color: card.color, marginTop: 4, fontWeight: 600 }}>{card.trend}</div>
                      </div>
                    ))}
                  </div>

                  <div className="lp2-mock-table">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>
                        Live Deal Progression (Tenant Configured)
                      </div>
                      <div style={{ fontSize: 11, color: '#10B981', fontWeight: 600 }}>Realtime Sync Active</div>
                    </div>
                    {[
                      { name: 'Acme Global Cloud', val: '₹4,50,000', stage: 'Sales Negotiation', rep: 'Sarah C.', tag: 'sales' },
                      { name: 'Vertex Health Systems', val: '₹9,20,000', stage: 'Closed Won', rep: 'Rohan P.', tag: 'won' },
                      { name: 'Logix Mobility', val: '₹2,80,000', stage: 'Telecalling Discovery', rep: 'Priya S.', tag: 'sales' },
                    ].map((row, i) => (
                      <div key={i} className="lp2-mock-row">
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700 }}>
                          {row.name[0]}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{row.name}</div>
                          <div style={{ fontSize: 10, color: '#6B7280' }}>Value: {row.val}</div>
                        </div>
                        <div style={{ fontSize: 11, color: '#4B5563', marginRight: 16 }}>{row.rep}</div>
                        <span className={`lp2-mock-badge lp-badge-${row.tag}`}>{row.stage}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Kinetic Social Proof Metric Strip ─── */}
      <section className="lp2-social-proof">
        <div className="lp2-container">
          <div className="lp2-proof-inner">
            <div className="lp2-proof-stat">
              <div className="lp2-proof-number cm-text-gradient-coral">2,400+</div>
              <div className="lp2-proof-label">Organizations Configured</div>
            </div>
            <div className="lp2-proof-divider" />
            <div className="lp2-proof-stat">
              <div className="lp2-proof-number">₹140M+</div>
              <div className="lp2-proof-label">Pipeline Value Tracked</div>
            </div>
            <div className="lp2-proof-divider" />
            <div className="lp2-proof-stat">
              <div className="lp2-proof-number">99.98%</div>
              <div className="lp2-proof-label">Multi-Tenant Uptime SLA</div>
            </div>
            <div className="lp2-proof-divider" />
            <div className="lp2-proof-stat">
              <div className="lp2-proof-number cm-text-gradient-indigo">&lt; 30 sec</div>
              <div className="lp2-proof-label">AI Organization Setup</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Interactive Showcase Section (Tabs powered by Motion) ─── */}
      <section id="showcase" className="lp2-section" style={{ background: '#FDFDFC' }}>
        <div className="lp2-container">
          <div className="lp2-section-head text-center">
            <span className="lp2-eyebrow">Interactive Product Tour</span>
            <h2 className="lp2-section-title">See how Clientmark adapts to your business</h2>
            <p className="lp2-section-desc mx-auto" style={{ maxWidth: '640px' }}>
              Explore the four pillars that turn raw teams into organized, autonomous operational machines.
            </p>

            {/* Segmented Pill Tabs */}
            <div className="cm-interactive-tabs mt-4">
              {[
                { id: 'pipeline', label: '1. Configurable Pipelines' },
                { id: 'ai', label: '2. AI Setup Copilot' },
                { id: 'roles', label: '3. Dynamic Roles' },
                { id: 'whatsapp', label: '4. WhatsApp Hub' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveShowcaseTab(tab.id)}
                  className={`cm-tab-btn ${activeShowcaseTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Window Box */}
          <div className="mt-4 p-4 p-md-5 bg-white rounded-4 border shadow-sm">
            <AnimatePresence mode="wait">
              {activeShowcaseTab === 'pipeline' && (
                <motion.div
                  key="pipeline"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
                    <div>
                      <h4 className="fw-bold mb-1">Visual Deal Progression Simulator</h4>
                      <p className="text-muted small mb-0">
                        Click <strong>"Advance Stage"</strong> on any prospect card to test seamless transition across your stages.
                      </p>
                    </div>
                    <span className="badge bg-primary bg-opacity-10 text-primary py-2 px-3 rounded-pill fw-semibold">
                      Drag & Drop Compatible
                    </span>
                  </div>

                  <div className="row g-3">
                    {[
                      { key: 'new', name: 'New Inquiry', color: '#F3F4F6', tx: '#374151' },
                      { key: 'telecalling', name: 'Telecalling', color: '#EFF6FF', tx: '#1D4ED8' },
                      { key: 'sales', name: 'Sales Negotiation', color: '#EEF2FF', tx: '#4338CA' },
                      { key: 'closed', name: 'Closed Won', color: '#ECFDF5', tx: '#047857' },
                    ].map((col) => {
                      const colLeads = simulatedLeads.filter((l) => l.stage === col.key)
                      return (
                        <div key={col.key} className="col-12 col-md-3">
                          <div
                            style={{
                              background: '#F9FAFB',
                              borderRadius: '12px',
                              border: '1px solid #E5E7EB',
                              padding: '14px',
                              minHeight: '260px',
                            }}
                          >
                            <div
                              className="d-flex justify-content-between align-items-center mb-3 p-2 rounded"
                              style={{ background: col.color, color: col.tx }}
                            >
                              <strong style={{ fontSize: '13px' }}>{col.name}</strong>
                              <span className="badge bg-white text-dark border">{colLeads.length}</span>
                            </div>

                            {colLeads.map((ld) => (
                              <motion.div
                                key={ld.id}
                                layout
                                className="bg-white p-3 rounded-3 shadow-sm border mb-2"
                              >
                                <div className="fw-bold text-dark fs-6">{ld.name}</div>
                                <div className="text-muted small">Value: {ld.value}</div>
                                <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                                  <small className="text-muted">Rep: {ld.rep}</small>
                                  <button
                                    onClick={() => advanceSimulatedLead(ld.id)}
                                    className="btn btn-sm btn-outline-primary py-0 px-2"
                                    style={{ fontSize: '11px' }}
                                  >
                                    Advance →
                                  </button>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {activeShowcaseTab === 'ai' && (
                <motion.div
                  key="ai"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="row align-items-center g-4">
                    <div className="col-md-5">
                      <span className="badge bg-warning bg-opacity-10 text-warning border border-warning mb-2 py-1 px-3 rounded-pill fw-semibold">
                        Powered by Gemini LLM
                      </span>
                      <h4 className="fw-bold">From Company Niche to Full Architecture</h4>
                      <p className="text-muted small">
                        Never start with empty software. Input your organization profile, and our AI setup service
                        synthesizes departments, titles, atomic permission codes, and pipeline stages tailored to your business model.
                      </p>
                      <ul className="list-unstyled small text-muted">
                        <li className="mb-2">✓ Generates exact permission matrices per role</li>
                        <li className="mb-2">✓ Mandatory admin preview and edit gate</li>
                        <li className="mb-2">✓ Works 100% offline with deterministic archetypes fallback</li>
                      </ul>
                    </div>
                    <div className="col-md-7">
                      <div className="p-3 bg-dark text-white rounded-3 font-monospace small">
                        <div className="text-secondary mb-2">// Sample Generated Organization Blueprint</div>
                        <div className="text-info">{'{'}</div>
                        <div className="ps-3 text-warning">"industry": "Custom Software Engineering",</div>
                        <div className="ps-3 text-warning">"departments": [</div>
                        <div className="ps-4 text-light">{"{ \"name\": \"Engineering & DevOps\", \"code\": \"ENG\" },"}</div>
                        <div className="ps-4 text-light">{"{ \"name\": \"PMO & Delivery\", \"code\": \"PMO\" },"}</div>
                        <div className="ps-4 text-light">{"{ \"name\": \"Solutions & Sales\", \"code\": \"SALES\" }"}</div>
                        <div className="ps-3 text-warning">],</div>
                        <div className="ps-3 text-warning">"roles": [</div>
                        <div className="ps-4 text-light">{"{ \"roleName\": \"Project Manager\", \"permissions\": [\"view:project-master\", \"add:project\"] }"}</div>
                        <div className="ps-3 text-warning">]</div>
                        <div className="text-info">{'}'}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeShowcaseTab === 'roles' && (
                <motion.div
                  key="roles"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="row g-4 align-items-center">
                    <div className="col-md-6">
                      <h4 className="fw-bold mb-2">Zero Lockouts. Dynamic Role Home Screens.</h4>
                      <p className="text-muted small">
                        In legacy CRMs, renaming or adding a custom role locks users out of dashboards.
                        Clientmark’s <strong>Role Workspace Dashboard</strong> evaluates atomic permissions
                        and renders live metric cards and module launchpads for any custom role in your company.
                      </p>
                    </div>
                    <div className="col-md-6">
                      <div className="p-4 bg-light rounded-3 border">
                        <div className="d-flex align-items-center gap-3 mb-3">
                          <div className="p-2 rounded bg-primary text-white fw-bold">PM</div>
                          <div>
                            <div className="fw-bold text-dark">Custom Role: Lead Technical Architect</div>
                            <small className="text-muted">Department: Cloud Engineering</small>
                          </div>
                        </div>
                        <div className="p-2 bg-white rounded border small text-muted mb-2">
                          ✓ Permitted to view and update projects
                        </div>
                        <div className="p-2 bg-white rounded border small text-muted mb-2">
                          ✓ Permitted to view team status reports
                        </div>
                        <div className="p-2 bg-white rounded border small text-muted">
                          ⛔ Billing and payment portal hidden automatically
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeShowcaseTab === 'whatsapp' && (
                <motion.div
                  key="whatsapp"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="row g-4 align-items-center">
                    <div className="col-md-6">
                      <h4 className="fw-bold mb-2">Native WhatsApp CRM Hub</h4>
                      <p className="text-muted small">
                        Stop asking sales reps to copy-paste numbers into their personal phones.
                        Dispatch pre-approved proposal templates, payment reminders, and follow-up notices
                        with one click directly inside each lead card.
                      </p>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 bg-white rounded-3 border shadow-sm">
                        <div className="d-flex align-items-center gap-2 mb-2 text-success">
                          <strong>WhatsApp Dispatcher</strong>
                        </div>
                        <div className="p-3 bg-light rounded border text-muted small">
                          "Hello <strong>Arjun</strong>, thank you for connecting with <strong>Acme Solutions</strong>!
                          Here is your formal project proposal and scope breakdown for the cloud migration."
                        </div>
                        <div className="text-end mt-2">
                          <span className="badge bg-success">Delivered ✓✓</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── 4 Pillars Bento Grid ─── */}
      <section id="capabilities" className="lp2-section">
        <div className="lp2-container">
          <div className="lp2-section-head text-center">
            <span className="lp2-eyebrow">Platform Architecture</span>
            <h2 className="lp2-section-title">Built for customization, engineered for speed</h2>
            <p className="lp2-section-desc mx-auto" style={{ maxWidth: '640px' }}>
              Every layer of Clientmark was designed to replace hardcoded assumptions with tenant-isolated, dynamic schemas.
            </p>
          </div>

          <div className="cm-bento-grid mt-4">
            {capabilities.map((cap, i) => (
              <motion.div
                key={cap.title}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={`cm-bento-card ${i === 0 || i === 1 ? 'cm-bento-col-6' : 'cm-bento-col-4'}`}
              >
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div style={{ fontSize: '28px' }}>{cap.icon}</div>
                  <span className="badge bg-light text-secondary border font-monospace small">
                    {cap.badge}
                  </span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
                  {cap.title}
                </h3>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#4B5563', margin: 0 }}>
                  {cap.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Interactive ROI & Efficiency Calculator ─── */}
      <section id="roi" className="lp2-section">
        <div className="lp2-container">
          <div className="cm-roi-card">
            <div className="row g-4 align-items-center">
              <div className="col-lg-6">
                <span className="badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-25 py-1 px-3 rounded-pill mb-3">
                  Interactive Impact Calculator
                </span>
                <h2 className="fw-bold mb-3" style={{ fontSize: '2.2rem' }}>
                  Quantify the hours and revenue unlocked by Clientmark.
                </h2>
                <p className="text-secondary mb-4" style={{ fontSize: '15px', lineHeight: 1.6 }}>
                  Adjust the slider to your team size to estimate monthly operational hours saved
                  and revenue conversion lift.
                </p>

                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small text-secondary fw-semibold">Team Size:</span>
                    <strong className="fs-5 text-white">{teamSizeSlider} Employees</strong>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="100"
                    value={teamSizeSlider}
                    onChange={(e) => setTeamSizeSlider(Number(e.target.value))}
                    className="cm-slider"
                  />
                  <div className="d-flex justify-content-between text-secondary small mt-1">
                    <span>3 Reps</span>
                    <span>50 Reps</span>
                    <span>100+ Enterprise</span>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="row g-3">
                  <div className="col-6">
                    <div className="p-4 bg-dark bg-opacity-50 rounded-4 border border-secondary border-opacity-25 text-center">
                      <div className="text-secondary small text-uppercase fw-semibold mb-1">Hours Saved / Mo</div>
                      <div className="display-6 fw-bold text-warning">{calculatedHoursSaved}h</div>
                      <small className="text-secondary">Across team operations</small>
                    </div>
                  </div>

                  <div className="col-6">
                    <div className="p-4 bg-dark bg-opacity-50 rounded-4 border border-secondary border-opacity-25 text-center">
                      <div className="text-secondary small text-uppercase fw-semibold mb-1">Conversion Lift</div>
                      <div className="display-6 fw-bold text-success">+{calculatedLeadLift}%</div>
                      <small className="text-secondary">Via fast follow-ups</small>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="p-4 bg-dark bg-opacity-50 rounded-4 border border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="text-secondary small text-uppercase fw-semibold">Tool Consolidation Savings</div>
                        <div className="fs-4 fw-bold text-white">₹{calculatedSavings.toLocaleString()} / month</div>
                      </div>
                      <Link to="/register" className="btn btn-primary px-3 py-2 fw-semibold">
                        Unlock Savings →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Transparent Pricing Section ─── */}
      <section id="pricing" className="lp2-section">
        <div className="lp2-container">
          <div className="lp2-section-head text-center">
            <span className="lp2-eyebrow">Transparent Pricing</span>
            <h2 className="lp2-section-title">Predictable plans for growing teams</h2>
            <p className="lp2-section-desc mx-auto" style={{ maxWidth: '640px' }}>
              Zero hidden onboarding costs. Scale seamlessly as your lead velocity and team expands.
            </p>

            {/* Monthly vs Annual Toggle */}
            <div className="mt-4 d-inline-flex align-items-center gap-2">
              <div className="cm-cycle-toggle">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`cm-cycle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
                >
                  Monthly Billing
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`cm-cycle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
                >
                  Annual Billing
                </button>
              </div>
              <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 py-1 px-2 rounded-pill small fw-semibold">
                Save 20%
              </span>
            </div>
          </div>

          <div className="lp2-pricing-grid mt-4">
            {pricingPlans.map((plan) => {
              const displayPrice =
                typeof plan.monthlyPrice === 'number'
                  ? billingCycle === 'annual'
                    ? `₹${plan.annualPrice}`
                    : `₹${plan.monthlyPrice}`
                  : plan.monthlyPrice

              return (
                <motion.div
                  key={plan.plan}
                  whileHover={{ y: -4 }}
                  className={`lp2-price-card ${plan.popular ? 'popular' : ''}`}
                >
                  {plan.popular && <div className="lp2-popular-badge">Most Popular</div>}
                  <div className="lp2-plan-name">{plan.plan}</div>
                  <div className="lp2-plan-price">
                    {displayPrice}
                    {typeof plan.monthlyPrice === 'number' && (
                      <span className="lp2-plan-period">/month</span>
                    )}
                  </div>
                  <div className="lp2-plan-desc">{plan.desc}</div>
                  <hr className="lp2-divider" />
                  <ul className="lp2-plan-features">
                    {plan.features.map((f) => (
                      <li key={f}>
                        <span style={{ color: plan.popular ? '#E05E3A' : '#10B981', flexShrink: 0, marginTop: 2 }}>
                          <IconCheck />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/register"
                    className={`lp2-plan-cta ${plan.solid ? 'solid' : 'outline'}`}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Frequently Asked Questions Accordion ─── */}
      <section id="faq" className="lp2-section" style={{ background: '#FDFDFC' }}>
        <div className="lp2-container">
          <div className="lp2-section-head text-center">
            <span className="lp2-eyebrow">Clear Answers</span>
            <h2 className="lp2-section-title">Frequently Asked Questions</h2>
          </div>

          <div className="mx-auto mt-4" style={{ maxWidth: '800px' }}>
            {faqs.map((faq, idx) => (
              <div key={idx} className="cm-faq-item">
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === idx ? -1 : idx)}
                  className="cm-faq-question"
                >
                  <span>{faq.q}</span>
                  <span style={{ fontSize: '20px', color: '#E05E3A' }}>
                    {expandedFaq === idx ? '−' : '+'}
                  </span>
                </button>
                <AnimatePresence>
                  {expandedFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className="cm-faq-answer">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Dark High-Conversion CTA Banner ─── */}
      <section className="lp2-cta-section">
        <div className="lp2-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lp2-cta-inner"
          >
            <span className="lp2-eyebrow">Get Started Today</span>
            <h2 className="lp2-cta-title">
              Ready to configure your company’s<br />ideal workspace?
            </h2>
            <p className="lp2-cta-sub">
              14-day free trial. Setup takes less than 2 minutes with AI assistance.
            </p>
            <div className="lp2-cta-actions">
              <Link to="/register" className="lp2-btn-cta-primary d-inline-flex align-items-center gap-2">
                Create Free Workspace <IconArrowRight />
              </Link>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading}
                className="lp2-btn-cta-outline"
                style={{ cursor: 'pointer' }}
              >
                ⚡ {demoLoading ? 'Launching...' : 'Test Drive Demo Sandbox'}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="lp2-footer">
        <div className="lp2-container">
          <div className="lp2-footer-top">
            <div className="lp2-footer-brand">
              <Link to="/" className="lp2-brand">
                <LogoMark size={24} />
                <span className="lp2-brand-name">Clientmark</span>
              </Link>
              <p className="lp2-footer-tagline">
                AI-assisted customizable organization workspace SaaS.<br />
                clientmark.app
              </p>
            </div>

            <div className="lp2-footer-links-grid">
              <div>
                <div className="lp2-footer-col-title">Platform</div>
                <a href="#capabilities" className="lp2-footer-link">Capabilities</a>
                <a href="#showcase" className="lp2-footer-link">Interactive Tour</a>
                <a href="#roi" className="lp2-footer-link">ROI Calculator</a>
                <a href="#pricing" className="lp2-footer-link">Pricing</a>
              </div>
              <div>
                <div className="lp2-footer-col-title">Access</div>
                <Link to="/login" className="lp2-footer-link">Sign In</Link>
                <Link to="/register" className="lp2-footer-link">Create Account</Link>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="btn btn-link p-0 text-start text-decoration-none text-muted small"
                >
                  ⚡ Live Sandbox
                </button>
              </div>
            </div>
          </div>

          <div className="lp2-footer-bottom">
            <span>© {new Date().getFullYear()} Clientmark Workspace SaaS. All rights reserved.</span>
            <span>clientmark.app</span>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Chatbot */}
      <ChatbotWidget />
    </div>
  )
}
