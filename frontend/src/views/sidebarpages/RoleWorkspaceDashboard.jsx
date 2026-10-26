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
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background: 'linear-gradient(135deg, #1A1F36 0%, #2E3856 100%)',
          borderRadius: '16px',
          padding: '28px 32px',
          color: '#FFFFFF',
          marginBottom: '28px',
          boxShadow: '0 10px 30px rgba(26, 31, 54, 0.12)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(8px)',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Sparkles size={13} style={{ color: '#FCD34D' }} />
              Role Workspace
            </span>
            {departmentName && (
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Building2 size={13} />
                {departmentName}
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
            Welcome, {userData?.fullName || 'Colleague'}
          </h1>
          <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', lineHeight: '1.5' }}>
            Your workspace is customized for your role as <strong>{roleName}</strong> at <strong>{companyName}</strong>.
            You only see the tools, reports, and modules assigned to your responsibilities.
          </p>
        </div>

        {/* Quick badges */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {hasPermission(userData, 'add:lead') && (
            <button
              onClick={() => navigate('/add-lead')}
              style={{
                background: 'var(--primary-color, #E05E3A)',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(224, 94, 58, 0.35)',
                transition: 'transform 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <PlusCircle size={16} />
              New Lead
            </button>
          )}

          {hasPermission(userData, 'add:project') && (
            <button
              onClick={() => navigate('/add-project')}
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                padding: '10px 18px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)')}
            >
              <PlusCircle size={16} />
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
            borderRadius: '14px',
            border: '1px solid #E5E7EB',
            padding: '20px 24px',
            marginBottom: '28px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1F2937', margin: 0 }}>
                Deal & Lead Pipeline Flow
              </h3>
              <p style={{ fontSize: '13px', color: '#6B7280', margin: '2px 0 0 0' }}>
                Active volume across your organization's configured pipeline stages
              </p>
            </div>
            <button
              onClick={() => navigate('/all-lead')}
              style={{
                background: '#F3F4F6',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#374151',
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
              gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))`,
              gap: '12px',
            }}
          >
            {stages.map((stg) => (
              <div
                key={stg._id}
                onClick={() => navigate('/all-lead')}
                style={{
                  background: stg.color?.bg || '#F9FAFB',
                  color: stg.color?.tx || '#1F2937',
                  border: '1px solid rgba(0,0,0,0.06)',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', opacity: 0.85 }}>
                  {stg.name}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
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
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#1F2937', margin: '0 0 4px 0' }}>
            Authorized Workspace Modules
          </h2>
          <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>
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
