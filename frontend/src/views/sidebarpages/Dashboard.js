import React, { useEffect, useContext, Suspense, memo, useState } from 'react'
import { Helmet } from 'react-helmet'
import { AuthContext } from '../../AuthContext'
import { Navigate } from 'react-router-dom'
import DeveloperDashboard from './DeveloperDashboard'
import TeleCallerDashboard from './TeleCallerDashboard'
import BDEDashboard from './BDEDashboard'

// Lazy imports
const AdminDashboard = React.lazy(() => import('./AdminDashboard'))
const RoleWorkspaceDashboard = React.lazy(() => import('./RoleWorkspaceDashboard'))

// Loading fallback
const SuspenseFallback = memo(() => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 20px',
      flexDirection: 'column',
      gap: '14px',
    }}
  >
    <div
      style={{
        width: '28px',
        height: '28px',
        border: '2.5px solid #E8E8E5',
        borderTopColor: 'var(--primary-color, #1A1F36)',
        borderRadius: '50%',
        animation: 'cm-spin 0.7s linear infinite',
      }}
    />
    <style>{`@keyframes cm-spin { to { transform: rotate(360deg); } }`}</style>
  </div>
))
SuspenseFallback.displayName = 'SuspenseFallback'

const HomePage = () => {
  const { userData } = useContext(AuthContext)
  const [DashboardComponent, setDashboardComponent] = useState(null)
  const [checked, setChecked] = useState(false)
  const [notAllowed, setNotAllowed] = useState(false)

  useEffect(() => {
    if (!userData) return

    const roleName = (userData.roleId?.roleName || '').toLowerCase().trim()
    const permissions = userData.roleId?.permissions || []
    const defaultDashboard = (userData.roleId?.defaultDashboard || '').toLowerCase().trim()

    // 1. Explicitly configured default dashboard on role
    if (defaultDashboard === 'admin') {
      setDashboardComponent(() => AdminDashboard)
    } else if (defaultDashboard === 'sales' || defaultDashboard === 'bde') {
      setDashboardComponent(() => BDEDashboard)
    } else if (defaultDashboard === 'telecaller' || defaultDashboard === 'telecalling') {
      setDashboardComponent(() => TeleCallerDashboard)
    } else if (defaultDashboard === 'developer' || defaultDashboard === 'dev') {
      setDashboardComponent(() => DeveloperDashboard)
    } else if (defaultDashboard === 'workspace') {
      setDashboardComponent(() => RoleWorkspaceDashboard)

    // 2. Canonical / fuzzy role name match (backwards compatible)
    } else if (
      roleName === 'admin' ||
      roleName.includes('admin') ||
      roleName.includes('owner') ||
      roleName.includes('founder')
    ) {
      setDashboardComponent(() => AdminDashboard)
    } else if (
      roleName === 'telecaller' ||
      roleName === 'tele-caller' ||
      roleName.includes('tele') ||
      roleName.includes('call')
    ) {
      setDashboardComponent(() => TeleCallerDashboard)
    } else if (
      roleName === 'developer' ||
      roleName.includes('dev') ||
      roleName.includes('engineer') ||
      roleName.includes('programmer') ||
      roleName.includes('tech')
    ) {
      setDashboardComponent(() => DeveloperDashboard)
    } else if (
      roleName === 'bde' ||
      roleName.includes('sales') ||
      roleName.includes('business development') ||
      roleName.includes('account executive')
    ) {
      setDashboardComponent(() => BDEDashboard)

    // 3. Capability / permission inference
    } else if (permissions.includes('view:setting-master') && permissions.includes('view:user-master')) {
      setDashboardComponent(() => AdminDashboard)
    } else if (permissions.includes('view:bde-lead-report') || (permissions.includes('view:lead') && permissions.includes('add:lead'))) {
      setDashboardComponent(() => BDEDashboard)
    } else if (permissions.includes('view:telecaller-lead-report') || permissions.includes('view:whatsapp-chat-record')) {
      setDashboardComponent(() => TeleCallerDashboard)
    } else if (permissions.includes('view:project') && !permissions.includes('view:lead')) {
      setDashboardComponent(() => DeveloperDashboard)

    // 4. Safe fallback for any custom organization role: tailored Role Workspace
    } else if (userData.roleId) {
      setDashboardComponent(() => RoleWorkspaceDashboard)
    } else {
      setNotAllowed(true)
    }

    setChecked(true)
  }, [userData])

  if (checked && notAllowed) {
    return <Navigate to="/pagenotfound" replace />
  }

  return (
    <>
      <Helmet>
        <title>Dashboard — Clientmark</title>
      </Helmet>

      <Suspense fallback={<SuspenseFallback />}>
        {DashboardComponent ? <DashboardComponent /> : <SuspenseFallback />}
      </Suspense>
    </>
  )
}

export default HomePage
