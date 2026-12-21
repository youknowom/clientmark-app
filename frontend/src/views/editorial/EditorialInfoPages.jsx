import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import MarketingNavbar from '../../components/editorial/MarketingNavbar'
import MarketingFooter from '../../components/editorial/MarketingFooter'
import SeoHead from '../../components/seo/SeoHead'
import { ORGANIZATION_SCHEMA } from '../../components/seo/schemas'
import '../../styles/myjobb-tokens.css'

function InfoShell({ eyebrow, title, subtitle, seoTitle, seoDescription, canonicalPath = '/', noindex = false, children }) {
  useEffect(() => {
    resetToDefaultFavicon()
  }, [title])

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title={seoTitle || `${title} — Clientmark`}
        description={seoDescription || subtitle}
        canonicalPath={canonicalPath}
        noindex={noindex}
        schemas={canonicalPath === '/about' ? [ORGANIZATION_SCHEMA] : []}
      />
      <MarketingNavbar />
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '144px 20px 96px' }}>
        <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
          {eyebrow}
        </div>
        <h1 className="mj-h1" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', margin: 0 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ marginTop: '16px', fontSize: '16.5px', lineHeight: 1.65, color: '#67635B' }}>
            {subtitle}
          </p>
        )}
        <div style={{ marginTop: '40px', borderTop: '1px solid #E7E3DA', paddingTop: '32px' }}>
          {children}
        </div>
      </main>
      <MarketingFooter />
    </div>
  )
}

export function EditorialAbout() {
  return (
    <InfoShell
      eyebrow="ABOUT CLIENTMARK"
      title="Built to replace messy handoffs."
      subtitle="Most agencies juggle a spreadsheet for leads, personal WhatsApp for follow-ups, and a separate project board for delivery. We built Clientmark so the whole journey lives under one roof."
      seoTitle="About Clientmark — Built by Omkar Bagul for Agencies"
      canonicalPath="/about"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15.5px', lineHeight: 1.72, color: '#2E2A22' }}>
        <p>
          Clientmark focuses on two things done cleanly: helping sales teams stay on top of every
          lead, and helping delivery teams keep clients informed without weekly status-email chases.
        </p>
        <p>
          Founded by{' '}
          <Link to="/about/omkar-bagul" style={{ color: '#0FA76E', fontWeight: 600, textDecoration: 'none' }}>
            Omkar Bagul
          </Link>
          , Clientmark connects pre-sales lead queues directly to phased project delivery and an OTP-verified client portal.
        </p>
        <div style={{ background: '#FEFAF1', border: '1px solid #E6DBC7', borderRadius: '18px', padding: '24px' }}>
          <div className="mj-eyebrow" style={{ color: '#2F5C42', marginBottom: '8px' }}>OUR PRINCIPLE</div>
          <p className="mj-serif" style={{ fontSize: '24px', lineHeight: 1.35, margin: 0, color: '#0D0D0D' }}>
            Software for work should feel calm, obvious, and honest — never loud or bloated.
          </p>
        </div>
        <p style={{ color: '#67635B' }}>
          Questions or feedback? Reach us anytime at{' '}
          <a href="mailto:hello@clientmark.app" style={{ color: '#0FA76E', fontWeight: 500 }}>
            hello@clientmark.app
          </a>
          .
        </p>
      </div>
    </InfoShell>
  )
}

export function EditorialPrivacy() {
  return (
    <InfoShell eyebrow="LEGAL · PRIVACY" title="Privacy Policy" subtitle="Plain-English summary of how Clientmark handles workspace data." canonicalPath="/privacy">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '15px', lineHeight: 1.72, color: '#2E2A22' }}>
        <p>Each workspace’s leads, projects, files, and team accounts are strictly scoped to your tenant account.</p>
        <p>Integration credentials (such as SMTP and WhatsApp tokens) are encrypted before being stored.</p>
        <p>We never sell your customer data or use private workspace records to train external public models.</p>
      </div>
    </InfoShell>
  )
}

export function EditorialTerms() {
  return (
    <InfoShell eyebrow="LEGAL · TERMS" title="Terms of Service" subtitle="Clear ground rules for using Clientmark workspaces." canonicalPath="/terms">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '15px', lineHeight: 1.72, color: '#2E2A22' }}>
        <p>You retain full ownership of all leads, project updates, attachments, and client records you create in Clientmark.</p>
        <p>Paid subscriptions renew according to your selected billing cycle and may be cancelled anytime prior to renewal.</p>
        <p>Please use messaging features responsibly and only contact individuals with proper consent.</p>
      </div>
    </InfoShell>
  )
}

/**
 * Matches reference site's exact minimal centered 404 ("Lost in transit.")
 */
export function EditorialNotFound() {
  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Page not found — Clientmark'
  }, [])

  return (
    <div
      className="mj-scope"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
        background: '#FAF9F6',
      }}
    >
      <SeoHead title="Page not found — Clientmark" noindex />
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: '#FFFFFF',
          border: '1px solid #E7E3DA',
          boxShadow: '0 6px 20px -10px rgba(0,0,0,0.12)',
          display: 'grid',
          placeItems: 'center',
          color: '#0FA76E',
          marginBottom: '20px',
        }}
      >
        <Compass size={26} />
      </div>
      <div className="mj-eyebrow" style={{ marginBottom: '10px' }}>404</div>
      <h1 className="mj-serif" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', margin: 0, color: '#0D0D0D' }}>
        Lost in transit.
      </h1>
      <p style={{ marginTop: '10px', fontSize: '15px', color: '#67635B', maxWidth: '360px' }}>
        We couldn&apos;t find that page. Head back home or jump into your workspace.
      </p>
      <div style={{ marginTop: '26px', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            height: '42px',
            padding: '0 22px',
            borderRadius: '9999px',
            background: '#FFFFFF',
            border: '1px solid #E7E3DA',
            color: '#0D0D0D',
            fontSize: '14px',
            fontWeight: 500,
            textDecoration: 'none',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <ArrowLeft size={15} />
          <span>Take me home</span>
        </Link>
      </div>
    </div>
  )
}
