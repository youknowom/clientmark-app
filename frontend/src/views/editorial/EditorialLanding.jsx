import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  FileText,
  FolderCheck,
  Globe,
  Lock,
  Users,
  Wand2,
} from 'lucide-react'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import MarketingNavbar from '../../components/editorial/MarketingNavbar'
import MarketingFooter from '../../components/editorial/MarketingFooter'
import FaqAccordion from '../../components/editorial/FaqAccordion'
import LivingHeroEcosystem from '../../components/editorial/LivingHeroEcosystem'
import SeoHead from '../../components/seo/SeoHead'
import {
  ORGANIZATION_SCHEMA,
  WEBSITE_SCHEMA,
  SOFTWARE_APPLICATION_SCHEMA,
} from '../../components/seo/schemas'
import '../../styles/myjobb-tokens.css'

const HOW_IT_WORKS_TABS = [
  {
    id: 'leads',
    label: '1. Leads & Queues',
    eyebrow: 'PRE-SALES CRM',
    title: 'Capture inquiries without losing context.',
    desc: 'Add leads manually or import Excel sheets within your workspace quota. Duplicate mobile checks prevent messy double-entries, and every transfer between Telecaller, BDE, and Admin is logged.',
    mockTitle: 'clientmark.app/all-lead · Default Pipeline',
  },
  {
    id: 'whatsapp',
    label: '2. WhatsApp Outreach',
    eyebrow: 'OUTBOUND MESSAGING',
    title: 'Send templates and keep a team-wide log.',
    desc: 'Store encrypted WhatsApp credentials per workspace, build reusable greeting and quote templates, send messages directly from lead rows, and review every outbound message in one searchable log.',
    mockTitle: 'clientmark.app/whatsapp-chat-record',
  },
  {
    id: 'projects',
    label: '3. Phased Delivery',
    eyebrow: 'PROJECT EXECUTION',
    title: 'Turn won clients into structured phases.',
    desc: 'Pass won lead details straight into project setup, define milestone phases with day estimates, assign your delivery team, and post rich-text progress updates with private file attachments.',
    mockTitle: 'clientmark.app/project-details · PRJ-2001',
  },
  {
    id: 'portal',
    label: '4. Client Portal',
    eyebrow: 'SIGNATURE DIFFERENTIATOR',
    title: 'End the weekly “where are we?” messages.',
    desc: 'Share an unguessable, rotatable tracking URL branded with your logo and colors. Clients verify via a 6-digit WhatsApp OTP — seeing live phase progress without ever seeing budgets or internal notes.',
    mockTitle: 'clientmark.app/project-preview/pk_live_•••',
  },
]

const ONBOARDING_ARCHETYPES = [
  {
    id: 'it',
    label: 'IT Services',
    color: '#0E3B31',
    depts: ['Engineering', 'Sales & BD', 'QA & Delivery', 'Operations'],
    roles: ['Admin', 'BDE', 'Telecaller', 'Developer'],
    note: 'Tuned for sprint-based websites, apps, and milestone handovers.',
  },
  {
    id: 'marketing',
    label: 'Marketing Agency',
    color: '#26251F',
    depts: ['Growth & SEO', 'Client Success', 'Creative Studio', 'Sales'],
    roles: ['Admin', 'Account Lead', 'Telecaller', 'Specialist'],
    note: 'Organized around monthly retainers, campaign phases, and client updates.',
  },
  {
    id: 'realestate',
    label: 'Real Estate',
    color: '#2F5C42',
    depts: ['Inbound Calling', 'Field Sales', 'Documentation', 'Management'],
    roles: ['Admin', 'Sales Closer', 'Telecaller', 'Coordinator'],
    note: 'Built for high-volume call queues, site visits, and booking handovers.',
  },
  {
    id: 'consulting',
    label: 'Consulting',
    color: '#1E293B',
    depts: ['Advisory', 'Business Dev', 'Compliance', 'Admin'],
    roles: ['Admin', 'Consultant', 'BDE', 'Analyst'],
    note: 'Keeps discovery calls, engagements, and deliverable reviews tidy.',
  },
]

const ROLE_VIEWS = [
  {
    id: 'admin',
    role: 'Admin / Owner',
    headline: 'Whole-agency command view',
    desc: 'Switch between Leads Pipeline and Project Delivery views, inspect branch counts, manage 35 permission codes, and export Excel reports.',
    metrics: [
      { label: 'Default Roles', value: '4' },
      { label: 'Permissions', value: '35' },
      { label: 'Plan Quotas', value: 'Live' },
    ],
  },
  {
    id: 'telecaller',
    role: 'Telecaller',
    headline: 'Focused calling & outreach queue',
    desc: 'Work assigned leads, log call dispositions and callback dates, send WhatsApp templates, and hand qualified prospects forward to BDEs.',
    metrics: [
      { label: 'Queue Scope', value: 'Own' },
      { label: 'Templates', value: '1-Click' },
      { label: 'Handoff', value: 'BDE' },
    ],
  },
  {
    id: 'bde',
    role: 'BDE / Closer',
    headline: 'Qualified deals to handover',
    desc: 'Review incoming qualified leads, negotiate scope, close won deals, and pass client details straight into project setup.',
    metrics: [
      { label: 'Stage View', value: 'Board' },
      { label: 'Audit Trail', value: 'Full' },
      { label: 'Conversion', value: 'Project' },
    ],
  },
  {
    id: 'developer',
    role: 'Developer',
    headline: 'Clear milestones without sales noise',
    desc: 'See only assigned projects, toggle completed phases, post rich-text progress logs with screenshots or PDFs, and track delivery status.',
    metrics: [
      { label: 'Access', value: 'Assigned' },
      { label: 'Updates', value: 'Timeline' },
      { label: 'Files', value: 'Private' },
    ],
  },
]

const ROADMAP_ITEMS = [
  { tag: 'NOW LIVE', tone: 'mint', title: 'Branded OTP Client Portal', desc: 'Rotatable preview link with agency logo, phases, and timeline updates.' },
  { tag: 'NOW LIVE', tone: 'mint', title: 'Multi-Branch RBAC & White-Label', desc: 'Dynamic favicon, custom theme colors, SMTP vault, and 35 permission codes.' },
  { tag: 'BUILDING NEXT · P0', tone: 'coral', title: '1-Click Project Templates', desc: 'Turn closed deals into auto-dated phase boards with linked ROI attribution.' },
  { tag: 'ON ROADMAP · P1', tone: 'paper', title: 'Drag-and-Drop Pipeline Builder', desc: 'Visual stage editing, deal values, and live follow-up reminder alerts.' },
]

const FAQ_ITEMS = [
  {
    q: 'What kind of teams is Clientmark actually built for?',
    a: 'Small-to-midsize digital agencies, IT shops, marketing studios, real estate teams, and consultancies (3 to 50 people) that run both lead follow-ups and milestone-based client delivery.',
  },
  {
    q: 'Do my clients need to create an account to see project progress?',
    a: 'No. You send them a unique rotatable link (/project-preview/:portalKey). They verify quickly using a 6-digit WhatsApp OTP and immediately see phases and updates branded with your agency logo.',
  },
  {
    q: 'Will clients see my project budget, developer costs, or team emails?',
    a: 'Never. The portal uses a strict whitelisted payload that strips ProjectCost, internal emails, raw phone numbers, and status history before anything leaves the server.',
  },
  {
    q: 'How does WhatsApp messaging work right now?',
    a: 'Each workspace stores encrypted WhatsApp instance credentials, creates reusable templates, sends outbound messages and portal links from leads/projects, and keeps a searchable sent log. Full two-way Meta Cloud webhooks are on our upcoming roadmap.',
  },
  {
    q: 'How much does Clientmark cost?',
    a: 'Start with a 14-day free trial (no card needed). After that, stay free for up to 3 users / 100 leads / 5 projects, or upgrade to Starter (₹999/mo), Professional (₹2,499/mo), or Enterprise (₹4,999/mo).',
  },
]

// Distinct visual UI mockup inside each of the 4 browser showcase tabs
function TabVisual({ tabId }) {
  if (tabId === 'leads') {
    const cols = [
      { title: 'New', count: '14', cards: [{ id: 'LD-1011', name: 'FinEdge Advisory', meta: 'Direct · Today' }, { id: 'LD-1015', name: 'Northstar Labs', meta: 'Excel Import' }] },
      { title: 'Telecalling', count: '08', cards: [{ id: 'LD-1004', name: 'Mehta Digital', meta: 'Priya · Callback' }, { id: 'LD-1007', name: 'Aura Clinic', meta: 'Priya · 4 PM' }] },
      { title: 'Closed Won', count: '05', highlight: true, cards: [{ id: 'LD-1012', name: 'Neobank Studio', meta: 'Ready for project' }, { id: 'LD-1009', name: 'Velvet Commerce', meta: 'Handed to PM' }] },
    ]
    return (
      <div className="mj-kanban-mini" style={{ animation: 'mj-fade-in 0.25s cubic-bezier(0.16,1,0.3,1) both' }}>
        {cols.map((col) => (
          <div key={col.title} className="mj-kanban-col" style={col.highlight ? { background: 'rgba(212,250,232,0.45)', borderColor: 'rgba(15,167,110,0.28)' } : undefined}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px 4px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 600, color: col.highlight ? '#0B7A51' : '#2E2A22' }}>{col.title}</span>
              <span className="mj-mono cm-tabular-nums" style={{ fontSize: '10px', color: '#8A857A' }}>{col.count}</span>
            </div>
            {col.cards.map((c) => (
              <div key={c.id} className="mj-kanban-card">
                <div className="mj-mono" style={{ fontSize: '9.5px', color: '#8A857A', marginBottom: '2px' }}>{c.id}</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#0D0D0D', lineHeight: 1.25 }}>{c.name}</div>
                <div style={{ fontSize: '10.5px', color: '#67635B', marginTop: '3px' }}>{c.meta}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (tabId === 'whatsapp') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', animation: 'mj-fade-in 0.25s cubic-bezier(0.16,1,0.3,1) both' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
          <span className="mj-chip-mint">Intro Greeting</span>
          <span className="mj-chip-paper">Callback Reminder</span>
          <span className="mj-chip-paper">Portal Link</span>
        </div>
        <div style={{ background: '#FAF9F6', border: '1px solid #EDE3D2', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ alignSelf: 'flex-end', maxWidth: '88%', background: '#D4FAE8', color: '#1F2A24', padding: '10px 14px', borderRadius: '14px 14px 4px 14px', fontSize: '12.5px', lineHeight: 1.48 }}>
            Hi Riya — quick reminder about our website scope call at 4:00 PM today. Happy to reschedule if needed.
            <div className="mj-mono" style={{ fontSize: '9.5px', color: '#0B7A51', marginTop: '4px', textAlign: 'right' }}>TPL-02 · Sent &amp; Logged · 2:15 PM</div>
          </div>
          <div style={{ alignSelf: 'flex-end', maxWidth: '88%', background: '#D4FAE8', color: '#1F2A24', padding: '10px 14px', borderRadius: '14px 14px 4px 14px', fontSize: '12.5px', lineHeight: 1.48 }}>
            Your live Clientmark tracking link is ready: <span className="mj-mono" style={{ fontSize: '11px' }}>clientmark.app/project-preview/pk_live_•••</span>
            <div className="mj-mono" style={{ fontSize: '9.5px', color: '#0B7A51', marginTop: '4px', textAlign: 'right' }}>PRJ-2001 · Sent by Vikram · 4:42 PM</div>
          </div>
        </div>
      </div>
    )
  }

  if (tabId === 'projects') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', animation: 'mj-fade-in 0.25s cubic-bezier(0.16,1,0.3,1) both' }}>
        {[
          { code: 'PH-01', title: 'Discovery & Wireframes', status: 'Completed', mint: true },
          { code: 'PH-02', title: 'UI Design & Prototype', status: 'Completed', mint: true },
          { code: 'PH-03', title: 'Frontend Implementation', status: 'In Progress', mint: false },
        ].map((p) => (
          <div key={p.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', borderRadius: '12px', background: '#FAF9F6', border: '1px solid #EDE3D2' }}>
            <div>
              <span className="mj-mono" style={{ fontSize: '10px', color: '#8A857A', marginRight: '8px' }}>{p.code}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0D0D0D' }}>{p.title}</span>
            </div>
            <span className={p.mint ? 'mj-chip-mint' : 'mj-chip-paper'}>{p.status}</span>
          </div>
        ))}
        <div style={{ background: '#FEFAF1', border: '1px solid #E6DBC7', borderRadius: '12px', padding: '12px 14px', fontSize: '12.5px', color: '#2E2A22' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <strong>Latest update · Arjun (Dev)</strong>
            <span className="mj-mono" style={{ fontSize: '10px', color: '#8A857A' }}>Today</span>
          </div>
          <div style={{ color: '#635D4E', marginBottom: '8px' }}>Responsive navigation and pricing layout pushed for review.</div>
          <span className="mj-chip-paper"><FileText size={11} /> review-preview.pdf</span>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#FAF9F6', border: '1px solid #EDE3D2', borderRadius: '16px', padding: '20px', animation: 'mj-fade-in 0.25s cubic-bezier(0.16,1,0.3,1) both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <div className="mj-mono" style={{ fontSize: '10px', color: '#0FA76E' }}>BRANDED CLIENT VIEW · OTP VERIFIED</div>
          <div className="mj-serif" style={{ fontSize: '21px', color: '#0D0D0D' }}>Neobank Website Redesign</div>
        </div>
        <span className="mj-chip-mint">67% Done</span>
      </div>
      <div style={{ height: '8px', borderRadius: '9999px', background: '#EDE3D2', overflow: 'hidden', marginBottom: '16px' }}>
        <div style={{ width: '67%', height: '100%', background: 'linear-gradient(90deg, #0E3B31, #18E299)', borderRadius: '9999px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #EDE3D2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px' }}>
          <div className="mj-mono" style={{ fontSize: '9.5px', color: '#0FA76E' }}>VISIBLE</div>
          <div style={{ fontWeight: 600, color: '#0D0D0D', marginTop: '2px' }}>Logo, phases &amp; updates</div>
        </div>
        <div style={{ background: 'rgba(224,94,58,0.08)', border: '1px dashed rgba(224,94,58,0.4)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px' }}>
          <div className="mj-mono" style={{ fontSize: '9.5px', color: '#A73A1D' }}>STRIPPED</div>
          <div style={{ fontWeight: 600, color: '#8A2C16', marginTop: '2px' }}>Budgets &amp; raw emails</div>
        </div>
      </div>
    </div>
  )
}

export default function EditorialLanding() {
  const [activeTab, setActiveTab] = useState(0)
  const [portalMode, setPortalMode] = useState('client')
  const [selectedArchetype, setSelectedArchetype] = useState('it')
  const [selectedRole, setSelectedRole] = useState('admin')
  const [frameSettled, setFrameSettled] = useState(false)
  const frameRef = useRef(null)

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Clientmark — Sales CRM & Client Delivery Portal for Agencies'
  }, [])

  // Purposeful one-time scroll settle on the 4-tab product browser frame
  useEffect(() => {
    const el = frameRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setFrameSettled(true)
      return
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFrameSettled(true)
          obs.disconnect()
        }
      },
      { threshold: 0.18 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const currentTab = HOW_IT_WORKS_TABS[activeTab]
  const currentArch = ONBOARDING_ARCHETYPES.find((a) => a.id === selectedArchetype) || ONBOARDING_ARCHETYPES[0]
  const currentRole = ROLE_VIEWS.find((r) => r.id === selectedRole) || ROLE_VIEWS[0]

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title="Clientmark — Agency CRM, WhatsApp Pipelines & Client Portal"
        description="Clientmark is an all-in-one CRM and project delivery platform for digital agencies. Manage leads, run telecaller workflows, send WhatsApp updates, and share an OTP-verified client portal."
        canonicalPath="/"
        schemas={[ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, SOFTWARE_APPLICATION_SCHEMA]}
      />
      <MarketingNavbar winterNavbar />

      {/* ─── 1. Hero ──────────────────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          minHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '132px 24px 82px',
          textAlign: 'center',
          overflow: 'hidden',
          backgroundColor: '#FAF9F6',
        }}
      >
        {/* Warm architectural studio grid + soft emerald/amber glow + subtle paper grain */}
        <div className="mj-studio-backdrop" aria-hidden="true">
          <div className="mj-studio-grain" />
        </div>

        {/* Living animated ecosystem behind hero edges (center kept quiet) */}
        <LivingHeroEcosystem />

        <div style={{ position: 'relative', zIndex: 3, maxWidth: '940px', width: '100%', margin: '0 auto' }}>
          <h1 className="mj-h1">
            From first inquiry to
            <br />
            <span className="mj-accent-italic">live client portal.</span>
          </h1>

          <p
            style={{
              margin: '20px auto 0',
              maxWidth: '660px',
              fontSize: 'clamp(15px, 1.55vw, 17.5px)',
              lineHeight: 1.56,
              color: '#272620',
            }}
          >
            Clientmark is an all-in-one CRM and project management platform for digital agencies.
            Manage leads, run telecaller workflows, send WhatsApp updates, track projects, and
            give clients their own branded portal — all from one workspace.
          </p>

          <div
            style={{
              marginTop: '30px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <Link to="/register" className="mj-cta-ink">
                <span>Start 14-day free trial</span>
                <ArrowRight size={16} />
              </Link>
              <a href="#portal-proof" className="mj-cta-glass" style={{ height: '52px', padding: '0 28px', background: 'rgba(255,255,255,0.9)' }}>
                <span>Preview client portal</span>
              </a>
            </div>
            <div
              className="cm-tabular-nums"
              style={{
                fontSize: '13px',
                color: '#2E2A22',
                fontWeight: 400,
                display: 'inline-flex',
                gap: '8px',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <span>No credit card</span>
              <span>·</span>
              <span>Free tier up to 3 users</span>
              <span>·</span>
              <span>AI setup in ~90 sec</span>
            </div>
          </div>

          {/* Floating Frosted 3-Pillar Pill Bar (Lead CRM · Project Management · Client Portal) */}
          <div className="mj-hero-pillars" role="navigation" aria-label="Core modules">
            <button
              type="button"
              className="mj-hero-pillar"
              onClick={() => {
                setActiveTab(0)
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <span className="mj-hero-pillar-icon"><Users size={26} strokeWidth={1.7} /></span>
              <span>
                <span className="mj-hero-pillar-title" style={{ display: 'block' }}>Lead CRM</span>
                <span className="mj-hero-pillar-sub" style={{ display: 'block' }}>Capture &amp; manage leads</span>
              </span>
            </button>

            <button
              type="button"
              className="mj-hero-pillar"
              onClick={() => {
                setActiveTab(2)
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <span className="mj-hero-pillar-icon"><FolderCheck size={26} strokeWidth={1.7} /></span>
              <span>
                <span className="mj-hero-pillar-title" style={{ display: 'block' }}>Project Management</span>
                <span className="mj-hero-pillar-sub" style={{ display: 'block' }}>Track delivery &amp; milestones</span>
              </span>
            </button>

            <button
              type="button"
              className="mj-hero-pillar"
              onClick={() => {
                document.getElementById('portal-proof')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <span className="mj-hero-pillar-icon"><Globe size={26} strokeWidth={1.7} /></span>
              <span>
                <span className="mj-hero-pillar-title" style={{ display: 'block' }}>Client Portal</span>
                <span className="mj-hero-pillar-sub" style={{ display: 'block' }}>Keep clients updated</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── 2. Interactive 4-Tab Browser Walkthrough ─────────────────────── */}
      <section id="how-it-works" className="mj-section">
        <div className="mj-inner">
          <div style={{ textAlign: 'center', marginBottom: '38px' }}>
            <div className="mj-eyebrow" style={{ marginBottom: '10px' }}>INSIDE THE ACTUAL PRODUCT</div>
            <h2 className="mj-h2">Two halves of an agency, finally connected.</h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginBottom: '26px' }}>
            {HOW_IT_WORKS_TABS.map((tab, idx) => {
              const active = idx === activeTab
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  style={{
                    height: '40px',
                    padding: '0 18px',
                    borderRadius: '9999px',
                    fontSize: '13.5px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    border: active ? '1px solid rgba(15,167,110,0.45)' : '1px solid #E7E3DA',
                    background: active ? '#D4FAE8' : '#FFFFFF',
                    color: active ? '#0B7A51' : '#67635B',
                    transition: 'all 0.2s cubic-bezier(0.16,1,0.3,1)',
                  }}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="mj-product-stage" ref={frameRef}>
            <div
              className={`mj-product-frame ${frameSettled ? 'is-settled' : ''}`}
              style={{
                background: '#FEFAF1',
                border: '1px solid #E6DBC7',
                borderRadius: '26px',
                padding: '14px',
                boxShadow: '0 24px 64px -32px rgba(46,42,34,0.22)',
              }}
            >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 14px 12px', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '7px', flexShrink: 0 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#E05E3A' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#E3A94F' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#0FA76E' }} />
              </div>
              <span
                className="mj-mono"
                style={{
                  fontSize: '11px',
                  color: '#8C8371',
                  background: '#FFFFFF',
                  border: '1px solid #EDE3D2',
                  borderRadius: '9999px',
                  padding: '4px 14px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentTab.mockTitle}
              </span>
              <span style={{ width: 42, flexShrink: 0 }} />
            </div>

            <div className="mj-browser-grid">
              <div>
                <div className="mj-eyebrow" style={{ color: '#0FA76E', marginBottom: '12px' }}>{currentTab.eyebrow}</div>
                <h3 style={{ fontSize: 'clamp(26px, 2.8vw, 36px)', lineHeight: 1.08, color: '#0D0D0D', marginBottom: '14px' }}>
                  {currentTab.title}
                </h3>
                <p style={{ fontSize: '15px', lineHeight: 1.64, color: '#67635B', marginBottom: '24px' }}>
                  {currentTab.desc}
                </p>
                <Link to="/features" className="mj-cta-glass">
                  <span>Explore all modules</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
              <TabVisual tabId={currentTab.id} />
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. Client Portal vs Internal View Proof ──────────────────────── */}
      <section
        id="portal-proof"
        className="mj-section"
        style={{ background: '#FBF6EC', borderTop: '1px solid #EDE3D2', borderBottom: '1px solid #EDE3D2' }}
      >
        <div className="mj-inner mj-split-2">
          <div>
            <div className="mj-eyebrow" style={{ color: '#2F5C42', marginBottom: '10px' }}>
              OUR STRONGEST DIFFERENTIATOR
            </div>
            <h2 className="mj-h2">
              One project. <span className="mj-accent-italic">Two safe views.</span>
            </h2>
            <p style={{ marginTop: '16px', fontSize: '15.5px', lineHeight: 1.65, color: '#635D4E' }}>
              Toggle the live card to see what your external client receives versus what your team
              manages internally. Budgets, internal emails, and cost history never leak to the
              public portal.
            </p>

            <div
              style={{
                marginTop: '24px',
                display: 'inline-flex',
                flexWrap: 'wrap',
                padding: '5px',
                borderRadius: '9999px',
                background: '#FFFFFF',
                border: '1px solid #E6DBC7',
                gap: '4px',
              }}
            >
              <button
                type="button"
                onClick={() => setPortalMode('client')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  background: portalMode === 'client' ? '#0E3B31' : 'transparent',
                  color: portalMode === 'client' ? '#F8F1DF' : '#635D4E',
                  transition: 'all 0.18s ease',
                }}
              >
                <Eye size={14} />
                <span>Client Portal View</span>
              </button>
              <button
                type="button"
                onClick={() => setPortalMode('internal')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  background: portalMode === 'internal' ? '#26251F' : 'transparent',
                  color: portalMode === 'internal' ? '#F8F1DF' : '#635D4E',
                  transition: 'all 0.18s ease',
                }}
              >
                <Lock size={14} />
                <span>Internal Team View</span>
              </button>
            </div>
          </div>

          <div className="mj-portal-card-stage">
            <div
              className={`mj-portal-card-inner ${portalMode === 'internal' ? 'is-internal' : 'is-client'}`}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E6DBC7',
                borderRadius: '24px',
                padding: '28px',
              }}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <div>
                <div className="mj-mono" style={{ fontSize: '10.5px', color: '#8A857A', marginBottom: '4px' }}>PRJ-2002 · SHOPIFY LAUNCH</div>
                <div className="mj-serif" style={{ fontSize: '25px', color: '#0D0D0D', lineHeight: 1.1 }}>Velvet Commerce Storefront</div>
              </div>
              <span className={portalMode === 'client' ? 'mj-chip-mint' : 'mj-chip-paper'}>
                {portalMode === 'client' ? 'OTP Verified' : 'Admin Only'}
              </span>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#67635B', marginBottom: '7px' }}>
                <span>Overall Progress</span>
                <span className="mj-mono cm-tabular-nums" style={{ fontWeight: 600, color: '#0FA76E' }}>2 / 3 Phases Done (67%)</span>
              </div>
              <div style={{ height: '8px', borderRadius: '9999px', background: '#F4F1EA', overflow: 'hidden' }}>
                <div style={{ width: '67%', height: '100%', borderRadius: '9999px', background: 'linear-gradient(90deg, #0E3B31, #18E299)' }} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: '12px', background: '#FAF9F6', border: '1px solid #EDE3D2', fontSize: '13.5px' }}>
                <span>Phase 1 · Brand &amp; Theme Setup</span>
                <span style={{ color: '#0FA76E', fontWeight: 600, fontSize: '12.5px' }}>Completed</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: '12px', background: '#FAF9F6', border: '1px solid #EDE3D2', fontSize: '13.5px' }}>
                <span>Phase 2 · Catalog &amp; Checkout</span>
                <span style={{ color: '#0FA76E', fontWeight: 600, fontSize: '12.5px' }}>Completed</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: '12px', background: '#FAF9F6', border: '1px solid #EDE3D2', fontSize: '13.5px' }}>
                <span>Phase 3 · QA &amp; Go-Live</span>
                <span style={{ color: '#8A6337', fontWeight: 600, fontSize: '12.5px' }}>In Progress</span>
              </div>

              <div className="mj-privacy-slot">
                {portalMode === 'internal' ? (
                  <div
                    key="internal"
                    className="mj-privacy-swap"
                    style={{ padding: '12px 14px', borderRadius: '12px', background: 'rgba(224,94,58,0.09)', border: '1px dashed rgba(224,94,58,0.45)', fontSize: '12.5px', color: '#8A2C16', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}
                  >
                    <span><strong>Internal Budget:</strong> ₹2,40,000</span>
                    <span><strong>Est.:</strong> 120 hrs · <strong>PM:</strong> Vikram</span>
                  </div>
                ) : (
                  <div
                    key="client"
                    className="mj-privacy-swap"
                    style={{ padding: '12px 14px', borderRadius: '12px', background: '#E8EFE5', fontSize: '12.5px', color: '#2F5C42', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <EyeOff size={14} style={{ flexShrink: 0 }} />
                    <span>Budgets, raw client email &amp; internal cost history are automatically hidden.</span>
                  </div>
                )}
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. Role Dashboards & AI Onboarding ───────────────────────────── */}
      <section className="mj-section">
        <div className="mj-inner mj-cards-2">
          <div className="mj-card-elev">
            <div className="mj-eyebrow" style={{ color: '#0FA76E', marginBottom: '10px' }}>ROLE-AWARE DASHBOARDS</div>
            <h3 style={{ fontSize: '30px', marginBottom: '18px', lineHeight: 1.1 }}>Every teammate opens the right view.</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
              {ROLE_VIEWS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRole(r.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '9999px',
                    fontSize: '12.5px',
                    fontWeight: 500,
                    border: selectedRole === r.id ? '1px solid #0E3B31' : '1px solid #E7E3DA',
                    background: selectedRole === r.id ? '#0E3B31' : '#FAF9F6',
                    color: selectedRole === r.id ? '#F8F1DF' : '#67635B',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {r.role}
                </button>
              ))}
            </div>
            <div style={{ background: '#FEFAF1', border: '1px solid #EDE3D2', borderRadius: '16px', padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '15.5px', color: '#0D0D0D' }}>{currentRole.headline}</div>
                <p style={{ fontSize: '13.5px', color: '#635D4E', lineHeight: 1.58, margin: '8px 0 18px' }}>{currentRole.desc}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {currentRole.metrics.map((m) => (
                  <div key={m.label} style={{ background: '#FFFFFF', border: '1px solid #EDE3D2', borderRadius: '12px', padding: '12px 8px', textAlign: 'center' }}>
                    <div className="mj-display cm-tabular-nums" style={{ fontSize: '16px', fontWeight: 700, color: '#0E3B31' }}>{m.value}</div>
                    <div style={{ fontSize: '11px', color: '#8A857A', marginTop: '2px' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mj-card-elev">
            <div className="mj-eyebrow" style={{ color: '#8A6337', marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Wand2 size={12} />
              <span>AI-ASSISTED ONBOARDING</span>
            </div>
            <h3 style={{ fontSize: '30px', marginBottom: '18px', lineHeight: 1.1 }}>Tailored to your industry in ~90s.</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
              {ONBOARDING_ARCHETYPES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedArchetype(a.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '9999px',
                    fontSize: '12.5px',
                    fontWeight: 500,
                    border: selectedArchetype === a.id ? `1px solid ${a.color}` : '1px solid #E7E3DA',
                    background: selectedArchetype === a.id ? a.color : '#FAF9F6',
                    color: selectedArchetype === a.id ? '#FFFFFF' : '#67635B',
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <div style={{ background: '#FEFAF1', border: '1px solid #EDE3D2', borderRadius: '16px', padding: '20px', flex: 1 }}>
              <p style={{ fontSize: '13.5px', color: '#635D4E', marginBottom: '16px', lineHeight: 1.58 }}>{currentArch.note}</p>
              <div className="mj-mono" style={{ fontSize: '10.5px', color: '#8A857A', marginBottom: '8px', letterSpacing: '0.08em' }}>RECOMMENDED DEPARTMENTS</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                {currentArch.depts.map((d) => <span key={d} className="mj-chip-paper">{d}</span>)}
              </div>
              <div className="mj-mono" style={{ fontSize: '10.5px', color: '#8A857A', marginBottom: '8px', letterSpacing: '0.08em' }}>DEFAULT ROLES</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {currentArch.roles.map((r) => <span key={r} className="mj-chip-mint">{r}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. Honest Live Today vs Roadmap Grid ─────────────────────────── */}
      <section style={{ padding: '0 24px 92px' }}>
        <div className="mj-inner">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginBottom: '28px' }}>
            <div>
              <div className="mj-eyebrow" style={{ marginBottom: '8px' }}>BUILDING HONESTLY</div>
              <h2 className="mj-h2">What’s live today — and what’s next.</h2>
            </div>
            <Link to="/features" className="mj-cta-glass">
              <span>Explore features</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mj-cards-4">
            {ROADMAP_ITEMS.map((item) => (
              <div key={item.title} className="mj-card-elev" style={{ padding: '24px' }}>
                <span
                  className={item.tone === 'mint' ? 'mj-chip-mint' : item.tone === 'coral' ? 'mj-chip-coral' : 'mj-chip-paper'}
                  style={{ width: 'fit-content' }}
                >
                  {item.tag}
                </span>
                <h3 style={{ fontSize: '22px', margin: '14px 0 8px', lineHeight: 1.15 }}>{item.title}</h3>
                <p style={{ fontSize: '13.5px', lineHeight: 1.58, color: '#67635B' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 7. Forest-Glass Pricing Banner ───────────────────────────────── */}
      <section style={{ padding: '0 24px 92px' }}>
        <div
          className="pp-card dk"
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            padding: '46px 40px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          <div style={{ maxWidth: '580px' }}>
            <div className="mj-eyebrow" style={{ color: '#E3A94F', marginBottom: '10px' }}>SIMPLE INR PRICING</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', lineHeight: 1.08, color: '#F8F1DF' }}>
              Free for small teams. Clear upgrades as you scale.
            </h2>
            <p style={{ marginTop: '12px', fontSize: '15px', lineHeight: 1.58, color: 'rgba(248,241,223,0.8)' }}>
              Free (₹0) · Starter (₹999/mo) · Professional (₹2,499/mo) · Enterprise (₹4,999/mo).
              Includes a 5-day grace window if a renewal ever slips.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <Link to="/pricing" className="mj-cta-emerald">
              <span>Compare plans</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/register"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: '46px',
                padding: '0 22px',
                borderRadius: '9999px',
                color: '#F8F1DF',
                border: '1px solid rgba(248,241,223,0.32)',
                fontSize: '14.5px',
                fontWeight: 500,
              }}
            >
              Start free trial
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 8. FAQ ────────────────────────────────────────────────────────── */}
      <section style={{ padding: '0 24px 96px' }}>
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '34px' }}>
            <div className="mj-eyebrow" style={{ marginBottom: '10px' }}>FAQ</div>
            <h2 className="mj-h2">Straight answers before you sign up.</h2>
          </div>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* ─── 9. Closing Studio CTA ────────────────────────────────────────── */}
      <section className="fs-cta">
        <div aria-hidden="true" className="fs-cta-bg" />
        <div aria-hidden="true" className="fs-cta-fade" />
        <div aria-hidden="true" className="mj-studio-grain" />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '680px' }}>
          <h2 className="fs-cta-heading">no more “where are we?” emails.</h2>
          <p style={{ marginTop: '14px', fontSize: '16px', color: '#3C382F' }}>
            Set up your agency workspace and share your first client portal today.
          </p>
          <div style={{ marginTop: '28px' }}>
            <Link to="/register" className="mj-cta-ink">
              <span>Create your workspace</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
