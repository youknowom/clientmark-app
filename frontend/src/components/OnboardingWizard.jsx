import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Building2,
  Users2,
  FolderKanban,
  UserCheck,
  BarChart3,
  MessageSquare,
  Check,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Palette,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import apiClient from '../api/axiosClient'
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
  { hex: '#6366F1', name: 'Royal Indigo' },
  { hex: '#E05E3A', name: 'Terracotta' },
  { hex: '#059669', name: 'Emerald' },
  { hex: '#0284C7', name: 'Ocean Blue' },
  { hex: '#7C3AED', name: 'Violet' },
  { hex: '#1E293B', name: 'Midnight Slate' },
]

const OnboardingWizard = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1) // 1: Questions, 2: AI Generating, 3: Review Blueprint, 4: Applying/Success
  const [setupMode, setSetupMode] = useState('ai_copilot') // 'ai_copilot' | 'manual'

  const [formData, setFormData] = useState({
    companyName: '',
    industry: 'IT Services / Software Development',
    teamSize: '6-15',
    primaryGoals: ['Lead Funnel & Deal Pipeline', 'Client Delivery & Projects', 'WhatsApp Client Updates'],
    customNotes: '',
    brandColor: '#6366F1',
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
      toast.error(err?.response?.data?.message || 'Failed to apply workspace configuration.')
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
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        style={{ maxWidth: currentStep === 3 ? '780px' : '620px' }}
      >
        {/* ── Top Header ────────────────────────────────────────────── */}
        <div className="onboarding-header">
          <div className="onboarding-brand">
            <div className="onboarding-brand-icon" style={{ background: 'var(--primary-color, #E05E3A)' }}>
              <Sparkles size={16} color="white" />
            </div>
            <span className="onboarding-brand-text">AI Workspace Setup Copilot</span>
          </div>
          {currentStep !== 4 && (
            <button className="onboarding-skip-btn" onClick={handleSkip}>
              Skip Setup
            </button>
          )}
        </div>

        {/* ── Progress Bar ──────────────────────────────────────────── */}
        <div className="onboarding-progress-bar-wrap">
          <div
            className="onboarding-progress-bar-fill"
            style={{
              width:
                currentStep === 1 ? '30%' : currentStep === 2 ? '65%' : currentStep === 3 ? '90%' : '100%',
            }}
          />
        </div>

        {/* ── Body Content ──────────────────────────────────────────── */}
        <div className="onboarding-body" style={{ overflowY: 'auto', maxHeight: '72vh', padding: '28px 32px' }}>
          <AnimatePresence mode="wait">
            {/* ═════════ STEP 1: ORGANIZATION CONFIGURATION ═════════ */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span
                    style={{
                      background: '#EEF2FF',
                      color: '#4F46E5',
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                    }}
                  >
                    Step 1 of 2
                  </span>
                  <span style={{ fontSize: '13px', color: '#6B7280' }}>Organization Profile</span>
                </div>
                <h2 className="onboarding-step-title" style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: '0 0 6px 0' }}>
                  Tailor Clientmark to your company
                </h2>
                <p style={{ fontSize: '13.5px', color: '#6B7280', margin: '0 0 20px 0' }}>
                  Our AI Copilot will design tailored departments, roles, permissions, and dashboards for your team.
                </p>

                {/* Industry */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                    What is your business industry or niche?
                  </label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      fontSize: '13.5px',
                      outline: 'none',
                    }}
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
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                    What is your current team size?
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                    {TEAM_SIZES.map((ts) => {
                      const isSelected = formData.teamSize === ts.id
                      return (
                        <div
                          key={ts.id}
                          onClick={() => setFormData({ ...formData, teamSize: ts.id })}
                          style={{
                            border: `1.5px solid ${isSelected ? 'var(--primary-color, #E05E3A)' : '#E5E7EB'}`,
                            background: isSelected ? 'rgba(224, 94, 58, 0.04)' : '#FFFFFF',
                            borderRadius: '10px',
                            padding: '10px 14px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div style={{ fontSize: '13px', fontWeight: 600, color: isSelected ? '#111827' : '#374151' }}>
                            {ts.label}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '2px' }}>{ts.desc}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Primary Goals */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                    What are your primary business goals?
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                    {BUSINESS_GOALS.map((bg) => {
                      const isChecked = formData.primaryGoals.includes(bg.label)
                      return (
                        <div
                          key={bg.id}
                          onClick={() => toggleGoal(bg.label)}
                          style={{
                            border: `1.5px solid ${isChecked ? '#6366F1' : '#E5E7EB'}`,
                            background: isChecked ? 'rgba(99, 102, 241, 0.04)' : '#FFFFFF',
                            borderRadius: '10px',
                            padding: '10px 14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                          }}
                        >
                          <div
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '4px',
                              border: `1.5px solid ${isChecked ? '#6366F1' : '#D1D5DB'}`,
                              background: isChecked ? '#6366F1' : 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              flexShrink: 0,
                              marginTop: '2px',
                            }}
                          >
                            {isChecked && <Check size={12} strokeWidth={3} />}
                          </div>
                          <div>
                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E293B' }}>{bg.label}</div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>{bg.desc}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Notes */}
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                    Specific workflow or delivery requirements (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.customNotes}
                    onChange={(e) => setFormData({ ...formData, customNotes: e.target.value })}
                    placeholder="e.g. We require custom milestone previews for clients and strict telecaller quotas"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={handleGenerateBlueprint}
                    style={{
                      background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(67, 56, 202, 0.35)',
                    }}
                  >
                    <Sparkles size={16} style={{ color: '#FCD34D' }} />
                    Generate AI Blueprint
                  </button>
                </div>
              </motion.div>
            )}

            {/* ═════════ STEP 2: GENERATING ANIMATION ═════════ */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ textAlign: 'center', padding: '60px 20px' }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, #4338CA 0%, #6366F1 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                    boxShadow: '0 10px 25px rgba(99, 102, 241, 0.4)',
                    animation: 'cm-bounce 1.5s infinite',
                  }}
                >
                  <Sparkles size={32} color="#FCD34D" />
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                  Synthesizing Your Organization Blueprint
                </h3>
                <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '420px', margin: '0 auto' }}>
                  Recommending optimal departments, custom roles, dashboard permissions, and pipeline stages for{' '}
                  <strong>{formData.industry}</strong>...
                </p>
                <style>{`
                  @keyframes cm-bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-8px); }
                  }
                `}</style>
              </motion.div>
            )}

            {/* ═════════ STEP 3: INTERACTIVE PREVIEW & APPROVAL GATE ═════════ */}
            {currentStep === 3 && blueprint && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                {/* AI Executive Summary Banner */}
                <div className="ai-summary-card">
                  <div className="ai-summary-badge">
                    <Sparkles size={12} /> AI Setup Assistant Recommendation
                  </div>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
                    Proposed Workspace Architecture
                  </h3>
                  <p style={{ fontSize: '13px', margin: 0, color: 'rgba(255, 255, 255, 0.85)', lineHeight: '1.45' }}>
                    {blueprint.summary}
                  </p>
                </div>

                {/* Recommended Modules */}
                <div style={{ marginBottom: '22px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', margin: '0 0 10px 0' }}>
                    1. Recommended Workspace Modules
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                    {(blueprint.recommendedModules || []).map((mod) => (
                      <div key={mod.id} className="blueprint-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <CheckCircle2 size={16} style={{ color: '#10B981' }} />
                          <strong style={{ fontSize: '13.5px', color: '#0F172A' }}>{mod.name}</strong>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748B', margin: 0, lineHeight: '1.4' }}>
                          {mod.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proposed Departments */}
                <div style={{ marginBottom: '22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                      2. Proposed Organization Departments
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddDept(!showAddDept)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#4F46E5',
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
                    <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '12px', display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Department Name (e.g. Finance)"
                        value={newDeptName}
                        onChange={(e) => setNewDeptName(e.target.value)}
                        style={{ flex: 2, padding: '6px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      <input
                        type="text"
                        placeholder="Code (e.g. FIN)"
                        value={newDeptCode}
                        onChange={(e) => setNewDeptCode(e.target.value)}
                        style={{ width: '80px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                      />
                      <button
                        type="button"
                        onClick={handleAddDept}
                        style={{ background: '#4F46E5', color: '#FFF', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 600 }}
                      >
                        Add
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {(blueprint.departments || []).map((dept, idx) => (
                      <span key={dept.name} className="dept-tag">
                        <Building2 size={13} style={{ color: '#64748B' }} />
                        {dept.name}
                        {dept.code && <span className="dept-tag-code">{dept.code}</span>}
                        <Trash2
                          size={13}
                          style={{ color: '#94A3B8', cursor: 'pointer', marginLeft: '4px' }}
                          onClick={() => handleRemoveDept(idx)}
                        />
                      </span>
                    ))}
                  </div>
                </div>

                {/* Proposed Custom Roles */}
                <div style={{ marginBottom: '22px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', margin: '0 0 10px 0' }}>
                    3. Tailored Roles & Assigned Workspaces
                  </h4>
                  <div>
                    {(blueprint.roles || []).map((role, idx) => (
                      <div key={role.roleName} className="role-preview-card">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                            <strong style={{ fontSize: '13.5px', color: '#0F172A' }}>{role.roleName}</strong>
                            <span className="role-badge-view">
                              {role.defaultDashboard || 'workspace'} dashboard
                            </span>
                          </div>
                          <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                            {role.description} • <em>{role.permissions?.length || 0} permissions assigned</em>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(idx)}
                          style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
                          title="Remove role"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Brand Color Swatch */}
                <div style={{ marginBottom: '26px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', margin: '0 0 8px 0' }}>
                    4. Brand Identity Theme
                  </h4>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {COLOR_PRESETS.map((col) => (
                      <div
                        key={col.hex}
                        onClick={() => setFormData({ ...formData, brandColor: col.hex })}
                        title={col.name}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: col.hex,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: formData.brandColor === col.hex ? '3px solid #0F172A' : '2px solid #FFF',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        }}
                      >
                        {formData.brandColor === col.hex && <Check size={14} color="#FFF" />}
                      </div>
                    ))}
                    <span style={{ fontSize: '12.5px', color: '#64748B', marginLeft: '6px' }}>
                      Selected accent color
                    </span>
                  </div>
                </div>

                {/* Approval Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '18px' }}>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    disabled={applying}
                    style={{
                      background: 'none',
                      border: '1px solid #CBD5E1',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    Back to Niche
                  </button>

                  <button
                    type="button"
                    onClick={handleApproveAndApply}
                    disabled={applying}
                    style={{
                      background: 'var(--primary-color, #E05E3A)',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '12px 28px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: applying ? 'not-allowed' : 'pointer',
                      opacity: applying ? 0.7 : 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(224, 94, 58, 0.35)',
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {applying ? 'Provisioning Workspace...' : 'Approve & Launch Workspace'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ═════════ STEP 4: CELEBRATION / SUCCESS ═════════ */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: 'center', padding: '40px 20px' }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: '#ECFDF5',
                    color: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <CheckCircle2 size={36} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                  Workspace Ready!
                </h3>
                <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '440px', margin: '0 auto 20px' }}>
                  Your custom departments, role permissions, and workspace layouts have been successfully configured.
                  Redirecting to your tailored dashboard...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default OnboardingWizard
