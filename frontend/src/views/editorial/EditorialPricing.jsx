import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { resetToDefaultFavicon } from '../../helpers/dynamicFavicon'
import MarketingNavbar from '../../components/editorial/MarketingNavbar'
import MarketingFooter from '../../components/editorial/MarketingFooter'
import FaqAccordion from '../../components/editorial/FaqAccordion'
import SeoHead from '../../components/seo/SeoHead'
import { SOFTWARE_APPLICATION_SCHEMA, buildFaqSchema } from '../../components/seo/schemas'
import '../../styles/myjobb-tokens.css'

// Mirrors backend DEFAULT_PLANS (INR) exactly
const PLANS = [
  {
    name: 'Free',
    tagline: 'For solo founders getting organized.',
    monthly: 0,
    annual: 0,
    featured: false,
    features: ['Up to 3 team members', '100 leads', '1 branch', '5 active projects', 'Client portal preview'],
    cta: 'Start free',
  },
  {
    name: 'Starter',
    tagline: 'For small sales & delivery teams.',
    monthly: 999,
    annual: 833,
    featured: false,
    features: ['Up to 10 team members', '1,000 leads', '2 branches', '20 active projects', 'WhatsApp outreach & templates', 'Excel reports'],
    cta: 'Choose Starter',
  },
  {
    name: 'Professional',
    tagline: 'Full power for growing agencies.',
    monthly: 2499,
    annual: 2083,
    featured: true,
    badge: 'Most Popular',
    features: ['Up to 25 team members', '10,000 leads', '5 branches', '100 active projects', 'WhatsApp outreach & logs', 'All analytics reports', 'API access (roadmap)'],
    cta: 'Start Professional',
  },
  {
    name: 'Enterprise',
    tagline: 'Unlimited scale for multi-branch firms.',
    monthly: 4999,
    annual: 4166,
    featured: false,
    features: ['Unlimited team members', 'Unlimited leads', 'Unlimited branches', 'Unlimited projects', 'Dedicated onboarding support', 'Everything in Professional'],
    cta: 'Go Enterprise',
  },
]

const PRICING_FAQS = [
  { q: 'Do I need a card to start?', a: 'No. Every workspace starts on a 14-day free trial with no card required.' },
  { q: 'Can I switch plans later?', a: 'Yes, you can upgrade or switch billing cycles directly inside Settings → Billing anytime.' },
  { q: 'What happens if a payment fails?', a: 'We give your workspace a 5-day grace window with full access before any downgrade happens.' },
]

export default function EditorialPricing() {
  const [annual, setAnnual] = useState(true)

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Pricing — Clientmark'
  }, [])

  return (
    <div className="mj-scope" style={{ minHeight: '100vh' }}>
      <SeoHead
        title="Pricing — Clientmark Agency CRM & Client Portal"
        description="Transparent monthly and annual INR plans for digital agencies. Start free for up to 3 team members with a 14-day trial on paid tiers."
        canonicalPath="/pricing"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ]}
        schemas={[SOFTWARE_APPLICATION_SCHEMA, buildFaqSchema(PRICING_FAQS)]}
      />
      <MarketingNavbar />

      <section style={{ padding: '140px 20px 64px', textAlign: 'center' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div className="mj-eyebrow" style={{ marginBottom: '12px' }}>
            CLIENTMARK · PRICING
          </div>
          <h1 className="mj-h1" style={{ fontSize: 'clamp(2.3rem, 5.8vw, 4.2rem)' }}>
            Simple plans, <span className="mj-accent-italic">built to scale.</span>
          </h1>
          <p style={{ margin: '18px auto 0', maxWidth: '560px', fontSize: '16px', lineHeight: 1.6, color: '#67635B' }}>
            Every plan includes multi-tenant privacy, custom branding, and your branded client portal.
          </p>

          {/* Animated Monthly / Annual Toggle */}
          <div
            style={{
              marginTop: '30px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px',
              borderRadius: '9999px',
              background: '#F4F1EA',
              border: '1px solid #E7E3DA',
            }}
          >
            <button
              type="button"
              onClick={() => setAnnual(false)}
              style={{
                padding: '8px 18px',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontWeight: 500,
                background: !annual ? '#FFFFFF' : 'transparent',
                color: !annual ? '#0D0D0D' : '#67635B',
                boxShadow: !annual ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '8px 18px',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontWeight: 500,
                background: annual ? '#FFFFFF' : 'transparent',
                color: annual ? '#0D0D0D' : '#67635B',
                boxShadow: annual ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <span>Annual</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  background: 'rgba(227,169,79,0.22)',
                  color: '#8A6337',
                }}
              >
                Save 17%
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Plans Grid */}
      <section style={{ padding: '0 20px 80px' }}>
        <div
          style={{
            maxWidth: '1220px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(255px, 1fr))',
            gap: '20px',
          }}
        >
          {PLANS.map((plan) => {
            const price = annual ? plan.annual : plan.monthly
            return (
              <div key={plan.name} className={`pp-card ${plan.featured ? 'dk' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <h2 className="mj-serif" style={{ fontSize: '26px', margin: 0, color: plan.featured ? '#F8F1DF' : '#0D0D0D' }}>
                    {plan.name}
                  </h2>
                  {plan.badge && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        background: 'rgba(227,169,79,0.22)',
                        color: '#F6E3B8',
                        border: '1px solid rgba(227,169,79,0.4)',
                      }}
                    >
                      <Sparkles size={11} />
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '13.5px', margin: '0 0 22px', color: plan.featured ? 'rgba(248,241,223,0.75)' : '#67635B' }}>
                  {plan.tagline}
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '22px' }}>
                  <span className="mj-display" style={{ fontSize: '36px', fontWeight: 700, letterSpacing: '-0.03em' }}>
                    ₹{price.toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: '13px', opacity: 0.7 }}>/mo</span>
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 26px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                  {plan.features.map((feat) => (
                    <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '13.5px', color: plan.featured ? '#F8F1DF' : '#2E2A22' }}>
                      <Check size={15} color={plan.featured ? '#18E299' : '#0FA76E'} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/register"
                  className={plan.featured ? 'mj-cta-emerald' : 'mj-cta-ink'}
                  style={{ width: '100%', height: '44px', fontSize: '14px' }}
                >
                  <span>{plan.cta}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      {/* Ticket Strip */}
      <section style={{ padding: '0 20px 80px' }}>
        <div
          style={{
            maxWidth: '920px',
            margin: '0 auto',
            borderRadius: '22px',
            border: '1px dashed #DCC29B',
            background: '#FEFAF1',
            padding: '26px 32px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <div className="mj-eyebrow" style={{ color: '#8A6337' }}>FREE TRIAL PASS</div>
            <div className="mj-serif" style={{ fontSize: '24px', color: '#0D0D0D', marginTop: '4px' }}>
              Try your full workspace free for 14 days.
            </div>
          </div>
          <Link to="/register" className="mj-cta-glass">
            <span>Claim free trial</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section style={{ padding: '0 20px 96px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2 className="mj-h2" style={{ textAlign: 'center', marginBottom: '32px' }}>
            Billing questions.
          </h2>
          <FaqAccordion items={PRICING_FAQS} />
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
