import React, { useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet'
import {
  Users2,
  FolderKanban,
  UserCheck,
  BarChart3,
  Settings2,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  PlusCircle,
  Building2,
  Sparkles,
  Bell,
} from 'lucide-react'
import { AuthContext } from '../../AuthContext'
import ThemeContext from './ThemeContext'
import apiClient from '../../api/axiosClient'
import { hasPermission } from '../../helpers/hasPermission'

import '../sidebarCSS/dashboard.css'
import '../sidebarCSS/comStyle.css'

const RoleWorkspaceDashboard = () => {
  const { userData } = useContext(AuthContext)
  const { theme } = useContext(ThemeContext)
  const navigate = useNavigate()

  const [metrics, setMetrics] = useState({
    leads: 0,
    projects: 0,
    notifications: 0,
    loading: true,
  })
  const [stages, setStages] = useState([])

  const roleName = userData?.roleId?.roleName || 'Team Member'
  const companyName = userData?.tenantId?.companyName || 'Organization'
  const departmentName = userData?.departmentId?.departmentName || null

  useEffect(() => {
    let isMounted = true

    const fetchWorkspaceMetrics = async () => {
      try {
        const promises = []
        if (hasPermission(userData, 'view:lead')) {
          promises.push(
            apiClient.get('/lead/get-leads', { params: { limit: 1 } }).then((res) => ({
              type: 'leads',
              count: res.data?.total || res.data?.data?.length || 0,
            }))
          )
          promises.push(
            apiClient.get('/pipeline/list').then((res) => ({
              type: 'stages',
              data: res.data?.data?.[0]?.stages || [],
            })).catch(() => ({ type: 'stages', data: [] }))
          )
        }
        if (hasPermission(userData, 'view:project')) {
          promises.push(
            apiClient.get('/project/get-projects', { params: { limit: 1 } }).then((res) => ({
              type: 'projects',
              count: res.data?.total || res.data?.data?.length || 0,
            }))
          )
        }
        promises.push(
          apiClient.get('/notification/get-unread-count').then((res) => ({
            type: 'notifications',
            count: res.data?.count || 0,
          })).catch(() => ({ type: 'notifications', count: 0 }))
        )

        const results = await Promise.allSettled(promises)
        if (!isMounted) return

        const nextMetrics = { leads: 0, projects: 0, notifications: 0, loading: false }
        results.forEach((r) => {
          if (r.status === 'fulfilled' && r.value) {
            if (r.value.type === 'stages') {
              setStages(r.value.data || [])
            } else {
              nextMetrics[r.value.type] = r.value.count
            }
          }
        })
        setMetrics(nextMetrics)
      } catch {
        if (isMounted) setMetrics((prev) => ({ ...prev, loading: false }))
      }
    }

    fetchWorkspaceMetrics()
    return () => {
      isMounted = false
    }
  }, [userData])

  // Modules available based on active permissions
  const availableModules = [
    {
      id: 'leads',
      name: 'Lead Management',
      desc: 'Track sales inquiries, manage prospects, and advance pipeline stages.',
      icon: <UserCheck size={24} className="text-blue-500" />,
      to: '/lead-master',
      addAction: hasPermission(userData, 'add:lead') ? '/add-lead' : null,
      permission: 'view:lead-master',
      badge: metrics.leads > 0 ? `${metrics.leads} Total` : null,
      color: '#3B82F6',
    },
    {
      id: 'projects',
      name: 'Projects & Tasks',
      desc: 'Monitor milestone deliveries, view assigned tasks, and track client delivery.',
      icon: <FolderKanban size={24} className="text-emerald-500" />,
      to: '/project-master',
      addAction: hasPermission(userData, 'add:project') ? '/add-project' : null,
      permission: 'view:project-master',
      badge: metrics.projects > 0 ? `${metrics.projects} Active` : null,
      color: '#10B981',
    },
    {
      id: 'reports',
      name: 'Reports & Analytics',
      desc: 'Access team velocity charts, stage conversions, and performance summaries.',
      icon: <BarChart3 size={24} className="text-purple-500" />,
      to: '/report-master',
      permission: 'view:report-master',
      color: '#8B5CF6',
    },
    {
      id: 'whatsapp',
      name: 'Client Communications',
      desc: 'Review WhatsApp automated messages, chat histories, and client notifications.',
      icon: <MessageSquare size={24} className="text-green-500" />,
      to: '/whatsapp-chat-record',
      permission: 'view:whatsapp-chat-record',
      color: '#22C55E',
    },
    {
      id: 'users',
      name: 'Team & Directory',
      desc: 'View team members, role assignments, and organizational structure.',
      icon: <Users2 size={24} className="text-amber-500" />,
      to: '/user-master',
      permission: 'view:user-master',
      color: '#F59E0B',
    },
    {
      id: 'settings',
      name: 'Workspace Settings',
      desc: 'Customize brand themes, configure notifications, and manage system preferences.',
      icon: <Settings2 size={24} className="text-slate-500" />,
      to: '/setting-master',
      permission: 'view:setting-master',
      color: '#64748B',
    },
  ].filter((mod) => !mod.permission || hasPermission(userData, mod.permission))

  return (
    <div className="workspace-dashboard-wrap" style={{ padding: '24px 20px', maxWidth: '1400px', margin: '0 auto' }}>
      <Helmet>
        <title>{`${roleName} Workspace — ${companyName}`}</title>
      </Helmet>

      {/* ── Top Hero Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F2FBF7 100%)',
          borderRadius: '20px',
          border: '1px solid #E7E3DA',
          padding: '28px 32px',
          color: '#26251F',
          marginBottom: '24px',
          boxShadow: '0 8px 24px -12px rgba(38, 37, 31, 0.1)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                background: '#ECFDF5',
                color: '#0E3B31',
                border: '1px solid rgba(15, 167, 110, 0.25)',
                padding: '4px 11px',
                borderRadius: '9999px',
                fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Sparkles size={12} style={{ color: '#0FA76E' }} />
              Role Workspace
            </span>
            {departmentName && (
              <span
                style={{
                  background: '#FAF9F6',
                  color: '#535045',
                  border: '1px solid #E7E3DA',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Building2 size={12} style={{ color: '#6D6A5E' }} />
                {departmentName}
              </span>
            )}
          </div>
          <h1
            style={{
              fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
              fontSize: '32px',
              fontWeight: 500,
              margin: '0 0 6px 0',
              color: '#26251F',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            Welcome, {userData?.fullName || 'Colleague'}
          </h1>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#535045', lineHeight: '1.55' }}>
            Your workspace is customized for your role as <strong style={{ color: '#26251F' }}>{roleName}</strong> at{' '}
            <strong style={{ color: '#26251F' }}>{companyName}</strong>. You only see the tools, reports, and modules
            assigned to your responsibilities.
          </p>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {hasPermission(userData, 'add:lead') && (
            <button
              onClick={() => navigate('/add-lead')}
              style={{
                background: '#26251F',
                color: '#FAF9F6',
                border: '1px solid #26251F',
                padding: '10px 20px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: '0 4px 12px rgba(38, 37, 31, 0.14)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#0E3B31'
                e.currentTarget.style.borderColor = '#0E3B31'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#26251F'
                e.currentTarget.style.borderColor = '#26251F'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <PlusCircle size={15} />
              New Lead
            </button>
          )}

          {hasPermission(userData, 'add:project') && (
            <button
              onClick={() => navigate('/add-project')}
              style={{
                background: '#FFFFFF',
                color: '#26251F',
                border: '1px solid #DFDBD0',
                padding: '10px 20px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#F4F1EA')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
            >
              <PlusCircle size={15} />
              New Project
            </button>
          )}
        </div>
      </motion.div>

      {/* ── Metric Snapshot Cards ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        {hasPermission(userData, 'view:lead') && (
          <motion.div
            whileHover={{ y: -3 }}
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #E5E7EB',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                background: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#3B82F6',
              }}
            >
              <UserCheck size={24} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500, textTransform: 'uppercase' }}>
                Total Leads
              </span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>
                {metrics.loading ? '—' : metrics.leads}
              </div>
            </div>
          </motion.div>
        )}

        {hasPermission(userData, 'view:project') && (
          <motion.div
            whileHover={{ y: -3 }}
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #E5E7EB',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                background: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
              }}
            >
              <FolderKanban size={24} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500, textTransform: 'uppercase' }}>
                Active Projects
              </span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>
                {metrics.loading ? '—' : metrics.projects}
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          whileHover={{ y: -3 }}
          style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '10px',
              background: '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500, textTransform: 'uppercase' }}>
              Assigned Permissions
            </span>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>
              {userData?.roleId?.permissions?.length || 0}
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '10px',
              background: '#F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#475569',
            }}
          >
            <Bell size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500, textTransform: 'uppercase' }}>
              Notifications
            </span>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>
              {metrics.loading ? '—' : metrics.notifications}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Dynamic Pipeline Funnel Snapshot ── */}
      {stages.length > 0 && hasPermission(userData, 'view:lead') && (
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '18px',
            border: '1px solid #E7E3DA',
            padding: '22px 24px',
            marginBottom: '26px',
            boxShadow: '0 4px 16px -8px rgba(38, 37, 31, 0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
                  fontSize: '21px',
                  fontWeight: 500,
                  color: '#26251F',
                  margin: 0,
                }}
              >
                Deal & Lead Pipeline Flow
              </h3>
              <p style={{ fontSize: '13px', color: '#6D6A5E', margin: '2px 0 0 0' }}>
                Active volume across your organization's configured pipeline stages
              </p>
            </div>
            <button
              onClick={() => navigate('/all-lead')}
              style={{
                background: '#FAF9F6',
                border: '1px solid #DFDBD0',
                borderRadius: '9999px',
                padding: '7px 15px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#26251F',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              Open Pipeline Board <ArrowRight size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fit, minmax(150px, 1fr))`,
              gap: '12px',
            }}
          >
            {stages.map((stg) => (
              <div
                key={stg._id}
                onClick={() => navigate('/all-lead')}
                style={{
                  background: '#FAF9F6',
                  color: '#26251F',
                  border: '1px solid #E7E3DA',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#CFCAC0'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#E7E3DA'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '9999px',
                      background: stg.color?.tx || '#0FA76E',
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      color: '#6D6A5E',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {stg.name}
                  </span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '6px', color: '#26251F', fontVariantNumeric: 'tabular-nums' }}>
                  {stg.leadCount ?? 0}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Permitted Modules Grid ── */}
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2
            style={{
              fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
              fontSize: '22px',
              fontWeight: 500,
              color: '#26251F',
              margin: '0 0 2px 0',
            }}
          >
            Authorized Workspace Modules
          </h2>
          <p style={{ fontSize: '13px', color: '#6D6A5E', margin: 0 }}>
            Modules configured for your role in {companyName}. Click any module to launch.
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
          marginBottom: '32px',
        }}
      >
        {availableModules.map((mod) => (
          <motion.div
            key={mod.id}
            whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.06)' }}
            transition={{ duration: 0.15 }}
            style={{
              background: '#FFFFFF',
              borderRadius: '14px',
              padding: '22px',
              border: '1px solid #E5E7EB',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
            onClick={() => navigate(mod.to)}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    background: `${mod.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {mod.icon}
                </div>
                {mod.badge && (
                  <span
                    style={{
                      background: '#F3F4F6',
                      color: '#374151',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {mod.badge}
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', margin: '0 0 6px 0' }}>
                {mod.name}
              </h3>
              <p style={{ fontSize: '13px', color: '#6B7280', margin: 0, lineHeight: '1.4' }}>
                {mod.desc}
              </p>
            </div>

            <div
              style={{
                marginTop: '18px',
                paddingTop: '14px',
                borderTop: '1px solid #F3F4F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: mod.color,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                Open {mod.name.split(' ')[0]} <ArrowRight size={14} />
              </span>
              {mod.addAction && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(mod.addAction)
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6B7280',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#F3F4F6'
                    e.currentTarget.style.color = '#111827'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none'
                    e.currentTarget.style.color = '#6B7280'
                  }}
                >
                  <PlusCircle size={13} /> Add
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Organization Security & Role Notice ── */}
      <div
        style={{
          background: '#F9FAFB',
          border: '1px solid #E5E7EB',
          borderRadius: '12px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          color: '#4B5563',
          fontSize: '13px',
        }}
      >
        <ShieldCheck size={20} style={{ color: '#10B981', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <strong>Configured Role Workspace:</strong> Your access is governed by the organization access policy.
          If you need additional permissions or tools enabled, please contact your organization administrator.
        </div>
      </div>
    </div>
  )
}

export default RoleWorkspaceDashboard
