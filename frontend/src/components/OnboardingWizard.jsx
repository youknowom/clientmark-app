import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Building2,
  Check,
  Plus,
  Trash2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import apiClient from '../api/axiosClient'
import { ClientmarkAiLogo } from './brand/ClientmarkAiLogo'
import '../views/sidebarCSS/onboarding.css'

const INDUSTRIES = [
  'IT Services / Software Development',
  'Digital Marketing / SEO Agency',
  'Real Estate & Construction',
  'Financial Services & Consulting',
  'E-Commerce & Retail',
  'Education & EdTech',
  'Healthcare & Life Sciences',
  'Other Business Services',
]

const TEAM_SIZES = [
  { id: '1', label: 'Solo (1 person)', desc: 'Streamlined personal command center' },
  { id: '2-5', label: '2 – 5 team members', desc: 'Boutique core team with cross-functional roles' },
  { id: '6-15', label: '6 – 15 team members', desc: 'Growing agency with dedicated departments' },
  { id: '16-50', label: '16 – 50 team members', desc: 'Scaled operations with specialized hierarchies' },
  { id: '50+', label: '50+ team members', desc: 'Multi-branch enterprise workspace' },
]

const BUSINESS_GOALS = [
  { id: 'leads', label: 'Lead Funnel & Deal Pipeline', desc: 'Inbound capture, qualification & deal closing' },
  { id: 'projects', label: 'Client Delivery & Projects', desc: 'Milestones, tasks, developer delivery tracking' },
  { id: 'whatsapp', label: 'WhatsApp Client Updates', desc: 'Automated follow-ups & messaging' },
  { id: 'reports', label: 'Team Velocity & Reporting', desc: 'Performance analytics & conversion telemetry' },
]

const COLOR_PRESETS = [
  { hex: '#0FA76E', name: 'Clientmark Emerald' },
  { hex: '#0E3B31', name: 'Forest Pine' },
  { hex: '#26251F', name: 'Editorial Ink' },
  { hex: '#D97706', name: 'Warm Amber' },
  { hex: '#0284C7', name: 'Ocean Blue' },
  { hex: '#6366F1', name: 'Royal Indigo' },
]

const buildFallbackBlueprint = (formData) => {
  const company = formData.companyName?.trim() || 'Your Workspace'
  const industry = formData.industry || 'Other Business Services'
  return {
    industry,
    summary: `${company}: Pre-configured ${industry} workspace with lead pipeline, client portal delivery, and role-based permissions.`,
    recommendedModules: [
      { id: 'leads', name: 'Lead Management', reason: 'Capture incoming leads, qualify prospects, and track deal stages.' },
      { id: 'projects', name: 'Projects & Client Portal', reason: 'Deliver milestones and share live progress with clients.' },
      { id: 'whatsapp', name: 'WhatsApp Messaging', reason: 'Automate follow-ups and client status updates.' },
      { id: 'reports', name: 'Analytics & Reports', reason: 'Monitor pipeline conversion and team delivery velocity.' },
    ],
    departments: [
      { name: 'Sales & Growth', code: 'SALES', description: 'Lead qualification, discovery calls, and deal closing.' },
      { name: 'Client Delivery', code: 'DELIV', description: 'Project execution, milestones, and client communication.' },
      { name: 'Operations', code: 'OPS', description: 'Workspace administration, reporting, and quality assurance.' },
    ],
    roles: [
      {
        roleName: 'Account Executive',
        departmentCode: 'SALES',
        description: 'Manages inbound leads, follow-ups, and deal progression.',
        defaultDashboard: 'sales',
        permissions: ['view:lead-master', 'add:lead', 'view:lead', 'update:lead', 'view:report-master', 'view:bde-lead-report'],
      },
      {
        roleName: 'Project Manager',
        departmentCode: 'DELIV',
        description: 'Coordinates project milestones, tasks, and client portal updates.',
        defaultDashboard: 'developer',
        permissions: ['view:project-master', 'add:project', 'view:project', 'view:report-master', 'view:project-status-report'],
      },
      {
        roleName: 'Telecaller',
        departmentCode: 'SALES',
        description: 'Handles initial lead outreach and call qualification.',
        defaultDashboard: 'telecalling',
        permissions: ['view:lead-master', 'view:lead', 'update:lead', 'view:telecaller-lead-report'],
      },
    ],
    leadPipeline: {
      name: `${industry.split('/')[0].trim()} Pipeline`,
      stages: [
        { name: 'New Lead', category: 'open' },
        { name: 'Telecalling', category: 'in_progress' },
        { name: 'Qualified / Proposal', category: 'in_progress' },
        { name: 'Closed Won', category: 'won' },
        { name: 'Closed Lost', category: 'lost' },
      ],
    },
    brandRecommendation: {
      accentColor: formData.brandColor || '#0FA76E',
      themeName: 'Clientmark Emerald',
    },
    source: 'local_fallback',
  }
}

const OnboardingWizard = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1) // 1: Questions, 2: AI Generating, 3: Review Blueprint, 4: Applying/Success

  const [formData, setFormData] = useState({
    companyName: '',
    industry: 'IT Services / Software Development',
    teamSize: '6-15',
    primaryGoals: ['Lead Funnel & Deal Pipeline', 'Client Delivery & Projects', 'WhatsApp Client Updates'],
    customNotes: '',
    brandColor: '#0FA76E',
  })

  const [blueprint, setBlueprint] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [applying, setApplying] = useState(false)

  // Inline department creation state
  const [newDeptName, setNewDeptName] = useState('')
  const [newDeptCode, setNewDeptCode] = useState('')
  const [showAddDept, setShowAddDept] = useState(false)

  if (!isOpen) return null

  const toggleGoal = (label) => {
    setFormData((prev) => {
      const exists = prev.primaryGoals.includes(label)
      return {
        ...prev,
        primaryGoals: exists ? prev.primaryGoals.filter((g) => g !== label) : [...prev.primaryGoals, label],
      }
    })
  }

  // ── Step 1 -> Step 2: Generate Blueprint ──────────────────────────────────
  const handleGenerateBlueprint = async () => {
    setGenerating(true)
    setCurrentStep(2)

    try {
      const res = await apiClient.post('/onboarding/ai-recommendation', {
        companyName: formData.companyName.trim() || undefined,
        industry: formData.industry,
        teamSize: formData.teamSize,
        primaryGoals: formData.primaryGoals,
        customNotes: formData.customNotes,
      })

      if (res.data?.success && res.data?.blueprint) {
        setBlueprint(res.data.blueprint)
        if (res.data.blueprint.brandRecommendation?.accentColor) {
          setFormData((p) => ({ ...p, brandColor: res.data.blueprint.brandRecommendation.accentColor }))
        }
        setTimeout(() => {
          setGenerating(false)
          setCurrentStep(3)
        }, 1200)
      } else {
        throw new Error('Failed to generate recommendation')
      }
    } catch {
      toast.error('Could not reach AI engine, loading optimal industry template.')
      setBlueprint(buildFallbackBlueprint(formData))
      setGenerating(false)
      setCurrentStep(3)
    }
  }

  // ── Step 3: Admin Customization Handlers ───────────────────────────────────
  const handleRemoveDept = (index) => {
    if (!blueprint?.departments) return
    const updated = blueprint.departments.filter((_, i) => i !== index)
    setBlueprint({ ...blueprint, departments: updated })
  }

  const handleAddDept = () => {
    if (!newDeptName.trim()) return
    const code = newDeptCode.trim().toUpperCase() || newDeptName.trim().substring(0, 3).toUpperCase()
    const updated = [
      ...(blueprint?.departments || []),
      { name: newDeptName.trim(), code, description: 'Custom team department' },
    ]
    setBlueprint({ ...blueprint, departments: updated })
    setNewDeptName('')
    setNewDeptCode('')
    setShowAddDept(false)
  }

  const handleRemoveRole = (index) => {
    if (!blueprint?.roles) return
    const updated = blueprint.roles.filter((_, i) => i !== index)
    setBlueprint({ ...blueprint, roles: updated })
  }

  // ── Step 3 -> Step 4: Apply Approved Blueprint ─────────────────────────────
  const handleApproveAndApply = async () => {
    setApplying(true)

    try {
      const payload = {
        ...blueprint,
        brandRecommendation: {
          accentColor: formData.brandColor,
          themeName: 'Custom Brand',
        },
      }

      const res = await apiClient.post('/onboarding/apply-blueprint', { blueprint: payload })

      if (res.data?.success) {
        toast.success('Workspace customized and launched!')
        setCurrentStep(4)
        setTimeout(() => {
          onClose()
          if (onComplete) onComplete(res.data)
          window.location.reload()
        }, 1800)
      }
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Failed to apply workspace configuration.')
      setApplying(false)
    }
  }

  const handleSkip = async () => {
    try {
      await apiClient.post('/onboarding/skip')
      toast.success('You can configure departments and roles anytime from Settings.')
      onClose()
      if (onComplete) onComplete()
    } catch {
      onClose()
    }
  }

  return (
    <div className="onboarding-overlay">
      <motion.div
        className="onboarding-card"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        style={{ maxWidth: currentStep === 3 ? '780px' : '640px' }}
      >
        {/* ── Top Header ────────────────────────────────────────────── */}
        <div className="onboarding-header">
          <div className="onboarding-brand">
            <ClientmarkAiLogo size={30} variant="badge" />
            <span className="onboarding-brand-text">AI Workspace Setup Copilot</span>
          </div>
          {currentStep !== 4 && (
            <button type="button" className="onboarding-skip-btn" onClick={handleSkip}>
              Skip setup
            </button>
          )}
        </div>

        {/* ── Progress Bar ──────────────────────────────────────────── */}
        <div className="onboarding-progress-bar-wrap">
          <div
            className="onboarding-progress-bar-fill"
            style={{
              width:
                currentStep === 1 ? '33%' : currentStep === 2 ? '66%' : currentStep === 3 ? '90%' : '100%',
            }}
          />
        </div>

        {/* ── Body Content ──────────────────────────────────────────── */}
        <div className="onboarding-body">
          <AnimatePresence mode="wait">
            {/* ═════════ STEP 1: ORGANIZATION CONFIGURATION ═════════ */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span className="onboarding-step-pill">Step 1 of 2</span>
                  <span style={{ fontSize: '12.5px', color: '#6D6A5E', fontWeight: 500 }}>Organization Profile</span>
                </div>

                <h2 className="onboarding-step-title">
                  Tailor Clientmark to <em>your company.</em>
                </h2>
                <p className="onboarding-step-sub">
                  Our AI Copilot will design tailored departments, roles, permissions, and dashboards for your team.
                </p>

                {/* Industry */}
                <div style={{ marginBottom: '18px' }}>
                  <label className="onboarding-label" htmlFor="ob-industry">
                    What is your business industry or niche?
                  </label>
                  <select
                    id="ob-industry"
                    className="onboarding-select"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Team Size */}
                <div style={{ marginBottom: '18px' }}>
                  <label className="onboarding-label">What is your current team size?</label>
                  <div className="onboarding-choice-grid">
                    {TEAM_SIZES.map((ts) => {
                      const isSelected = formData.teamSize === ts.id
                      return (
                        <div
                          key={ts.id}
                          role="button"
                          tabIndex={0}
                          className={`onboarding-choice-card ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setFormData({ ...formData, teamSize: ts.id })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setFormData({ ...formData, teamSize: ts.id })
                            }
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#26251F' }}>{ts.label}</span>
                            {isSelected && (
                              <span
                                style={{
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: '9999px',
                                  background: '#0FA76E',
                                  color: '#FFFFFF',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Check size={11} strokeWidth={3} />
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#6D6A5E', marginTop: '3px', lineHeight: 1.35 }}>
                            {ts.desc}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Primary Goals */}
                <div style={{ marginBottom: '18px' }}>
                  <label className="onboarding-label">What are your primary business goals?</label>
                  <div className="onboarding-choice-grid">
                    {BUSINESS_GOALS.map((bg) => {
                      const isChecked = formData.primaryGoals.includes(bg.label)
                      return (
                        <div
                          key={bg.id}
                          role="checkbox"
                          aria-checked={isChecked}
                          tabIndex={0}
                          className={`onboarding-choice-card ${isChecked ? 'is-selected' : ''}`}
                          onClick={() => toggleGoal(bg.label)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              toggleGoal(bg.label)
                            }
                          }}
                          style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}
                        >
                          <div
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '5px',
                              border: `1.5px solid ${isChecked ? '#0FA76E' : '#CFCAC0'}`,
                              background: isChecked ? '#0FA76E' : '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#FFFFFF',
                              flexShrink: 0,
                              marginTop: '1px',
                            }}
                          >
                            {isChecked && <Check size={12} strokeWidth={3} />}
                          </div>
                          <div>
                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#26251F' }}>{bg.label}</div>
                            <div style={{ fontSize: '11.5px', color: '#6D6A5E', marginTop: '2px', lineHeight: 1.35 }}>
                              {bg.desc}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Notes */}
                <div>
                  <label className="onboarding-label" htmlFor="ob-notes">
                    Specific workflow or delivery requirements (Optional)
                  </label>
                  <input
                    id="ob-notes"
                    type="text"
                    className="onboarding-input"
                    value={formData.customNotes}
                    onChange={(e) => setFormData({ ...formData, customNotes: e.target.value })}
                    placeholder="e.g. Custom milestone previews for clients and strict telecaller quotas"
                  />
                </div>
              </motion.div>
            )}

            {/* ═════════ STEP 2: GENERATING ANIMATION ═════════ */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                style={{ textAlign: 'center', padding: '42px 20px' }}
              >
                <div style={{ margin: '0 auto 18px', display: 'flex', justifyContent: 'center' }}>
                  <ClientmarkAiLogo size={78} variant="hero" />
                </div>
                <h3 className="onboarding-step-title" style={{ fontSize: '28px', marginBottom: '8px' }}>
                  Synthesizing your <em>workspace blueprint.</em>
                </h3>
                <p style={{ fontSize: '13.5px', color: '#6D6A5E', maxWidth: '420px', margin: '0 auto 24px', lineHeight: 1.55 }}>
                  Recommending optimal departments, custom roles, dashboard permissions, and pipeline stages for{' '}
                  <strong style={{ color: '#26251F' }}>{formData.industry}</strong>...
                </p>

                <div
                  style={{
                    maxWidth: '340px',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    textAlign: 'left',
                  }}
                >
                  {[
                    'Mapping departments & reporting hierarchy',
                    'Configuring 35+ RBAC role permissions',
                    'Preparing lead pipeline & client portal defaults',
                  ].map((label, idx) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.28, duration: 0.35 }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '9px 12px',
                        background: '#FFFFFF',
                        border: '1px solid #E7E3DA',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        color: '#26251F',
                        fontWeight: 500,
                      }}
                    >
                      <motion.span
                        animate={{ scale: [1, 1.35, 1], opacity: [0.55, 1, 0.55] }}
                        transition={{ duration: 1.4, repeat: Infinity, delay: idx * 0.3 }}
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '9999px',
                          background: '#0FA76E',
                          flexShrink: 0,
                        }}
                      />
                      {label}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ═════════ STEP 3: INTERACTIVE PREVIEW & APPROVAL GATE ═════════ */}
            {currentStep === 3 && blueprint && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
              >
                {/* AI Executive Summary Banner */}
                <div className="ai-summary-card">
                  <div className="ai-summary-badge">
                    <Sparkles size={11} /> Step 2 of 2 · AI Blueprint Recommendation
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
                      fontSize: '24px',
                      fontWeight: 500,
                      margin: '0 0 6px 0',
                      color: '#FFFFFF',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    Proposed Workspace Architecture
                  </h3>
                  <p style={{ fontSize: '13px', margin: 0, color: 'rgba(255, 255, 255, 0.86)', lineHeight: '1.5' }}>
                    {blueprint.summary}
                  </p>
                </div>

                {/* Recommended Modules */}
                <div style={{ marginBottom: '22px' }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F', margin: '0 0 10px 0' }}>
                    1. Recommended Workspace Modules
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                    {(blueprint.recommendedModules || []).map((mod) => (
                      <div key={mod.id} className="blueprint-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <CheckCircle2 size={15} style={{ color: '#0FA76E', flexShrink: 0 }} />
                          <strong style={{ fontSize: '13px', color: '#26251F' }}>{mod.name}</strong>
                        </div>
                        <p style={{ fontSize: '12px', color: '#6D6A5E', margin: 0, lineHeight: '1.45' }}>
                          {mod.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proposed Departments */}
                <div style={{ marginBottom: '22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F', margin: 0 }}>
                      2. Proposed Organization Departments
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddDept(!showAddDept)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#0E3B31',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Plus size={14} /> Add Department
                    </button>
                  </div>

                  {showAddDept && (
                    <div
                      style={{
                        background: '#FFFFFF',
                        padding: '12px',
                        borderRadius: '10px',
                        border: '1px solid #E7E3DA',
                        marginBottom: '12px',
                        display: 'flex',
                        gap: '8px',
                      }}
                    >
                      <input
                        type="text"
                        className="onboarding-input"
                        placeholder="Department Name (e.g. Finance)"
                        value={newDeptName}
                        onChange={(e) => setNewDeptName(e.target.value)}
                        style={{ flex: 2, padding: '7px 10px', fontSize: '12.5px' }}
                      />
                      <input
                        type="text"
                        className="onboarding-input"
                        placeholder="Code (FIN)"
                        value={newDeptCode}
                        onChange={(e) => setNewDeptCode(e.target.value)}
                        style={{ width: '90px', padding: '7px 10px', fontSize: '12.5px' }}
                      />
                      <button
                        type="button"
                        onClick={handleAddDept}
                        className="onboarding-primary-btn"
                        style={{ padding: '7px 14px', fontSize: '12.5px' }}
                      >
                        Add
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {(blueprint.departments || []).map((dept, idx) => (
                      <span key={dept.name} className="dept-tag">
                        <Building2 size={13} style={{ color: '#6D6A5E' }} />
                        {dept.name}
                        {dept.code && <span className="dept-tag-code">{dept.code}</span>}
                        <Trash2
                          size={13}
                          style={{ color: '#9C9789', cursor: 'pointer', marginLeft: '2px' }}
                          onClick={() => handleRemoveDept(idx)}
                        />
                      </span>
                    ))}
                  </div>
                </div>

                {/* Proposed Custom Roles */}
                <div style={{ marginBottom: '22px' }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F', margin: '0 0 10px 0' }}>
                    3. Tailored Roles & Assigned Workspaces
                  </h4>
                  <div>
                    {(blueprint.roles || []).map((role, idx) => (
                      <div key={role.roleName} className="role-preview-card">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                            <strong style={{ fontSize: '13px', color: '#26251F' }}>{role.roleName}</strong>
                            <span className="role-badge-view">
                              {role.defaultDashboard || 'workspace'} dashboard
                            </span>
                          </div>
                          <p style={{ fontSize: '12px', color: '#6D6A5E', margin: 0 }}>
                            {role.description} • <em>{role.permissions?.length || 0} permissions assigned</em>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(idx)}
                          style={{ background: 'none', border: 'none', color: '#9C9789', cursor: 'pointer', padding: '4px' }}
                          title="Remove role"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Brand Color Swatch */}
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F', margin: '0 0 8px 0' }}>
                    4. Brand Identity Theme
                  </h4>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {COLOR_PRESETS.map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() => setFormData({ ...formData, brandColor: col.hex })}
                        title={col.name}
                        aria-label={col.name}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: col.hex,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: formData.brandColor === col.hex ? '2.5px solid #26251F' : '2px solid #FFFFFF',
                          boxShadow: '0 2px 6px rgba(38, 37, 31, 0.16)',
                          padding: 0,
                        }}
                      >
                        {formData.brandColor === col.hex && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                      </button>
                    ))}
                    <span style={{ fontSize: '12.5px', color: '#6D6A5E', marginLeft: '4px' }}>
                      Selected accent color
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═════════ STEP 4: CELEBRATION / SUCCESS ═════════ */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: 'center', padding: '44px 20px' }}
              >
                <div
                  style={{
                    width: '58px',
                    height: '58px',
                    borderRadius: '50%',
                    background: '#ECFDF5',
                    color: '#0FA76E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    border: '1px solid rgba(15, 167, 110, 0.25)',
                  }}
                >
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="onboarding-step-title" style={{ fontSize: '28px', marginBottom: '8px' }}>
                  Workspace <em>ready.</em>
                </h3>
                <p style={{ fontSize: '13.5px', color: '#6D6A5E', maxWidth: '420px', margin: '0 auto', lineHeight: 1.55 }}>
                  Your custom departments, role permissions, and workspace layouts have been configured. Redirecting to your
                  dashboard...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Sticky Editorial Footer ───────────────────────────────── */}
        {currentStep === 1 && (
          <div className="onboarding-footer" style={{ justifyContent: 'flex-end' }}>
            <button type="button" onClick={handleGenerateBlueprint} className="onboarding-primary-btn">
              <Sparkles size={15} style={{ color: '#6EE7B7' }} />
              Generate AI Blueprint
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        {currentStep === 3 && blueprint && (
          <div className="onboarding-footer">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              disabled={applying}
              className="onboarding-back-btn"
            >
              Back to Profile
            </button>

            <button
              type="button"
              onClick={handleApproveAndApply}
              disabled={applying}
              className="onboarding-primary-btn"
            >
              <CheckCircle2 size={15} />
              {applying ? 'Provisioning Workspace...' : 'Approve & Launch Workspace'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default OnboardingWizard
