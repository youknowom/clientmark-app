import React from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import ProtectedRoute from '../ProtectedRoute'
import PermissionRoute from '../PermissionRoute'
import routes from '../routes'
import PageWrapper from './mycomponent/PageWrapper'
import { EditorialNotFound } from '../views/editorial/EditorialInfoPages'

const AppContent = () => {
  const location = useLocation()

  return (
    <div className="cm-app-content-container">
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {routes.map((route, idx) => {
            if (!route.element) return null
            const cleanPath = route.path.replace(/^\/+/, '')
            const element = (
              <ProtectedRoute>
                <PermissionRoute permission={route.permission} adminOnly={route.adminOnly}>
                  <PageWrapper>
                    <route.element />
                  </PageWrapper>
                </PermissionRoute>
              </ProtectedRoute>
            )
            return (
              <React.Fragment key={idx}>
                <Route path={route.path} element={element} />
                <Route path={`/:workspaceSlug/${cleanPath}`} element={element} />
              </React.Fragment>
            )
          })}
          <Route path="/:workspaceSlug" element={<Navigate to="dashboard" replace />} />
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="*" element={<EditorialNotFound />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}

export default React.memo(AppContent)
