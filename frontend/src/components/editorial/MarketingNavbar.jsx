import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  Menu,
  X,
  Kanban,
  MessageCircle,
  FolderKanban,
  Eye,
  BarChart3,
  ArrowRight,
  Snowflake,
  Sparkles,
} from 'lucide-react'
import ClientmarkLogo from './ClientmarkLogo'
import NavbarWinterVignette from './NavbarWinterVignette'

const FEATURE_LINKS = [
  {
    to: '/features#pipelines',
    title: 'Lead Pipelines',
    desc: 'Track inquiries from first call through won deal with clear stage history.',
    icon: Kanban,
  },
  {
    to: '/features#whatsapp',
    title: 'WhatsApp Outreach',
    desc: 'Send approved templates and keep every client message logged inside one hub.',
    icon: MessageCircle,
  },
  {
    to: '/features#projects',
    title: 'Project Delivery',
    desc: 'Turn closed deals into structured phases with developer updates and files.',
    icon: FolderKanban,
  },
  {
    to: '/features#portal',
    title: 'Client Portal Preview',
    desc: 'Share a clean, OTP-protected tracking link so clients always know status.',
    icon: Eye,
  },
  {
    to: '/features#reports',
    title: 'Reports & Team RBAC',
    desc: 'Monitor telecallers, BDEs, project budgets, and branch permissions cleanly.',
    icon: BarChart3,
  },
]

export function MarketingNavbar({ winterActive, onToggleWinter }) {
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
        className={`mj-nav-pill ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      >
        {/* Subtle festive winter scene across empty navbar pill gaps */}
        <NavbarWinterVignette active={Boolean(winterActive) && !mobileOpen && !scrolled} />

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
            <ClientmarkLogo size={26} festive={Boolean(winterActive)} />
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
                  {FEATURE_LINKS.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.title}
                        to={item.to}
                        className="mj-mega-item"
                        role="menuitem"
                        onClick={() => setMegaOpen(false)}
                      >
                        <span className="mj-mega-icon">
                          <Icon size={17} />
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
                    )
                  })}
                  <Link
                    to="/features"
                    className="mj-mega-item"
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
                      <Sparkles size={16} color="#0FA76E" />
                      <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#26251F' }}>
                        Explore all features
                      </span>
                    </span>
                    <ArrowRight size={15} color="#0FA76E" />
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

          {/* Desktop Right CTA */}
          <div className="mj-desktop-only" style={{ gap: '8px' }}>
            {typeof onToggleWinter === 'function' && (
              <button
                type="button"
                onClick={onToggleWinter}
                title={winterActive ? 'Turn off winter frost' : 'Turn on winter frost'}
                aria-pressed={winterActive}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  height: '32px',
                  padding: '0 11px',
                  borderRadius: '9999px',
                  border: winterActive ? '1px solid rgba(15,167,110,0.35)' : '1px solid #E7E3DA',
                  background: winterActive ? '#D4FAE8' : '#FAF9F6',
                  color: winterActive ? '#0B7A51' : '#8A857A',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                }}
              >
                <Snowflake size={13} />
                <span>Winter</span>
              </button>
            )}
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
            className="mj-mobile-only"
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
            className="mj-mobile-only"
            style={{
              display: 'flex',
              borderTop: '1px solid #E7E3DA',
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
