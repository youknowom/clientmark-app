import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMessageSquare, FiX, FiSend, FiTrash2, FiMinimize2, FiLifeBuoy, FiMaximize2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import apiClient from '../api/axiosClient'
import '../views/sidebarCSS/chatbot.css'
import { ClientmarkAiLogo } from './brand/ClientmarkAiLogo'

const SUGGESTED_CHIPS = [
  'Check my plan & usage limits',
  'Why is a feature or page locked?',
  'Client Portal OTP & WhatsApp help',
  'Billing & promo code help',
  'How do I invite team members?',
]

// Simple helper to format basic bold and bullet markdown in replies
const formatBotMessage = (text) => {
  if (!text) return ''
  const lines = text.split('\n')
  return lines.map((line, i) => {
    // Check if bullet line
    const isBullet = line.trim().startsWith('•') || line.trim().startsWith('- ') || line.trim().startsWith('* ')
    const cleanLine = isBullet ? line.replace(/^[\s•\-\*]+/, '') : line

    // Parse **bold**
    const parts = cleanLine.split(/(\*\*.*?\*\*)/g)
    const formatted = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx}>{part.slice(2, -2)}</strong>
      }
      return part
    })

    if (isBullet) {
      return (
        <li key={i} style={{ marginLeft: '16px', listStyleType: 'disc' }}>
          {formatted}
        </li>
      )
    }

    if (!line.trim()) {
      return <div key={i} style={{ height: '6px' }} />
    }

    return (
      <p key={i} style={{ margin: '0 0 6px 0' }}>
        {formatted}
      </p>
    )
  })
}

const ChatbotWidget = ({ isOpen: controlledOpen, onOpen, onClose }) => {
  const navigate = useNavigate()
  const [internalOpen, setInternalOpen] = useState(false)
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen
  const handleOpen = () => {
    if (onOpen) onOpen()
    else setInternalOpen(true)
  }
  const handleClose = () => {
    if (onClose) onClose()
    else setInternalOpen(false)
  }
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am your **Clientmark Support Assistant**. Ask me how to troubleshoot Leads, Projects, Client Portal OTP, WhatsApp, Roles, or Billing — or click **Human Help** anytime.',
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [showHumanForm, setShowHumanForm] = useState(false)
  const [humanSubject, setHumanSubject] = useState('')
  const [humanDesc, setHumanDesc] = useState('')
  const [escalating, setEscalating] = useState(false)
  const [sessionId, setSessionId] = useState(() => {
    return localStorage.getItem('cm_chatbot_session') || `sess_${Date.now()}`
  })
  const messagesEndRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('cm_chatbot_session', sessionId)
  }, [sessionId])

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, loading])

  const handleSend = async (messageText) => {
    const text = (messageText || inputValue).trim()
    if (!text || loading) return

    const userMessage = { role: 'user', content: text }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInputValue('')
    setLoading(true)

    try {
      const response = await apiClient.post('/chatbot/message', {
        message: text,
        sessionId,
        currentPath: window.location.pathname,
        history: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
      })

      if (response.data?.success && response.data?.reply) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: response.data.reply },
        ])
        if (response.data.sessionId) {
          setSessionId(response.data.sessionId)
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'I am here to assist with leads, projects, WhatsApp integration, and permissions. Could you please rephrase your question?',
          },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            "I'm momentarily having trouble connecting. Feel free to check the sidebar navigation or ask again in a moment!",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = async () => {
    try {
      await apiClient.post('/chatbot/clear', { sessionId })
    } catch {
      // ignore
    }
    const newSession = `sess_${Date.now()}`
    setSessionId(newSession)
    setMessages([
      {
        role: 'assistant',
        content:
          'Chat history reset. How can I help you with Clientmark CRM today?',
      },
    ])
  }

  const handleEscalate = async (e) => {
    e.preventDefault()
    if (!humanSubject.trim() || !humanDesc.trim() || escalating) return
    setEscalating(true)
    try {
      const res = await apiClient.post('/chatbot/escalate', {
        subject: humanSubject.trim(),
        description: humanDesc.trim(),
        sessionId,
        currentPath: window.location.pathname,
      })
      if (res.data?.success) {
        toast.success(res.data.message || 'Support ticket sent!')
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `✅ **Support ticket ${res.data.ticketId} created!** Our team (${res.data.supportEmail || 'support@clientmark.app'}) has received your workspace diagnostics and request.`,
          },
        ])
        setHumanSubject('')
        setHumanDesc('')
        setShowHumanForm(false)
      }
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Could not submit ticket.')
    } finally {
      setEscalating(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* ── Floating Quick-Help Launcher (when closed) ──────────────── */}
      {!isOpen && (
        <button
          type="button"
          className="chatbot-launcher"
          onClick={handleOpen}
          title="Open Clientmark AI Support"
          aria-label="Open Clientmark AI Support"
        >
          <ClientmarkAiLogo size={30} variant="bare" />
        </button>
      )}

      {/* ── Chat Window ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chatbot-window"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-left">
                <ClientmarkAiLogo size={34} variant="badge" />
                <div>
                  <h4 className="chatbot-title">Clientmark Assistant</h4>
                  <div className="chatbot-status">
                    <span className="chatbot-status-dot" /> SaaS Support AI
                  </div>
                </div>
              </div>

              <div className="chatbot-header-actions">
                <button
                  type="button"
                  className="chatbot-header-btn"
                  onClick={() => setShowHumanForm((p) => !p)}
                  title="Talk to Human Support"
                  style={{
                    width: 'auto',
                    padding: '4px 9px',
                    fontSize: '11px',
                    fontWeight: 600,
                    gap: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    borderRadius: '9999px',
                    background: showHumanForm ? '#0FA76E' : 'rgba(255,255,255,0.12)',
                    color: '#FFFFFF',
                  }}
                >
                  <FiLifeBuoy size={13} /> Human
                </button>
                <button
                  type="button"
                  className="chatbot-header-btn"
                  onClick={() => {
                    handleClose()
                    navigate('/assistant')
                  }}
                  title="Open Full Support Center"
                >
                  <FiMaximize2 size={14} />
                </button>
                <button
                  type="button"
                  className="chatbot-header-btn"
                  onClick={handleClear}
                  title="Clear conversation"
                >
                  <FiTrash2 size={15} />
                </button>
                <button
                  type="button"
                  className="chatbot-header-btn"
                  onClick={handleClose}
                  title="Minimize"
                >
                  <FiMinimize2 size={15} />
                </button>
              </div>
            </div>

            {showHumanForm ? (
              <form
                onSubmit={handleEscalate}
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  flex: 1,
                  background: '#FAF9F6',
                }}
              >
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#26251F' }}>
                  Talk to a Human Engineer
                </div>
                <div style={{ fontSize: '12px', color: '#6D6A5E', lineHeight: 1.45 }}>
                  Your workspace diagnostics &amp; current page are attached automatically.
                </div>
                <input
                  type="text"
                  value={humanSubject}
                  onChange={(e) => setHumanSubject(e.target.value)}
                  placeholder="Short summary (e.g. Dodo checkout issue)"
                  required
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid #DFDBD0',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                  }}
                />
                <textarea
                  rows={4}
                  value={humanDesc}
                  onChange={(e) => setHumanDesc(e.target.value)}
                  placeholder="Describe what happened or what you need help with..."
                  required
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid #DFDBD0',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    resize: 'none',
                  }}
                />
                <div className="d-flex gap-2 justify-content-between align-items-center mt-1">
                  <a
                    href="mailto:support@clientmark.app?subject=Clientmark%20Support%20Request"
                    style={{ fontSize: '11.5px', color: '#0E3B31', fontWeight: 600 }}
                  >
                    Email support@clientmark.app
                  </a>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHumanForm(false)}
                      style={{
                        border: '1px solid #DFDBD0',
                        background: '#FFFFFF',
                        borderRadius: '9999px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Back to AI
                    </button>
                    <button
                      type="submit"
                      disabled={escalating || !humanSubject.trim() || !humanDesc.trim()}
                      style={{
                        border: 'none',
                        background: '#0E3B31',
                        color: '#FFFFFF',
                        borderRadius: '9999px',
                        padding: '6px 14px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {escalating ? 'Sending...' : 'Send Ticket'}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <>

            {/* Messages */}
            <div className="chatbot-messages">
              {messages.map((msg, index) => (
                <div key={index} className={`chatbot-msg-wrapper ${msg.role}`}>
                  <div className={`chatbot-bubble ${msg.role}`}>
                    {msg.role === 'assistant'
                      ? formatBotMessage(msg.content)
                      : msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="chatbot-msg-wrapper assistant">
                  <div className="chatbot-typing">
                    <div className="chatbot-typing-dot" />
                    <div className="chatbot-typing-dot" />
                    <div className="chatbot-typing-dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Chips */}
            <div className="chatbot-chips">
              {SUGGESTED_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  className="chatbot-chip"
                  onClick={() => handleSend(chip)}
                  disabled={loading}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="chatbot-input-area">
              <input
                type="text"
                className="chatbot-input"
                placeholder="Ask any Clientmark question or error..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                className="chatbot-send-btn"
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || loading}
                aria-label="Send message"
              >
                <FiSend size={15} />
              </button>
            </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ChatbotWidget
