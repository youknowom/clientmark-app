import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Kanban, MessageCircle, FolderKanban, Eye, BarChart3, ShieldCheck } from 'lucide-react'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import MarketingNavbar from '../../components/editorial/MarketingNavbar'
import MarketingFooter from '../../components/editorial/MarketingFooter'
import SeoHead from '../../components/seo/SeoHead'
import { SOFTWARE_APPLICATION_SCHEMA } from '../../components/seo/schemas'
import '../../styles/myjobb-tokens.css'

const MODULES = [
  {
    id: 'pipelines',
    icon: Kanban,
    eyebrow: 'PRE-SALES',
    title: 'Lead Pipelines & Transfers',
    desc: 'Capture inquiries manually or via Excel, check for duplicate mobiles, assign telecallers & BDEs, and track complete transfer history.',
    bullets: ['Role-scoped queues & filters', 'Dynamic pipelines & stage history', 'Duplicate mobile protection'],
  },
  {
    id: 'whatsapp',
    icon: MessageCircle,
    eyebrow: 'COMMUNICATION',
    title: 'WhatsApp Outreach & Logs',
    desc: 'Manage reusable greeting, follow-up, and portal-link templates with encrypted workspace credentials and a searchable outbound sent log.',
    bullets: ['Encrypted per-tenant credentials', '1,024-character live message preview', 'Team-wide outbound audit log'],
  },
  {
    id: 'projects',
    icon: FolderKanban,
    eyebrow: 'DELIVERY',
    title: 'Project Milestones & Updates',
    desc: 'Pass won client details into active projects with phases, assigned developers, rich-text updates, and private file attachments.',
    bullets: ['Client autocomplete on creation', 'Phase progress cards & status history', 'Private authenticated file storage'],
  },
  {
    id: 'portal',
    icon: Eye,
    eyebrow: 'CLIENT EXPERIENCE',
    title: 'Branded Client Portal Preview',
    desc: 'Give clients a single live URL styled with your agency logo and colors — gated by a 6-digit WhatsApp OTP with link rotation.',
    bullets: ['Zero exposure of internal budgets', 'Phase-filtered progress timeline', 'Instant token rotation anytime'],
  },
  {
    id: 'reports',
    icon: BarChart3,
    eyebrow: 'INSIGHTS',
    title: 'Role Dashboards & Reports',
    desc: 'Separate views for Admins, BDEs, Telecallers, and Developers with Excel-ready exports for lead and project reporting.',
    bullets: ['5 role-aware dashboard views', 'Live Socket.IO updates across tabs', 'One-click .xlsx report exports'],
  },
  {
    id: 'rbac',
    icon: ShieldCheck,
    eyebrow: 'GOVERNANCE',
    title: 'Multi-Branch & RBAC',
    desc: 'Organize teams across branches and control access across 35 atomic permission codes plus custom workspace branding.',
    bullets: ['Tenant-isolated MongoDB data', 'Token revocation on password reset', 'Dynamic logo, favicon & color theme'],
  },
]

export default function EditorialFeatures() {
  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Features — Clientmark'
  }, [])

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title="Features — Lead Pipelines, WhatsApp Outreach & Client Portal | Clientmark"
        description="Explore Clientmark's six connected modules: Lead Pipelines, WhatsApp Outreach & Logs, Project Milestones, OTP-Verified Client Portal, Role Dashboards, and RBAC Permissions."
        canonicalPath="/features"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Features', path: '/features' },
        ]}
        schemas={[SOFTWARE_APPLICATION_SCHEMA]}
      />
      <MarketingNavbar />

      <section style={{ padding: '144px 20px 64px', textAlign: 'center' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
            CLIENTMARK · FEATURES
          </div>
          <h1 className="mj-h1" style={{ fontSize: 'clamp(2.3rem, 5.8vw, 4.3rem)' }}>
            Everything your team needs, <span className="mj-accent-italic">nothing noisy.</span>
          </h1>
          <p style={{ margin: '18px auto 0', maxWidth: '600px', fontSize: '16px', lineHeight: 1.62, color: '#67635B' }}>
            Six connected modules that keep sales, delivery, and client updates moving in lockstep.
          </p>
        </div>
      </section>

      <section style={{ padding: '0 20px 96px' }}>
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '20px',
          }}
        >
          {MODULES.map((m) => {
            const Icon = m.icon
            return (
              <article
                key={m.id}
                id={m.id}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E7E3DA',
                  borderRadius: '22px',
                  padding: '28px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                  scrollMarginTop: '110px',
                }}
              >
                <span
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '12px',
                    background: '#D4FAE8',
                    color: '#0FA76E',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: '18px',
                  }}
                >
                  <Icon size={20} />
                </span>
                <div className="mj-eyebrow" style={{ color: '#8A6337', marginBottom: '6px' }}>
                  {m.eyebrow}
                </div>
                <h2 className="mj-serif" style={{ fontSize: '25px', margin: '0 0 10px', color: '#0D0D0D' }}>
                  {m.title}
                </h2>
                <p style={{ fontSize: '14.5px', lineHeight: 1.6, color: '#67635B', margin: '0 0 16px' }}>
                  {m.desc}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {m.bullets.map((b) => (
                    <span key={b} className="mj-chip-paper">
                      {b}
                    </span>
                  ))}
                </div>
              </article>
            )
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: '52px' }}>
          <Link to="/register" className="mj-cta-ink">
            <span>Start free 14-day trial</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
