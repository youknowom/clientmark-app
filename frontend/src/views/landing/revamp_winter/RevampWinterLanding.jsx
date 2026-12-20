import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { toast } from 'react-hot-toast'
import { ArrowRight, Check, Snowflake, Sparkles } from 'lucide-react'
import { resetToDefaultFavicon } from '../../../helpers/dynamicFavicon'
import WinterScene3D from './WinterScene3D'
import './revamp_winter.css'

gsap.registerPlugin(useGSAP)

const BrandMark = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect
      width="32"
      height="32"
      rx="7"
      fill="#0E1118"
      stroke="rgba(255, 255, 255, 0.14)"
      strokeWidth="1"
    />
    <path d="M7 10h18M7 16h12M7 22h16" stroke="#FF5734" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="25" cy="16" r="2.2" fill="#FFFFFF" />
  </svg>
)

/**
 * RevampWinterLanding — Temporary standalone Winter '26 landing page.
 * Keeps existing LandingPage.jsx completely untouched so flipping
 * USE_REVAMP_WINTER_LANDING in App.js restores the full page anytime.
 */
export default function RevampWinterLanding() {
  const rootRef = useRef(null)
  const [snowEnabled, setSnowEnabled] = useState(true)
  const [email, setEmail] = useState('')
  const [notified, setNotified] = useState(false)

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = "Clientmark — Winter '26 Revamp"
  }, [])

  // Scoped GSAP entrance choreography + subtle ghost typography drift
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.rw-anim', {
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        })

        gsap.to('.rw-ghost-word', {
          y: -14,
          duration: 5.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })
    },
    { scope: rootRef }
  )

  const handleNotify = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      toast.error('Please enter a valid work email.')
      return
    }
    try {
      localStorage.setItem('cm_winter_waitlist_email', trimmed)
    } catch {
      // ignore storage errors
    }
    setNotified(true)
    toast.success("You're on the Winter '26 early-access list!")
  }

  return (
    <div ref={rootRef} className="rw-root">
      {/* Background grid + dual arctic/tangerine glow */}
      <div className="rw-grid-bg" aria-hidden="true" />
      <div className={`rw-aurora ${snowEnabled ? '' : 'rw-muted'}`} aria-hidden="true" />

      {/* Giant editorial ghost backdrop text */}
      <div className="rw-ghost-word" aria-hidden="true">
        WINTER 26
      </div>

      {/* Live Three.js 3D Christmas tree, floating baubles, crystal flakes & snowfall */}
      <WinterScene3D active={snowEnabled} />

      {/* Minimal Top Bar */}
      <header className="rw-nav">
       

        <div className="rw-nav-actions">
       

         
          
        </div>
      </header>

      {/* Centered Foreground Typography Hero */}
      <main className="rw-hero">
      

        <h1 className="rw-headline rw-anim">
          Something big is
          <br />
          <span className="rw-headline-accent">melting into view.</span>
        </h1>

        <p className="rw-subtitle rw-anim">
          We&apos;re giving Clientmark a fresh look and smoothing out the rough edges. Your
          workspaces stay up and running as usual while we finish it up.
        </p>

        <div className="rw-action-row rw-anim">
          <Link to="/original-landing" className="rw-secondary-btn">
            <span>Go to current site</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="rw-meta-strip rw-anim">
          <span className="rw-meta-item">
            <span className="rw-live-dot" />
            App &amp; workspaces live as usual
          </span>
          <span>•</span>
          <span>UI/UX Revamp in progress</span>
          <span>•</span>
          <span>Happy Holidays ❄️</span>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="rw-footer">
        <span>© {new Date().getFullYear()} Clientmark</span>
        <div className="rw-footer-links">
          <Link to="/original-landing">Current site</Link>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </div>
      </footer>
    </div>
  )
}
