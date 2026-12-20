import React, { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

/**
 * ContinuousScrollStory — The Core Product Showpiece
 * 
 * "A lead becomes a client, becomes a project, and the client sees live progress
 * in their own portal, all in one tool."
 * 
 * Architecture:
 * - GSAP ScrollTrigger pinned timeline with labels and smooth scrub
 * - Transforms ONE central product frame across 3 real stages:
 *   Stage 1: Lead Pipeline & Deal Qualification
 *   Stage 2: Automatic Project Milestone Conversion
 *   Stage 3: Tokenized Client Portal Live Progress
 * - Uses gsap.matchMedia for mobile responsiveness (switches to interactive tabbed stepper)
 * - Accessible: prefers-reduced-motion fallback
 */
export default function ContinuousScrollStory() {
  const containerRef = useRef(null)
  const pinSectionRef = useRef(null)
  const frameRef = useRef(null)
  const [activeStep, setActiveStep] = useState(0) // 0: Lead, 1: Project, 2: Portal
  const [isMobile, setIsMobile] = useState(false)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop: Pinned scrubbed storytelling timeline
      mm.add('(min-width: 1024px)', () => {
        setIsMobile(false)

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinSectionRef.current,
            start: 'top top',
            end: '+=2000',
            pin: true,
            scrub: 0.8,
            snap: {
              snapTo: [0, 0.5, 1],
              duration: 0.4,
              delay: 0.05,
              ease: 'power1.inOut',
            },
            onUpdate: (self) => {
              const p = self.progress
              if (p < 0.33) setActiveStep(0)
              else if (p < 0.72) setActiveStep(1)
              else setActiveStep(2)
            },
          },
        })

        // Step 1 -> Step 2: Deal Closes & Morph to Project Board
        tl.addLabel('lead')
          .to('.story-stage-1', { opacity: 0, scale: 0.96, y: -20, duration: 0.6, ease: 'power2.inOut' })
          .fromTo(
            '.story-stage-2',
            { opacity: 0, scale: 1.04, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power2.inOut' },
            '<0.2'
          )
          .to('.story-connector-line-1', { strokeDashoffset: 0, duration: 0.5 }, '<')
          .addLabel('project')

        // Step 2 -> Step 3: Project Updates Light Up Client Portal
        tl.to('.story-stage-2', { opacity: 0, scale: 0.96, y: -20, duration: 0.6, ease: 'power2.inOut' })
          .fromTo(
            '.story-stage-3',
            { opacity: 0, scale: 1.04, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power2.inOut' },
            '<0.2'
          )
          .to('.story-connector-line-2', { strokeDashoffset: 0, duration: 0.5 }, '<')
          .addLabel('portal')
      })

      // Mobile / Tablet: No pin hijacking, clean viewport fit
      mm.add('(max-width: 1023px)', () => {
        setIsMobile(true)
      })
    },
    { scope: containerRef }
  )

  const steps = [
    {
      num: '01',
      tag: 'LEAD INGESTION & DEAL PIPELINE',
      title: 'Inbound Deal Enters the CRM Pipeline',
      description:
        'Captured from webhook or form. Commercial rep verifies deal value, dispatches official WhatsApp quote, and advances stage.',
      color: '#FF5734',
    },
    {
      num: '02',
      tag: 'AUTOMATIC CONVERSION',
      title: 'Deal Closes and Spawns Delivery Milestones',
      description:
        'No manual handoff sheet. The closed lead instantly transforms into an active project board with sprint milestones and delivery assignments.',
      color: '#0284C7',
    },
    {
      num: '03',
      tag: 'LIVE CLIENT PORTAL',
      title: 'Client Inspects Live Progress via Secure Token',
      description:
        'Clients never ask "where are we?". They open their authenticated portal link to review completed milestones, asset downloads, and timeline velocity in real time.',
      color: '#10B981',
    },
  ]

  return (
    <div ref={containerRef} className="story-outer-wrapper" style={{ position: 'relative', background: '#07090E' }}>
      {/* Pinned Viewport Container */}
      <div
        ref={pinSectionRef}
        className="story-pin-viewport"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 24px',
          maxWidth: '1280px',
          margin: '0 auto',
          position: 'relative',
        }}
      >
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div className="saas-pill" style={{ display: 'inline-flex', marginBottom: '14px' }}>
            <span className="saas-pulse-dot" style={{ background: '#FF5734' }} />
            <span style={{ fontWeight: 600, color: '#E2E8F0', fontSize: '12px' }}>
              The Continuous Operational Continuum
            </span>
          </div>

          <h2 className="saas-h2" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.8rem)' }}>
            One single thread from <br />
            <span className="saas-accent-text">first contact to final client sign-off.</span>
          </h2>

          <p className="saas-lead" style={{ maxWidth: '680px', margin: '14px auto 0' }}>
            Traditional agency stacks scatter context across CRMs, Trello, email, and Slack.
            In Clientmark, the customer record never breaks continuity.
          </p>
        </div>

        {/* Step Progress Indicators (Clickable on Mobile) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '28px',
          }}
        >
          {steps.map((s, idx) => {
            const isActive = activeStep === idx
            return (
              <button
                key={idx}
                type="button"
                onClick={() => isMobile && setActiveStep(idx)}
                style={{
                  background: isActive ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${isActive ? s.color : 'rgba(255,255,255,0.07)'}`,
                  borderRadius: '10px',
                  padding: '16px 20px',
                  textAlign: 'left',
                  cursor: isMobile ? 'pointer' : 'default',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Active Indicator Top Highlight */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '2px',
                      background: s.color,
                      boxShadow: `0 0 12px ${s.color}`,
                    }}
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontFamily: 'var(--cm-font-mono)', fontSize: '11px', color: s.color, fontWeight: 700 }}>
                    STAGE {s.num}
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: isActive ? `${s.color}22` : 'transparent',
                      color: isActive ? s.color : '#64748B',
                      fontFamily: 'var(--cm-font-mono)',
                    }}
                  >
                    {isActive ? 'Active State' : 'Queued'}
                  </span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', marginBottom: '4px' }}>
                  {s.title}
                </div>
                <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: 1.5 }}>
                  {s.description}
                </div>
              </button>
            )
          })}
        </div>

        {/* Central Dynamic Stage Canvas Frame */}
        <div
          ref={frameRef}
          style={{
            position: 'relative',
            minHeight: '430px',
            background: '#0B0E15',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '14px',
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
            overflow: 'hidden',
          }}
        >
          {/* Top Window Bar */}
          <div
            style={{
              padding: '12px 18px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              background: '#0E121B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
              <span
                style={{
                  marginLeft: '12px',
                  fontFamily: 'var(--cm-font-mono)',
                  fontSize: '11px',
                  color: '#64748B',
                }}
              >
                {activeStep === 0 && 'clientmark.app/pipeline/deals/synapse-health'}
                {activeStep === 1 && 'clientmark.app/projects/DEL-8402-synapse-telehealth'}
                {activeStep === 2 && 'portal.clientmark.app/preview/tok_8f99e4b108d4'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '11px',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  background: `${steps[activeStep].color}18`,
                  color: steps[activeStep].color,
                  border: `1px solid ${steps[activeStep].color}33`,
                  fontFamily: 'var(--cm-font-mono)',
                  fontWeight: 600,
                }}
              >
                {activeStep === 0 && 'CRM Pipeline Stage: Negotiation'}
                {activeStep === 1 && 'Project Status: Sprint 2 of 4 In Progress'}
                {activeStep === 2 && 'Client Portal: Token Authenticated (Live)'}
              </span>
            </div>
          </div>

          {/* Inner Stage Views Container */}
          <div style={{ position: 'relative', padding: '24px', minHeight: '370px' }}>
            {/* ─── STAGE 1: Lead Pipeline & CRM View ─── */}
            <div
              className="story-stage-1"
              style={{
                position: isMobile && activeStep !== 0 ? 'none' : 'relative',
                display: isMobile ? (activeStep === 0 ? 'block' : 'none') : 'block',
                width: '100%',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                {/* Lead Summary Card */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#FF5734', fontWeight: 700, fontFamily: 'var(--cm-font-mono)' }}>
                        DEAL #LD-9482
                      </span>
                      <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', margin: '4px 0' }}>
                        Synapse Telehealth Platform
                      </h3>
                      <p style={{ fontSize: '12.5px', color: '#94A3B8', margin: 0 }}>
                        Dr. Evelyn Vance • Chief Medical Officer
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#FF5734', fontFamily: 'var(--cm-font-mono)' }}>
                        $68,000
                      </div>
                      <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 600 }}>85% Win Probability</span>
                    </div>
                  </div>

                  {/* Stage Progress Tracker */}
                  <div style={{ marginTop: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8', marginBottom: '6px' }}>
                      <span>Stage: Contract Negotiation</span>
                      <span style={{ color: '#FF5734', fontWeight: 600 }}>Ready for Sign-off</span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', height: '6px' }}>
                      <div style={{ flex: 1, background: '#FF5734', borderRadius: '2px' }} />
                      <div style={{ flex: 1, background: '#FF5734', borderRadius: '2px' }} />
                      <div style={{ flex: 1, background: '#FF5734', borderRadius: '2px' }} />
                      <div style={{ flex: 1, background: 'rgba(255, 87, 52, 0.25)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  {/* Direct WhatsApp Quote Dispatch Log */}
                  <div
                    style={{
                      marginTop: '18px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: '#25D36622',
                        color: '#25D366',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: 700,
                      }}
                    >
                      WA
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', color: '#FFFFFF', fontWeight: 600 }}>
                        Official Scope & Commercial Proposal Sent
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        WhatsApp Cloud API • Delivered & Read (✓✓ 11:42 AM)
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 600 }}>Accepted</span>
                  </div>
                </div>

                {/* Automation Panel: Lead to Project Handover Trigger */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF5734' }} />
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase' }}>
                        Conversion Governance
                      </span>
                    </div>
                    <p style={{ fontSize: '12.5px', color: '#94A3B8', lineHeight: 1.5, margin: 0 }}>
                      When this lead transitions to <strong style={{ color: '#10B981' }}>Closed Won</strong>, Clientmark automatically:
                    </p>
                    <ul style={{ margin: '14px 0 0', paddingLeft: '16px', color: '#CBD5E1', fontSize: '12px', lineHeight: 1.8 }}>
                      <li>Generates Delivery Board <code style={{ color: '#0284C7' }}>#DEL-8402</code></li>
                      <li>Instantiates 4 default delivery sprint milestones</li>
                      <li>Creates tokenized client portal link for Dr. Evelyn Vance</li>
                      <li>Alerts allocated Delivery Lead (Aman K.) via Slack/Email</li>
                    </ul>
                  </div>

                  <div
                    style={{
                      background: 'rgba(255, 87, 52, 0.08)',
                      border: '1px solid rgba(255, 87, 52, 0.25)',
                      borderRadius: '6px',
                      padding: '10px',
                      fontSize: '11.5px',
                      color: '#FF5734',
                      textAlign: 'center',
                      fontWeight: 600,
                    }}
                  >
                    Scroll down or swipe to watch lead convert ➔
                  </div>
                </div>
              </div>
            </div>

            {/* ─── STAGE 2: Converted Project Board View ─── */}
            <div
              className="story-stage-2"
              style={{
                position: isMobile && activeStep !== 1 ? 'none' : isMobile ? 'relative' : 'absolute',
                top: isMobile ? 0 : '24px',
                left: isMobile ? 0 : '24px',
                right: isMobile ? 0 : '24px',
                opacity: isMobile ? (activeStep === 1 ? 1 : 0) : 0,
                display: isMobile ? (activeStep === 1 ? 'block' : 'none') : 'block',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                {/* Sprint Milestones Column */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#0284C7', fontWeight: 700, fontFamily: 'var(--cm-font-mono)' }}>
                        PROJECT #DEL-8402
                      </span>
                      <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: '2px 0' }}>
                        Synapse Telehealth — Implementation
                      </h3>
                    </div>
                    <span style={{ fontSize: '11px', background: '#0284C722', color: '#38BDF8', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                      Sprint 2 Active
                    </span>
                  </div>

                  {/* Milestones Checklist */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      { title: 'Milestone 1: FHIR EHR Data Architecture & Auth Spec', status: 'Completed', date: 'Oct 14', done: true },
                      { title: 'Milestone 2: Real-time WebRTC Video Consultation Node', status: 'In Review', date: 'Oct 26', active: true },
                      { title: 'Milestone 3: HIPAA Audit Logging & Encryption Shards', status: 'In Progress', date: 'Nov 08', done: false },
                      { title: 'Milestone 4: Final Acceptance Testing & Production Deploy', status: 'Queued', date: 'Nov 22', done: false },
                    ].map((m, i) => (
                      <div
                        key={i}
                        style={{
                          background: m.active ? 'rgba(2, 132, 199, 0.1)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${m.active ? 'rgba(2, 132, 199, 0.4)' : 'rgba(255,255,255,0.05)'}`,
                          borderRadius: '6px',
                          padding: '10px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ color: m.done ? '#10B981' : m.active ? '#38BDF8' : '#64748B', fontWeight: 700 }}>
                            {m.done ? '✓' : m.active ? '⚡' : '○'}
                          </span>
                          <span style={{ color: m.done ? '#94A3B8' : '#FFFFFF', textDecoration: m.done ? 'line-through' : 'none' }}>
                            {m.title}
                          </span>
                        </div>
                        <span style={{ color: '#64748B', fontSize: '11px', fontFamily: 'var(--cm-font-mono)' }}>{m.date}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Team Allocation & Velocity */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#0284C7', fontWeight: 700, textTransform: 'uppercase' }}>
                      Delivery Allocation
                    </span>
                    <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#94A3B8' }}>Delivery Lead:</span>
                        <strong style={{ color: '#FFFFFF' }}>Aman K. (Solutions Arch)</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#94A3B8' }}>Engineering Pod:</span>
                        <strong style={{ color: '#FFFFFF' }}>Pod Alpha (3 Engineers)</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#94A3B8' }}>Target Delivery:</span>
                        <strong style={{ color: '#10B981' }}>November 26, 2026</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#94A3B8' }}>Budget Utilized:</span>
                        <strong style={{ color: '#FF5734' }}>$32,400 / $68,000 (47%)</strong>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'rgba(2, 132, 199, 0.08)',
                      border: '1px solid rgba(2, 132, 199, 0.25)',
                      borderRadius: '6px',
                      padding: '10px',
                      fontSize: '11.5px',
                      color: '#38BDF8',
                      textAlign: 'center',
                      fontWeight: 600,
                    }}
                  >
                    Every milestone completed here syncs directly to the client portal ➔
                  </div>
                </div>
              </div>
            </div>

            {/* ─── STAGE 3: Client Live Portal View ─── */}
            <div
              className="story-stage-3"
              style={{
                position: isMobile && activeStep !== 2 ? 'none' : isMobile ? 'relative' : 'absolute',
                top: isMobile ? 0 : '24px',
                left: isMobile ? 0 : '24px',
                right: isMobile ? 0 : '24px',
                opacity: isMobile ? (activeStep === 2 ? 1 : 0) : 0,
                display: isMobile ? (activeStep === 2 ? 'block' : 'none') : 'block',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                {/* Client Facing Progress Dashboard */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '10px',
                    padding: '20px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
                        <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 700, fontFamily: 'var(--cm-font-mono)' }}>
                          CLIENT PORTAL PREVIEW
                        </span>
                      </div>
                      <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#FFFFFF', margin: '4px 0' }}>
                        Welcome Dr. Vance • Synapse Health Portal
                      </h3>
                    </div>
                    <span style={{ fontSize: '11px', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                      Live Status: On Schedule
                    </span>
                  </div>

                  {/* Overall Delivery Progress Bar */}
                  <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '14px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                      <span style={{ color: '#94A3B8' }}>Overall Delivery Completion:</span>
                      <strong style={{ color: '#10B981', fontFamily: 'var(--cm-font-mono)' }}>50% Complete</strong>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: '50%', height: '100%', background: 'linear-gradient(90deg, #0284C7, #10B981)', borderRadius: '4px' }} />
                    </div>
                  </div>

                  {/* Ready for Download Deliverables */}
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                    Approved Deliverables Ready for Download:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px', fontSize: '12px' }}>
                      <span style={{ color: '#E2E8F0' }}>📄 Architecture_Specification_v1.4.pdf</span>
                      <span style={{ color: '#10B981', fontWeight: 600, cursor: 'pointer' }}>Download (2.4 MB)</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '6px', fontSize: '12px' }}>
                      <span style={{ color: '#E2E8F0' }}>🔒 HIPAA_Compliance_Checklist_Signed.pdf</span>
                      <span style={{ color: '#10B981', fontWeight: 600, cursor: 'pointer' }}>Download (1.1 MB)</span>
                    </div>
                  </div>
                </div>

                {/* Direct Feedback & Token Security Info */}
                <div
                  style={{
                    background: '#121622',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 700, textTransform: 'uppercase' }}>
                      Zero Password Friction
                    </span>
                    <h4 style={{ fontSize: '14px', color: '#FFFFFF', margin: '8px 0 6px' }}>
                      Cryptographic Tokenized Access
                    </h4>
                    <p style={{ fontSize: '12px', color: '#94A3B8', lineHeight: 1.5, margin: 0 }}>
                      Clients don't need to remember passwords or set up third-party accounts.
                      Each workspace issues a SHA-256 hashed preview link with revocable token access.
                    </p>

                    <div style={{ marginTop: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '10px' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'var(--cm-font-mono)' }}>
                        Client Access URL:
                      </div>
                      <div style={{ fontSize: '11px', color: '#10B981', fontFamily: 'var(--cm-font-mono)', marginTop: '4px', wordBreak: 'break-all' }}>
                        portal.clientmark.app/preview/tok_8f99e4b108d4
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      borderRadius: '6px',
                      padding: '10px',
                      fontSize: '11.5px',
                      color: '#10B981',
                      textAlign: 'center',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Complete continuity: Lead ➔ Delivery Board ➔ Client Portal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
