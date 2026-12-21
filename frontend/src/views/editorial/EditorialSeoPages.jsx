import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, Check, Code2, ExternalLink, Globe } from 'lucide-react'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import MarketingNavbar from '../../components/editorial/MarketingNavbar'
import MarketingFooter from '../../components/editorial/MarketingFooter'
import SeoHead from '../../components/seo/SeoHead'
import {
  FOUNDER_PERSON_SCHEMA,
  ORGANIZATION_SCHEMA,
  SITE_URL,
  SOFTWARE_APPLICATION_SCHEMA,
  buildArticleSchema,
} from '../../components/seo/schemas'
import '../../styles/myjobb-tokens.css'

export function EditorialFounder() {
  useEffect(() => {
    resetToDefaultFavicon()
  }, [])

  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: FOUNDER_PERSON_SCHEMA,
  }

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title="Omkar Bagul — Software Developer & Founder of Clientmark"
        description="Omkar Bagul is a Software Developer and the founder of Clientmark, a multi-tenant agency CRM, WhatsApp outreach, and project delivery platform."
        canonicalPath="/about/omkar-bagul"
        ogType="profile"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
          { name: 'Omkar Bagul', path: '/about/omkar-bagul' },
        ]}
        schemas={[profileSchema, ORGANIZATION_SCHEMA]}
      />
      <MarketingNavbar />

      <main style={{ maxWidth: '820px', margin: '0 auto', padding: '144px 20px 96px' }}>
        <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
          FOUNDER PROFILE · CLIENTMARK
        </div>
        <h1 className="mj-h1" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', margin: 0 }}>
          Omkar Bagul
        </h1>
        <p style={{ marginTop: '14px', fontSize: '17px', lineHeight: 1.65, color: '#67635B' }}>
          Software Developer and creator of{' '}
          <Link to="/" style={{ color: '#0FA76E', fontWeight: 600, textDecoration: 'none' }}>
            Clientmark
          </Link>
          . Building focused, practical software for sales teams and digital agencies.
        </p>

        {/* Verified Links Strip */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '24px' }}>
          <a
            href="https://omkar-dev.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="mj-cta-ink"
            style={{ height: '40px', padding: '0 18px', fontSize: '13.5px' }}
          >
            <Globe size={15} />
            <span>Personal Portfolio</span>
            <ExternalLink size={13} />
          </a>
          <a
            href="https://github.com/youknowom"
            target="_blank"
            rel="noopener noreferrer"
            className="mj-cta-ghost"
            style={{ height: '40px', padding: '0 16px', fontSize: '13.5px', border: '1px solid #E7E3DA', borderRadius: '9999px' }}
          >
            <Code2 size={15} />
            <span>GitHub (@youknowom)</span>
          </a>
          <a
            href="https://www.linkedin.com/in/omkar-bagul/"
            target="_blank"
            rel="noopener noreferrer"
            className="mj-cta-ghost"
            style={{ height: '40px', padding: '0 16px', fontSize: '13.5px', border: '1px solid #E7E3DA', borderRadius: '9999px' }}
          >
            <Briefcase size={15} />
            <span>LinkedIn</span>
          </a>
        </div>

        <div style={{ marginTop: '40px', borderTop: '1px solid #E7E3DA', paddingTop: '32px', display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15.5px', lineHeight: 1.72, color: '#2E2A22' }}>
          <h2 className="mj-serif" style={{ fontSize: '28px', margin: 0, color: '#0D0D0D' }}>
            Why I built Clientmark
          </h2>
          <p style={{ margin: 0 }}>
            Service teams and digital agencies often lose context between their sales pipeline and project delivery.
            Leads arrive in spreadsheets, follow-ups happen in personal WhatsApp chats, and clients keep messaging for
            project status updates because they have nowhere to look.
          </p>
          <p style={{ margin: 0 }}>
            Clientmark brings lead management, telecaller queues, WhatsApp Cloud API outreach, role-based permissions,
            and an OTP-verified client tracking portal into one multi-tenant workspace.
          </p>

          <div style={{ background: '#FEFAF1', border: '1px solid #E6DBC7', borderRadius: '18px', padding: '24px', marginTop: '8px' }}>
            <div className="mj-eyebrow" style={{ color: '#0E3B31', marginBottom: '8px' }}>EXPLORE THE PLATFORM</div>
            <p style={{ margin: '0 0 16px', fontSize: '14.5px', color: '#535045' }}>
              See how Clientmark connects lead capture to client delivery across your team.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <Link to="/features" className="mj-cta-emerald" style={{ height: '40px', padding: '0 18px', fontSize: '13.5px' }}>
                <span>Explore Features</span>
                <ArrowRight size={14} />
              </Link>
              <Link to="/pricing" className="mj-cta-ghost" style={{ height: '40px', padding: '0 18px', fontSize: '13.5px', border: '1px solid #DFDBD0', borderRadius: '9999px' }}>
                <span>View Pricing</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  )
}

export function EditorialAgencyUseCase() {
  useEffect(() => {
    resetToDefaultFavicon()
  }, [])

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title="CRM with Client Portal for Digital Agencies — Clientmark"
        description="Replace scattered spreadsheets and status-chasing chats. Clientmark combines agency lead pipelines, telecaller workflows, WhatsApp outreach, and a branded client portal."
        canonicalPath="/use-cases/digital-agencies"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Digital Agencies', path: '/use-cases/digital-agencies' },
        ]}
        schemas={[SOFTWARE_APPLICATION_SCHEMA]}
      />
      <MarketingNavbar />

      <main style={{ maxWidth: '860px', margin: '0 auto', padding: '144px 20px 96px' }}>
        <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
          USE CASE · DIGITAL AGENCIES
        </div>
        <h1 className="mj-h1" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', margin: 0 }}>
          CRM with a live client portal for <span className="mj-accent-italic">digital agencies.</span>
        </h1>
        <p style={{ marginTop: '16px', fontSize: '16.5px', lineHeight: 1.65, color: '#67635B' }}>
          Connect pre-sales lead qualification directly to phased project execution and client transparency—without
          forcing clients to create yet another password.
        </p>

        <div style={{ marginTop: '36px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {[
            {
              title: '1. Structured Lead Handover',
              desc: 'Telecallers qualify inbound leads, BDEs close deals on Kanban pipelines, and won leads convert straight into active projects.',
            },
            {
              title: '2. Branded WhatsApp Outreach',
              desc: 'Send reusable templates directly from lead rows and log every outbound message per workspace with encrypted credentials.',
            },
            {
              title: '3. OTP-Verified Client Portal',
              desc: 'Share a unique project preview link. Clients verify via a 6-digit WhatsApp OTP to see milestone progress—never internal notes or budgets.',
            },
          ].map((card) => (
            <div key={card.title} className="pp-card" style={{ padding: '22px' }}>
              <h2 className="mj-serif" style={{ fontSize: '22px', margin: '0 0 8px', color: '#0D0D0D' }}>
                {card.title}
              </h2>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#67635B' }}>{card.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '36px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Link to="/register" className="mj-cta-ink" style={{ height: '44px', padding: '0 22px', fontSize: '14px' }}>
            <span>Start 14-day free trial</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/guides/client-management" className="mj-cta-ghost" style={{ height: '44px', padding: '0 20px', fontSize: '14px', border: '1px solid #DFDBD0', borderRadius: '9999px' }}>
            <span>Read the Client Management Guide</span>
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  )
}

export function EditorialClientManagementGuide() {
  useEffect(() => {
    resetToDefaultFavicon()
  }, [])

  const title = 'Complete Guide to Agency Lead & Client Portal Management'
  const description =
    'A practical framework for digital agencies to organize inbound leads, structure telecaller-to-delivery handoffs, and give clients real-time visibility without status-meeting bloat.'

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title={`${title} — Clientmark`}
        description={description}
        canonicalPath="/guides/client-management"
        ogType="article"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Client Management Guide', path: '/guides/client-management' },
        ]}
        schemas={[
          buildArticleSchema({
            title,
            description,
            path: '/guides/client-management',
          }),
        ]}
      />
      <MarketingNavbar />

      <article style={{ maxWidth: '800px', margin: '0 auto', padding: '144px 20px 96px', color: '#2E2A22', fontSize: '15.5px', lineHeight: 1.75 }}>
        <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
          PILLAR GUIDE · AGENCY OPERATIONS
        </div>
        <h1 className="mj-h1" style={{ fontSize: 'clamp(2.1rem, 4.8vw, 3.3rem)', margin: 0 }}>
          {title}
        </h1>
        <p style={{ marginTop: '14px', fontSize: '14px', color: '#67635B' }}>
          By{' '}
          <Link to="/about/omkar-bagul" style={{ color: '#0FA76E', fontWeight: 600, textDecoration: 'none' }}>
            Omkar Bagul
          </Link>{' '}
          · Updated December 2026
        </p>

        <div style={{ marginTop: '32px', borderTop: '1px solid #E7E3DA', paddingTop: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 className="mj-serif" style={{ fontSize: '28px', margin: 0, color: '#0D0D0D' }}>
            1. Why generalist CRMs break down after the deal closes
          </h2>
          <p style={{ margin: 0 }}>
            Traditional horizontal CRMs are built to track deals up to "Closed Won"—and then stop. Agencies immediately
            fall back to separate project boards, ad-hoc WhatsApp threads, and weekly status calls to explain what is
            happening to the client.
          </p>

          <h2 className="mj-serif" style={{ fontSize: '28px', margin: '8px 0 0', color: '#0D0D0D' }}>
            2. Separating internal delivery from client visibility
          </h2>
          <p style={{ margin: 0 }}>
            Clients want clarity on milestones, timelines, and deliverables—not internal task chatter, staff notes, or
            margin discussions. A dedicated client portal with scoped permissions (and zero-password WhatsApp OTP access)
            eliminates status-chasing messages while protecting internal context.
          </p>

          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              'Centralize inbound inquiries with duplicate mobile checks and clear stage ownership.',
              'Log every WhatsApp outreach template against the lead record so team handovers stay intact.',
              'Convert won leads directly into phased delivery milestones with private vs. client-visible updates.',
            ].map((item) => (
              <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Check size={16} color="#0FA76E" style={{ marginTop: '4px', flexShrink: 0 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div style={{ background: '#FEFAF1', border: '1px solid #E6DBC7', borderRadius: '18px', padding: '24px', marginTop: '12px' }}>
            <div className="mj-eyebrow" style={{ color: '#0E3B31', marginBottom: '8px' }}>PUT THIS WORKFLOW IN PLACE</div>
            <p style={{ margin: '0 0 16px', fontSize: '14.5px', color: '#535045' }}>
              Try Clientmark free for 14 days—no credit card required, up to 3 team members free forever.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <Link to="/register" className="mj-cta-ink" style={{ height: '42px', padding: '0 20px', fontSize: '13.5px' }}>
                <span>Start Free Workspace</span>
                <ArrowRight size={14} />
              </Link>
              <Link to="/use-cases/digital-agencies" className="mj-cta-ghost" style={{ height: '42px', padding: '0 18px', fontSize: '13.5px', border: '1px solid #DFDBD0', borderRadius: '9999px' }}>
                <span>Agency Use Case</span>
              </Link>
            </div>
          </div>
        </div>
      </article>
      <MarketingFooter />
    </div>
  )
}
