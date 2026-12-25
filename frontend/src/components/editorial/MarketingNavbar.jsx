import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import ClientmarkLogo from './ClientmarkLogo'
import NavbarWinterVignette from './NavbarWinterVignette'

const LiveFeatureIcon = ({ kind }) => {
  switch (kind) {
    case 'kanban':
      return (
        <svg className="mj-live-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" opacity="0.35" />
          <line x1="8" y1="7" x2="8" y2="15" className="mj-k-1" />
          <line x1="12" y1="7" x2="12" y2="12" className="mj-k-2" />
          <line x1="16" y1="7" x2="16" y2="17" className="mj-k-3" />
        </svg>
      )
    case 'whatsapp':
      return (
        <svg className="mj-live-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          <circle cx="9" cy="12" r="0.9" fill="currentColor" stroke="none" className="mj-d-1" />
          <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" className="mj-d-2" />
          <circle cx="15" cy="12" r="0.9" fill="currentColor" stroke="none" className="mj-d-3" />
        </svg>
      )
    case 'projects':
      return (
        <svg className="mj-live-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
          <line x1="8" y1="12" x2="16" y2="12" className="mj-f-line" />
          <line x1="8" y1="15.5" x2="13.5" y2="15.5" className="mj-f-line" />
        </svg>
      )
    case 'portal':
      return (
        <svg className="mj-live-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <g className="mj-eye-group">
            <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
            <circle cx="12" cy="12" r="2.8" />
          </g>
        </svg>
      )
    case 'reports':
    default:
      return (
        <svg className="mj-live-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" opacity="0.4" />
          <line x1="8" y1="17" x2="8" y2="13" className="mj-c-1" />
          <line x1="13" y1="17" x2="13" y2="9" className="mj-c-2" />
          <line x1="18" y1="17" x2="18" y2="6" className="mj-c-3" />
        </svg>
      )
  }
}

const FEATURE_LINKS = [
  {
    to: '/features#pipelines',
    title: 'Lead Pipelines',
    desc: 'Track inquiries from first call through won deal with clear stage history.',
    kind: 'kanban',
  },
  {
    to: '/features#whatsapp',
    title: 'WhatsApp Outreach',
    desc: 'Send approved templates and keep every client message logged inside one hub.',
    kind: 'whatsapp',
  },
  {
    to: '/features#projects',
    title: 'Project Delivery',
    desc: 'Turn closed deals into structured phases with developer updates and files.',
    kind: 'projects',
  },
  {
    to: '/features#portal',
    title: 'Client Portal Preview',
    desc: 'Share a clean, OTP-protected tracking link so clients always know status.',
    kind: 'portal',
  },
  {
    to: '/features#reports',
    title: 'Reports & Team RBAC',
    desc: 'Monitor telecallers, BDEs, project budgets, and branch permissions cleanly.',
    kind: 'reports',
  },
]

export function MarketingNavbar({ winterNavbar = false }) {
  const { pathname } = useLocation()
  const isHome = pathname === '/' || pathname === '/editorial-landing'
  const [scrolled, setScrolled] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setMegaOpen(false)
  }, [pathname])

  const openMega = () => {
    clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }

  const scheduleCloseMega = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160)
  }

  return (
    <div className="mj-nav-wrap">
      <nav
        aria-label="Primary"
        className={`mj-nav-pill ${winterNavbar ? 'is-winter-night' : ''} ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      >
        {/* Live Winter Night Scene & Snowfall strictly inside the navbar */}
        {winterNavbar && !mobileOpen && !scrolled && <NavbarWinterVignette />}

        {/* Top Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: '16px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            <ClientmarkLogo size={26} light={winterNavbar} festive={winterNavbar} />
          </Link>

          {/* Desktop Center Links */}
          <div className="mj-desktop-only" style={{ gap: '4px' }}>
            <div
              style={{ position: 'relative' }}
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                className={`mj-nav-link ${pathname.startsWith('/features') ? 'active' : ''}`}
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((v) => !v)}
              >
                <span>Features</span>
                <ChevronDown
                  size={15}
                  style={{
                    transform: megaOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.18s ease',
                  }}
                />
              </button>

              {megaOpen && (
                <div className="mj-mega-wrap">
                <div className="mj-mega" role="menu">
                  {FEATURE_LINKS.map((item) => (
                      <Link
                        key={item.title}
                        to={item.to}
                        className="mj-mega-item"
                        role="menuitem"
                        onClick={() => setMegaOpen(false)}
                      >
                        <span className="mj-mega-icon">
                          <LiveFeatureIcon kind={item.kind} />
                        </span>
                        <span>
                          <span
                            style={{
                              display: 'block',
                              fontWeight: 600,
                              fontSize: '14px',
                              color: '#0D0D0D',
                              marginBottom: '2px',
                            }}
                          >
                            {item.title}
                          </span>
                          <span
                            style={{
                              display: 'block',
                              fontSize: '12.5px',
                              lineHeight: 1.45,
                              color: '#67635B',
                            }}
                          >
                            {item.desc}
                          </span>
                        </span>
                      </Link>
                    ))}
                  <Link
                    to="/features"
                    className="mj-mega-item mj-mega-explore"
                    role="menuitem"
                    onClick={() => setMegaOpen(false)}
                    style={{
                      background: '#FBF6EC',
                      borderColor: '#EDE3D2',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Sparkles size={16} color="#0FA76E" className="mj-explore-sparkle" />
                      <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#26251F' }}>
                        Explore all features
                      </span>
                    </span>
                    <ArrowRight size={15} color="#0FA76E" className="mj-explore-arrow" />
                  </Link>
                </div>
                </div>
              )}
            </div>

            <Link
              to="/pricing"
              className={`mj-nav-link ${pathname === '/pricing' ? 'active' : ''}`}
            >
              Pricing
            </Link>
            <Link
              to="/about"
              className={`mj-nav-link ${pathname === '/about' ? 'active' : ''}`}
            >
              About
            </Link>
          </div>

          {/* Desktop Right CTA (no snow button) */}
          <div className="mj-desktop-only" style={{ gap: '8px' }}>
            <Link to="/login" className="mj-nav-link">
              Log in
            </Link>
            {isHome ? (
              <Link to="/register" className="mj-ab">
                <span>Start free</span>
                <ArrowRight size={13} />
              </Link>
            ) : (
              <Link to="/register" className="mj-nav-emerald">
                <span>Start free</span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="mj-mobile-only mj-mobile-toggle"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '9999px',
              border: '1px solid #E7E3DA',
              background: '#FAF9F6',
              color: '#0D0D0D',
              cursor: 'pointer',
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Expanded Card Menu (matches reference 375px behavior) */}
        {mobileOpen && (
          <div
            className="mj-mobile-only mj-mobile-drawer"
            style={{
              display: 'flex',
              borderTop: winterNavbar ? '1px solid rgba(255,255,255,0.12)' : '1px solid #E7E3DA',
              marginTop: '12px',
              paddingTop: '14px',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: '4px',
              width: '100%',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#8A857A',
                padding: '4px 10px',
              }}
            >
              Features
            </div>
            {FEATURE_LINKS.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                style={{
                  padding: '8px 18px',
                  fontSize: '14px',
                  color: '#272620',
                  textDecoration: 'none',
                  borderRadius: '10px',
                }}
              >
                {item.title}
              </Link>
            ))}
            <div style={{ height: '1px', background: '#E7E3DA', margin: '8px 0' }} />
            <Link to="/pricing" style={{ padding: '9px 10px', fontSize: '15px', fontWeight: 500, color: '#0D0D0D', textDecoration: 'none' }}>
              Pricing
            </Link>
            <Link to="/about" style={{ padding: '9px 10px', fontSize: '15px', fontWeight: 500, color: '#0D0D0D', textDecoration: 'none' }}>
              About
            </Link>
            <Link to="/login" style={{ padding: '9px 10px', fontSize: '15px', fontWeight: 500, color: '#67635B', textDecoration: 'none' }}>
              Log in
            </Link>
            <Link
              to="/register"
              className="mj-ab"
              style={{ width: '100%', height: '42px', marginTop: '10px', fontSize: '14px' }}
            >
              <span>Start free 14-day trial</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </nav>
    </div>
  )
}

export default MarketingNavbar
