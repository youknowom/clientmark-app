import React, { useContext, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { NavLink, Link } from 'react-router-dom'
import { X } from 'lucide-react'
import apiClient, { BASE_URL } from '../api/axiosClient'
import { AuthContext } from '../AuthContext'
import { socket } from '../socket/socket'
import useNavItems from '../_nav'
import { syncFaviconFromSettings } from '../helpers/dynamicFavicon'
import { ClientmarkLogo } from './brand/ClientmarkLogo'
import { ClientmarkAiLogo } from './brand/ClientmarkAiLogo'
import { cn } from '../lib/utils'

export const AppSidebar = ({ assistantOpen = false, onToggleAssistant }) => {
  const { siteSetting, setSiteSetting, userData } = useContext(AuthContext)
  const [logoError, setLogoError] = React.useState(false)
  const workspaceSlug = userData?.tenantId?.slug
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const navItems = useNavItems()

  const mainLogoUrl = siteSetting?.mainLogo ? `${BASE_URL}${siteSetting.mainLogo}` : null

  const getSiteSetting = async () => {
    try {
      const response = await apiClient.get('/software-setting/get-site-setting')
      const respData = response?.data?.data
      setSiteSetting({
        logoWidth: respData?.logoWidth,
        logoHeight: respData?.logoHeight,
        projectName: respData?.projectName,
        mainLogo: respData?.mainLogo,
        favicon: respData?.favicon,
      })
      setLogoError(false)
      syncFaviconFromSettings(respData)
    } catch (error) {
      console.error('Failed to load site setting:', error)
    }
  }

  useEffect(() => {
    getSiteSetting()
  }, [])

  useEffect(() => {
    if (!socket) return
    const handleUpdate = () => {
      getSiteSetting()
    }
    socket.on('site-setting:updated', handleUpdate)
    return () => socket.off('site-setting:updated', handleUpdate)
  }, [socket])

  const closeSidebar = () => {
    dispatch({ type: 'set', sidebarShow: false })
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity lg:hidden',
          sidebarShow ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Main Sidebar Shell */}
      <aside
        className={cn(
          'cm-sidebar fixed top-0 bottom-0 left-0 z-40 w-64 max-w-[85vw] flex flex-col bg-[#FEFAF1] border-r border-[#E7E3DA] text-[#26251F] transition-transform duration-200 ease-in-out',
          sidebarShow ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Application Sidebar"
      >
        {/* Header / Brand Logo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E7E3DA] bg-[#FEFAF1] flex-shrink-0">
          <Link
            to={workspaceSlug ? `/${workspaceSlug}/dashboard` : '/dashboard'}
            className="flex items-center gap-2.5 overflow-hidden no-underline focus:outline-none"
          >
            {mainLogoUrl && !logoError ? (
              <img
                src={mainLogoUrl}
                alt={siteSetting?.projectName || 'Clientmark'}
                className="h-8 max-w-[160px] object-contain block"
                onError={() => setLogoError(true)}
              />
            ) : (
              <ClientmarkLogo size={28} />
            )}
          </Link>

          {/* Close button on mobile */}
          <button
            type="button"
            onClick={closeSidebar}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3.5 pb-2 text-[11px] font-semibold tracking-wider text-[#8C8778] uppercase">
            Platform Menu
          </div>
          {navItems.map((item, index) => (
            <NavLink
              key={item.to || index}
              to={item.to}
              onClick={() => {
                if (window.innerWidth < 1024) {
                  closeSidebar()
                }
              }}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[13.5px] font-medium transition-all duration-150 no-underline focus:outline-none',
                  isActive
                    ? 'bg-[#D4FAE8] text-[#0F7652] border border-[#0FA76E]/25 font-semibold'
                    : 'text-[#635D4E] hover:bg-[#F4F1EA] hover:text-[#26251F] border border-transparent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'w-5 h-5 flex items-center justify-center flex-shrink-0 transition-colors',
                      isActive ? 'text-[#0F7652]' : 'text-[#787262] group-hover:text-[#26251F]'
                    )}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate leading-normal">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}

          {/* AI Support Center (full-page link placed after Settings) */}
          <NavLink
            to={workspaceSlug ? `/${workspaceSlug}/assistant` : '/assistant'}
            onClick={() => {
              if (window.innerWidth < 1024) {
                closeSidebar()
              }
            }}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[13.5px] font-medium transition-all duration-150 no-underline focus:outline-none',
                isActive
                  ? 'bg-[#D4FAE8] text-[#0F7652] border border-[#0FA76E]/25 font-semibold'
                  : 'text-[#635D4E] hover:bg-[#F4F1EA] hover:text-[#26251F] border border-transparent'
              )
            }
          >
            <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
              <ClientmarkAiLogo size={20} variant="bare" />
            </span>
            <span className="truncate leading-normal">AI Assistant</span>
          </NavLink>
        </nav>

        {/* Footer info badge */}
        <div className="p-3.5 border-t border-[#E7E3DA] bg-[#FAF7EE]">
          <div className="flex items-center justify-between px-2 py-1 text-xs text-[#6D6A5E]">
            <span>Workspace CRM</span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#EFECE4] text-[#535045] font-semibold">
              v2.4
            </span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default React.memo(AppSidebar)
