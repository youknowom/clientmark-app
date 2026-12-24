import React, { useState, useEffect, useContext } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import BottomSidebar from '../views/sidebarpages/BottomSidebar'
import OnboardingWizard from '../components/OnboardingWizard'
import ChatbotWidget from '../components/ChatbotWidget'
import { AuthContext } from '../AuthContext'
import apiClient from '../api/axiosClient'
import Cookies from 'js-cookie'
import { toast } from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router-dom'

const DefaultLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { userData } = useContext(AuthContext)
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const [isMobile, setIsMobile] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)

  useEffect(() => {
    toast.dismiss() // Dismiss all toasts on route change
  }, [location.pathname])

  // Ensure authenticated URLs stay prefixed with /:workspaceSlug/...
  useEffect(() => {
    const slug = userData?.tenantId?.slug
    if (!slug) return
    const prefix = `/${slug}`
    if (!location.pathname.startsWith(`${prefix}/`) && location.pathname !== prefix) {
      const normalizedPath = location.pathname === '/' ? '/dashboard' : location.pathname
      navigate(`${prefix}${normalizedPath}${location.search}`, { replace: true })
    }
  }, [userData?.tenantId?.slug, location.pathname, location.search, navigate])

  // Check if workspace needs onboarding questionnaire
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const token = Cookies.get('token')
        if (!token) return
        const res = await apiClient.get('/onboarding/status')
        if (res.data?.success && res.data?.shouldShowOnboarding) {
          setShowOnboarding(true)
        }
      } catch (err) {
        // Silently skip if status check fails
      }
    }
    checkOnboarding()
  }, [])

  // Detect mobile view based on window width
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 767
      setIsMobile(mobile)
      if (window.innerWidth < 1024) {
        dispatch({ type: 'set', sidebarShow: false })
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [dispatch])

  // Automatically collapse sidebar on mobile/tablet route navigation
  useEffect(() => {
    if (window.innerWidth < 1024) {
      dispatch({ type: 'set', sidebarShow: false })
    }
  }, [location.pathname, dispatch])

  return (
    <div className="cm-app-shell">
      {/* Modern Sidebar */}
      <AppSidebar
        assistantOpen={assistantOpen}
        onToggleAssistant={() => setAssistantOpen((prev) => !prev)}
      />

      {/* Main App Content Shell */}
      <div className={`cm-main-wrapper ${!sidebarShow ? 'cm-sidebar-collapsed' : ''}`}>
        <AppHeader />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, width: '100%', overflowX: 'hidden' }}>
          <AppContent />
        </main>
        <AppFooter />
        {isMobile && <BottomSidebar />}
      </div>

      {/* Smart Onboarding Questionnaire Wizard */}
      <OnboardingWizard
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={() => setShowOnboarding(false)}
      />

      {/* AI Chatbot Assistant Widget (floating quick-help on all pages) */}
      <ChatbotWidget
        isOpen={assistantOpen}
        onOpen={() => setAssistantOpen(true)}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  )
}

export default DefaultLayout
