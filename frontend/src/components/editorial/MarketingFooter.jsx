import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import ClientmarkLogo from './ClientmarkLogo'

const LLM_LINKS = [
  { name: 'ChatGPT', url: 'https://chat.openai.com/?q=Tell+me+about+Clientmark+CRM+for+agencies' },
  { name: 'Claude', url: 'https://claude.ai/new?q=Summarize+Clientmark+lead+CRM+and+client+portal' },
  { name: 'Gemini', url: 'https://gemini.google.com/app' },
  { name: 'Perplexity', url: 'https://www.perplexity.ai/?q=What+is+Clientmark+CRM' },
]

export function MarketingFooter({ light = false }) {
  return (
    <footer className="bf">
      <div className="bf-inner">
        <div className="bf-top">
          {/* Left Editorial Column */}
          <div>
            <Link to="/" style={{ textDecoration: 'none', display: 'inline-block', marginBottom: '20px' }}>
              <ClientmarkLogo size={28} light={light} />
            </Link>
            <h2 className="bf-headline">
              Ship projects calm.
              <span className="bf-strike">chaotic.</span>
            </h2>
            <p
              style={{
                marginTop: '14px',
                fontSize: '14px',
                lineHeight: 1.6,
                color: '#67635B',
                maxWidth: '380px',
              }}
            >
              Leads, WhatsApp follow-ups, delivery milestones, and a branded client portal — kept
              together in one calm workspace.
            </p>

            {/* LLM Quick Links */}
            <div style={{ marginTop: '26px' }}>
              <div className="mj-eyebrow" style={{ marginBottom: '10px' }}>
                Ask an AI about Clientmark
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {LLM_LINKS.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bf-llm-pill"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRight size={13} color="#8A857A" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right 4-Column Sitemap */}
          <div className="bf-links">
            <div>
              <h3 className="bf-col-title">Product</h3>
              <Link to="/features" className="bf-link">Features</Link>
              <Link to="/pricing" className="bf-link">Pricing</Link>
              <Link to="/register" className="bf-link">Start free trial</Link>
              <Link to="/login" className="bf-link">Log in</Link>
            </div>
            <div>
              <h3 className="bf-col-title">Modules</h3>
              <Link to="/features#pipelines" className="bf-link">Lead Pipelines</Link>
              <Link to="/features#whatsapp" className="bf-link">WhatsApp Outreach</Link>
              <Link to="/features#projects" className="bf-link">Project Delivery</Link>
              <Link to="/features#portal" className="bf-link">Client Portal</Link>
              <Link to="/features#reports" className="bf-link">Analytics & Reports</Link>
            </div>
            <div>
              <h3 className="bf-col-title">Resources</h3>
              <Link to="/use-cases/digital-agencies" className="bf-link">For Digital Agencies</Link>
              <Link to="/guides/client-management" className="bf-link">Client Management Guide</Link>
              <Link to="/about" className="bf-link">About Clientmark</Link>
              <Link to="/about/omkar-bagul" className="bf-link">Founder — Omkar Bagul</Link>
              <Link to="/privacy" className="bf-link">Privacy Policy</Link>
              <Link to="/terms" className="bf-link">Terms of Service</Link>
            </div>
            <div>
              <h3 className="bf-col-title">Connect</h3>
              <a href="mailto:hello@clientmark.app" className="bf-link">hello@clientmark.app</a>
              <Link to="/register" className="bf-link">Book a walkthrough</Link>
              <Link to="/dashboard" className="bf-link">Workspace App</Link>
            </div>
          </div>
        </div>

        {/* Bottom Baseline Bar */}
        <div
          style={{
            marginTop: '52px',
            paddingTop: '22px',
            borderTop: '1px solid #E7E3DA',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '12.5px',
            color: '#8A857A',
          }}
        >
          <span>© {new Date().getFullYear()} Clientmark. All rights reserved.</span>
          <span className="mj-mono" style={{ fontSize: '11px', letterSpacing: '0.06em' }}>
            MADE FOR AGENCIES &amp; SERVICE TEAMS
          </span>
        </div>
      </div>
    </footer>
  )
}

export default MarketingFooter
