import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

/**
 * OnboardingStepper — "Set It Up Your Way"
 * 
 * Interactive 3-step live simulator modeling the real Clientmark Onboarding flow:
 * Step 1: Organization Profile & Industry Specialization
 * Step 2: Departments & Decoupled Roles Blueprint
 * Step 3: Pipeline Stages & Revenue Governance
 */
export default function OnboardingStepper() {
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedIndustry, setSelectedIndustry] = useState('agency')
  const [companyName, setCompanyName] = useState('Apex Digital Studio')
  const [teamSize, setTeamSize] = useState('11-50')

  const industries = {
    agency: {
      label: 'Performance Creative Agency',
      icon: '🎨',
      departments: ['Growth Acquisition', 'Creative Studio', 'Accounts & Delivery'],
      roles: ['Performance Media Buyer', 'Outbound SDR', 'Creative Director', 'Account Lead'],
      pipelines: ['Retainer Deals', 'Performance Audits', 'Creative Deliveries'],
    },
    software: {
      label: 'B2B Software & Cloud Infra',
      icon: '💻',
      departments: ['Inbound Sales', 'Solutions Engineering', 'Customer Success'],
      roles: ['Enterprise AE', 'Inbound SDR', 'Solutions Architect', 'Onboarding Manager'],
      pipelines: ['Enterprise POC', 'Mid-Market Velocity', 'Annual Renewals'],
    },
    consulting: {
      label: 'Strategy & Management Advisory',
      icon: '📊',
      departments: ['Partner Advisory', 'Research & Insights', 'Client Engagement'],
      roles: ['Managing Partner', 'Engagement Director', 'Principal Consultant', 'Data Analyst'],
      pipelines: ['Advisory RFP', 'Retained Governance', 'Transformation Sprint'],
    },
  }

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '0 24px' }}>
      <div
        style={{
          background: 'linear-gradient(180deg, #0C0F17 0%, #080A10 100%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '36px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Accent Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '260px',
            height: '260px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 87, 52, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Stepper Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
          <div>
            <div className="saas-pill" style={{ marginBottom: '8px' }}>
              <span className="saas-pulse-dot" style={{ background: '#38BDF8' }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#E2E8F0' }}>
                Operational Provisioning Wizard
              </span>
            </div>
            <h3 className="saas-h2" style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.2rem)' }}>
              Set up your workspace in three intentional steps.
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '14px', margin: '6px 0 0' }}>
              No blank canvases or rigid pre-packaged menus. Test how Clientmark blueprints your organization:
            </p>
          </div>

          {/* Stepper Progress Tabs */}
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.03)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            {[
              { step: 1, label: '1. Organization' },
              { step: 2, label: '2. Teams & Roles' },
              { step: 3, label: '3. Pipelines' },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                style={{
                  background: currentStep === s.step ? '#FF5734' : 'transparent',
                  color: currentStep === s.step ? '#FFFFFF' : '#94A3B8',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step Content Container */}
        <div style={{ minHeight: '260px' }}>
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', color: '#94A3B8', marginBottom: '8px', fontWeight: 600 }}>
                    Organization Display Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: '#121622',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '14px',
                      fontFamily: 'var(--cm-font-body)',
                      outline: 'none',
                    }}
                  />

                  <div style={{ marginTop: '20px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', color: '#94A3B8', marginBottom: '8px', fontWeight: 600 }}>
                      Select Industry Archetype
                    </label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {Object.keys(industries).map((ind) => (
                        <button
                          key={ind}
                          type="button"
                          onClick={() => setSelectedIndustry(ind)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 14px',
                            background: selectedIndustry === ind ? 'rgba(255, 87, 52, 0.12)' : '#121622',
                            border: `1px solid ${selectedIndustry === ind ? '#FF5734' : 'rgba(255, 255, 255, 0.08)'}`,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: '#FFFFFF',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          <span style={{ fontSize: '20px' }}>{industries[ind].icon}</span>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600 }}>{industries[ind].label}</div>
                            <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                              Pre-configured roles & stage rules
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Blueprint Summary Box */}
                <div
                  style={{
                    background: '#0E121B',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 700, fontFamily: 'var(--cm-font-mono)', textTransform: 'uppercase' }}>
                      Generated Blueprint Preview
                    </span>
                    <h4 style={{ fontSize: '16px', color: '#FFFFFF', margin: '8px 0 14px' }}>
                      {companyName || 'Your Organization'} Workspace
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#94A3B8', margin: 0, lineHeight: 1.6 }}>
                      Based on your selection, Clientmark instantiates an isolated multi-tenant partition with compound indexing on <code style={{ color: '#FF5734' }}>tenantId</code>.
                    </p>

                    <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '12px', color: '#CBD5E1', fontFamily: 'var(--cm-font-mono)' }}>
                      <div>🏢 Tenant: {companyName.toLowerCase().replace(/\s+/g, '-')}.clientmark.app</div>
                      <div style={{ marginTop: '4px' }}>🔒 Auth: Decoupled RBAC Tokens</div>
                      <div style={{ marginTop: '4px' }}>⚡ Database: Compound Shard Indexed</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="saas-btn-primary"
                    style={{ marginTop: '20px', width: '100%', justifyContent: 'center' }}
                  >
                    Continue to Teams & Roles ➔
                  </button>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: '#FF5734', fontWeight: 700, textTransform: 'uppercase' }}>
                    Automated Department Allocations
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                    {industries[selectedIndustry].departments.map((dept, i) => (
                      <div
                        key={i}
                        style={{
                          background: '#121622',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '8px',
                          padding: '12px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
                          <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: 600 }}>{dept}</span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#94A3B8' }}>Active Dept</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    <span style={{ fontSize: '12px', color: '#38BDF8', fontWeight: 700, textTransform: 'uppercase' }}>
                      Decoupled Job Titles Created
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                      {industries[selectedIndustry].roles.map((role, i) => (
                        <span
                          key={i}
                          style={{
                            background: 'rgba(56, 189, 248, 0.1)',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            color: '#38BDF8',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '6px 12px',
                            borderRadius: '6px',
                          }}
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#0E121B',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#38BDF8', fontWeight: 700, fontFamily: 'var(--cm-font-mono)', textTransform: 'uppercase' }}>
                      Why Decoupled RBAC Matters
                    </span>
                    <h4 style={{ fontSize: '16px', color: '#FFFFFF', margin: '8px 0 12px' }}>
                      No Hardcoded "Admin" or "Member" Profiles
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#94A3B8', margin: 0, lineHeight: 1.6 }}>
                      In traditional tools, giving someone pipeline access means making them an admin. In Clientmark,
                      every role is an array of atomic privileges:
                    </p>
                    <ul style={{ margin: '14px 0 0', paddingLeft: '16px', color: '#CBD5E1', fontSize: '12px', lineHeight: 1.8 }}>
                      <li><code>view:lead</code> (restricted to assigned leads or company-wide)</li>
                      <li><code>send:whatsapp</code> (dispatch approved cloud templates)</li>
                      <li><code>transfer:lead</code> (advance stages & trigger webhooks)</li>
                    </ul>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="saas-btn-secondary"
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="saas-btn-primary"
                      style={{ flex: 2, justifyContent: 'center' }}
                    >
                      Configure Pipelines ➔
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: '#10B981', fontWeight: 700, textTransform: 'uppercase' }}>
                    Pipelines Ready for Operation
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                    {industries[selectedIndustry].pipelines.map((pipe, i) => (
                      <div
                        key={i}
                        style={{
                          background: '#121622',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '8px',
                          padding: '14px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '13.5px', color: '#FFFFFF', fontWeight: 600 }}>{pipe}</span>
                          <span style={{ fontSize: '11px', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                            4 Custom Stages
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                          <span style={{ flex: 1, height: '4px', background: '#FF5734', borderRadius: '2px' }} />
                          <span style={{ flex: 1, height: '4px', background: '#38BDF8', borderRadius: '2px' }} />
                          <span style={{ flex: 1, height: '4px', background: '#8B5CF6', borderRadius: '2px' }} />
                          <span style={{ flex: 1, height: '4px', background: '#10B981', borderRadius: '2px' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    background: '#0E121B',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: '#FF5734', fontWeight: 700, fontFamily: 'var(--cm-font-mono)', textTransform: 'uppercase' }}>
                      Ready to Launch
                    </span>
                    <h4 style={{ fontSize: '17px', color: '#FFFFFF', margin: '8px 0 10px' }}>
                      Workspace Architecture Complete
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#94A3B8', margin: 0, lineHeight: 1.6 }}>
                      In real deployment, this entire blueprint is written to your database in under 2 seconds.
                      You can modify stages, add WhatsApp webhooks, and invite staff right away.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="saas-btn-secondary"
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      ← Back
                    </button>
                    <a
                      href="/register"
                      className="saas-btn-primary"
                      style={{ flex: 2, justifyContent: 'center', textDecoration: 'none' }}
                    >
                      Create This Workspace ➔
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
