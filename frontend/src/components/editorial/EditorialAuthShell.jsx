import React from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import ClientmarkLogo from './ClientmarkLogo'
import '../../styles/myjobb-tokens.css'

const DEFAULT_BULLETS = [
  'Capture leads & assign telecallers or BDEs in seconds',
  'Keep WhatsApp follow-ups logged beside every lead',
  'Turn closed deals into structured delivery phases',
  'Share a branded, OTP-verified client progress portal',
]

/**
 * 50/50 split-screen auth shell matching https://myjobb.ai/login-app
 * (softened painterly meadow left + calm #FAF9F6 right card).
 */
export function EditorialAuthShell({ eyebrow = 'CLIENTMARK WORKSPACE', title, subtitle, bullets = DEFAULT_BULLETS, children }) {
  return (
    <div
      className="mj-scope"
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        background: '#FAF9F6',
      }}
    >
      {/* Left Painterly Editorial Panel */}
      <div
        className="hidden md:flex"
        style={{
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 48px',
          overflow: 'hidden',
          borderRight: '1px solid #E7E3DA',
          backgroundColor: '#FBF6EC',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(ellipse 68% 48% at 88% 8%, rgba(24,226,153,0.14), transparent 68%), radial-gradient(ellipse 56% 42% at 12% 94%, rgba(227,169,79,0.16), transparent 68%), linear-gradient(to right, rgba(46,42,34,0.042) 1px, transparent 1px), linear-gradient(to bottom, rgba(46,42,34,0.042) 1px, transparent 1px)',
            backgroundSize: 'auto, auto, 48px 48px, 48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(250,249,246,0.92) 0%, rgba(250,249,246,0.68) 55%, rgba(250,249,246,0.28) 100%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <ClientmarkLogo size={28} />
          </Link>
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '440px' }}>
          <div className="mj-eyebrow" style={{ color: '#2F5C42', marginBottom: '12px' }}>
            {eyebrow}
          </div>
          <h2 className="mj-serif" style={{ fontSize: 'clamp(2rem, 3.2vw, 2.8rem)', lineHeight: 1.06, color: '#0D0D0D', margin: '0 0 24px' }}>
            One calm workspace from <span className="mj-accent-italic">first lead</span> to launch day.
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {bullets.map((b) => (
              <li key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14.5px', color: '#2E2A22', lineHeight: 1.45 }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#D4FAE8', color: '#0FA76E', display: 'grid', placeItems: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <Check size={13} />
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ position: 'relative', zIndex: 1, fontSize: '12px', color: '#635D4E' }}>
          © {new Date().getFullYear()} Clientmark
        </div>
      </div>

      {/* Right Clean #FAF9F6 Form Panel */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          background: '#FAF9F6',
        }}
      >
        <div className="md:hidden" style={{ marginBottom: '28px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <ClientmarkLogo size={28} />
          </Link>
        </div>
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            background: '#FFFFFF',
            border: '1px solid #E7E3DA',
            borderRadius: '24px',
            padding: '32px 28px',
            boxShadow: '0 12px 32px rgba(80, 68, 40, 0.08)',
          }}
        >
          {title && (
            <h1 className="mj-serif" style={{ fontSize: '30px', margin: '0 0 6px', color: '#0D0D0D' }}>
              {title}
            </h1>
          )}
          {subtitle && (
            <p style={{ fontSize: '14px', color: '#67635B', margin: '0 0 24px', lineHeight: 1.5 }}>
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>
  )
}

export default EditorialAuthShell
