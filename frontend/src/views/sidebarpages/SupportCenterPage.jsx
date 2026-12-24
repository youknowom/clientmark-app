import React, { useState, useEffect, useRef, useContext } from 'react'
import { Container, Row, Col, Card, Spinner } from '../../components/ui'
import { FiSend, FiTrash2, FiLifeBuoy, FiMessageSquare, FiCheckCircle, FiMail } from 'react-icons/fi'
import toast from 'react-hot-toast'
import apiClient from '../../api/axiosClient'
import { AuthContext } from '../../AuthContext'
import { ClientmarkAiLogo } from '../../components/brand/ClientmarkAiLogo'

const QUICK_TOPICS = [
  'Check my plan & usage limits',
  'Why is a feature or page locked?',
  'Client Portal OTP & WhatsApp help',
  'Billing & promo code help',
  'How do I invite team members?',
  'Why is a project not showing for my Developer?',
]

const renderFormattedReply = (text) => {
  if (!text) return null
  return text.split('\n').map((line, i) => {
    const isBullet =
      line.trim().startsWith('•') || line.trim().startsWith('- ') || line.trim().startsWith('* ')
    const clean = isBullet ? line.replace(/^\s*(?:•|-|\*(?!\*))\s*/, '') : line
    const parts = clean.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            style={{
              background: '#EFECE6',
              color: '#0E3B31',
              padding: '1px 5px',
              borderRadius: '5px',
              fontSize: '12px',
              fontFamily: "var(--cm-font-mono, monospace)",
            }}
          >
            {part.slice(1, -1)}
          </code>
        )
      }
      return part
    })
    if (isBullet) {
      return (
        <li key={i} style={{ marginLeft: '18px', listStyleType: 'disc', marginBottom: '4px' }}>
          {parts}
        </li>
      )
    }
    if (!line.trim()) return <div key={i} style={{ height: '6px' }} />
    return (
      <p key={i} style={{ margin: '0 0 6px 0' }}>
        {parts}
      </p>
    )
  })
}

const SupportCenterPage = () => {
  const { userData } = useContext(AuthContext)
  const [activeTab, setActiveTab] = useState('ai') // 'ai' | 'human'
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to the **Clientmark Support Center**. Ask any question about Leads, Projects, Client Portal OTP, WhatsApp, Roles, or Billing — or switch to **Talk to Human** anytime.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(
    () => localStorage.getItem('cm_chatbot_session') || `sess_${Date.now()}`
  )
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [escalating, setEscalating] = useState(false)
  const [lastTicket, setLastTicket] = useState(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages, loading])

  const sendMessage = async (textOverride) => {
    const text = (textOverride || input).trim()
    if (!text || loading) return
    const nextMsgs = [...messages, { role: 'user', content: text }]
    setMessages(nextMsgs)
    setInput('')
    setLoading(true)
    try {
      const res = await apiClient.post('/chatbot/message', {
        message: text,
        sessionId,
        currentPath: window.location.pathname,
        history: nextMsgs.map((m) => ({ role: m.role, content: m.content })),
      })
      if (res.data?.success && res.data?.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }])
        if (res.data.sessionId) {
          setSessionId(res.data.sessionId)
          localStorage.setItem('cm_chatbot_session', res.data.sessionId)
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach AI right now. Switch to **Talk to Human** to submit a ticket directly.',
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
    const nextSess = `sess_${Date.now()}`
    setSessionId(nextSess)
    localStorage.setItem('cm_chatbot_session', nextSess)
    setMessages([
      { role: 'assistant', content: 'Conversation cleared. How can I help you today?' },
    ])
  }

  const handleEscalate = async (e) => {
    e.preventDefault()
    if (!subject.trim() || !description.trim() || escalating) return
    setEscalating(true)
    try {
      const res = await apiClient.post('/chatbot/escalate', {
        subject: subject.trim(),
        description: description.trim(),
        sessionId,
        currentPath: window.location.pathname,
      })
      if (res.data?.success) {
        toast.success(res.data.message || 'Support ticket created!')
        setLastTicket(res.data)
        setSubject('')
        setDescription('')
      }
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Failed to submit support ticket.')
    } finally {
      setEscalating(false)
    }
  }

  return (
    <div
      style={{
        maxWidth: '1240px',
        width: '100%',
        margin: '0 auto -32px',
        flex: '1 1 0%',
        height: '100%',
        maxHeight: '100%',
        minHeight: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{`
        .cm-chat-scroll-hidden {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .cm-chat-scroll-hidden::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 flex-shrink-0">
        <div className="d-flex align-items-center gap-3">
          <ClientmarkAiLogo size={38} variant="badge" />
          <div>
            <h2 className="m-0" style={{ fontSize: '20px', fontWeight: 700, color: '#26251F' }}>
              AI Support &amp; Help Center
            </h2>
            <div style={{ fontSize: '12.5px', color: '#6D6A5E' }}>
              SaaS troubleshooting with live workspace diagnostics &amp; human escalation
            </div>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            style={{
              border: '1px solid #E7E3DA',
              background: activeTab === 'ai' ? '#0E3B31' : '#FFFFFF',
              color: activeTab === 'ai' ? '#FFFFFF' : '#26251F',
              borderRadius: '9999px',
              padding: '7px 15px',
              fontSize: '12.5px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <FiMessageSquare size={14} /> AI Assistant
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('human')}
            style={{
              border: '1px solid #E7E3DA',
              background: activeTab === 'human' ? '#0E3B31' : '#FFFFFF',
              color: activeTab === 'human' ? '#FFFFFF' : '#26251F',
              borderRadius: '9999px',
              padding: '7px 15px',
              fontSize: '12.5px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <FiLifeBuoy size={14} /> Talk to Human
          </button>
        </div>
      </div>

      <Row className="g-3 flex-grow-1" style={{ flex: '1 1 0%', height: '100%', maxHeight: '100%', minHeight: 0, overflow: 'hidden' }}>
        <Col lg={8} className="d-flex flex-column" style={{ height: '100%', maxHeight: '100%', minHeight: 0, overflow: 'hidden' }}>
          <Card
            className="overflow-hidden flex-grow-1"
            style={{
              flex: '1 1 0%',
              height: '100%',
              maxHeight: '100%',
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {activeTab === 'ai' ? (
              <>
                <div
                  className="d-flex justify-content-between align-items-center px-4 py-3 flex-shrink-0"
                  style={{ background: '#FAF9F6', borderBottom: '1px solid #E7E3DA' }}
                >
                  <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F' }}>
                    Clientmark Troubleshooting Chat
                  </span>
                  <button
                    type="button"
                    onClick={handleClear}
                    style={{
                      border: '1px solid #E7E3DA',
                      background: '#FFFFFF',
                      borderRadius: '9999px',
                      padding: '4px 10px',
                      fontSize: '12px',
                      color: '#6D6A5E',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <FiTrash2 size={12} /> Clear
                  </button>
                </div>

                <div
                  ref={listRef}
                  className="cm-chat-scroll-hidden"
                  style={{
                    flex: '1 1 0%',
                    minHeight: 0,
                    overflowY: 'auto',
                    padding: '16px 20px',
                    background: '#FFFFFF',
                  }}
                >
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                        marginBottom: '12px',
                      }}
                    >
                      <div
                        style={{
                          maxWidth: '82%',
                          padding: '11px 15px',
                          borderRadius: '14px',
                          fontSize: '13.5px',
                          lineHeight: 1.55,
                          background: m.role === 'user' ? '#0E3B31' : '#FAF9F6',
                          color: m.role === 'user' ? '#FFFFFF' : '#26251F',
                          border: m.role === 'user' ? 'none' : '1px solid #E7E3DA',
                        }}
                      >
                        {m.role === 'assistant' ? renderFormattedReply(m.content) : m.content}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div style={{ fontSize: '12.5px', color: '#6D6A5E', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Spinner size="sm" animation="border" /> Diagnosing...
                    </div>
                  )}
                </div>

                <div style={{ padding: '10px 16px', borderTop: '1px solid #E7E3DA', background: '#FAF9F6', flexShrink: 0 }}>
                  <div
                    className="cm-chat-scroll-hidden d-flex gap-1.5 mb-2"
                    style={{ overflowX: 'auto', flexWrap: 'nowrap' }}
                  >
                    {QUICK_TOPICS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={loading}
                        onClick={() => sendMessage(q)}
                        style={{
                          border: '1px solid #DFDBD0',
                          background: '#FFFFFF',
                          borderRadius: '9999px',
                          padding: '4px 10px',
                          fontSize: '11.5px',
                          color: '#3D3B32',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      sendMessage()
                    }}
                    className="d-flex gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask any Clientmark question or paste an error..."
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: '9999px',
                        border: '1px solid #DFDBD0',
                        background: '#FFFFFF',
                        fontSize: '13.5px',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || loading}
                      style={{
                        border: 'none',
                        borderRadius: '9999px',
                        padding: '10px 18px',
                        background: '#0E3B31',
                        color: '#FFFFFF',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <FiSend size={14} /> Send
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div style={{ padding: '24px' }}>
                <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#26251F', marginBottom: '6px' }}>
                  Contact Human Support
                </h4>
                <p style={{ fontSize: '13px', color: '#6D6A5E', marginBottom: '18px' }}>
                  Need an engineer to inspect your account, billing, or a bug? Submit a ticket below — your workspace info is attached automatically.
                </p>

                {lastTicket && (
                  <div
                    className="mb-3 p-3"
                    style={{
                      background: '#E8F7F0',
                      border: '1px solid #BDEBD5',
                      borderRadius: '12px',
                      fontSize: '13px',
                      color: '#0E3B31',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <FiCheckCircle size={16} />
                    <span>
                      Ticket <strong>{lastTicket.ticketId}</strong> submitted to {lastTicket.supportEmail}.
                    </span>
                  </div>
                )}

                <form onSubmit={handleEscalate} className="d-flex flex-column gap-3">
                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#26251F', marginBottom: '4px', display: 'block' }}>
                      Subject *
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Unable to invite new team member"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #DFDBD0',
                        fontSize: '13.5px',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#26251F', marginBottom: '4px', display: 'block' }}>
                      Description *
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Share the steps, page URL, or error message..."
                      required
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #DFDBD0',
                        fontSize: '13.5px',
                      }}
                    />
                  </div>
                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      disabled={escalating || !subject.trim() || !description.trim()}
                      style={{
                        border: 'none',
                        borderRadius: '9999px',
                        padding: '10px 22px',
                        background: '#0E3B31',
                        color: '#FFFFFF',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {escalating ? 'Submitting...' : 'Submit Support Ticket'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="p-4 mb-3">
            <h5 style={{ fontSize: '15px', fontWeight: 700, color: '#26251F', marginBottom: '12px' }}>
              Your Workspace Context
            </h5>
            <div style={{ fontSize: '13px', color: '#4A473E', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div><strong>Workspace:</strong> {userData?.tenantId?.companyName || 'Organization'}</div>
              <div><strong>Signed in as:</strong> {userData?.fullName || 'User'}</div>
              <div><strong>Role:</strong> {userData?.roleId?.roleName || 'Team Member'}</div>
              <div><strong>Permissions:</strong> {userData?.roleId?.permissions?.length || 0}</div>
            </div>
          </Card>

          <Card className="p-4">
            <h5 style={{ fontSize: '15px', fontWeight: 700, color: '#26251F', marginBottom: '8px' }}>
              Direct Human Support
            </h5>
            <p style={{ fontSize: '12.5px', color: '#6D6A5E', lineHeight: 1.5, marginBottom: '12px' }}>
              Prefer email? Reach our team directly with your workspace name and screenshot.
            </p>
            <a
              href="mailto:support@clientmark.app?subject=Clientmark%20Support"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#0E3B31',
                textDecoration: 'none',
              }}
            >
              <FiMail size={14} /> support@clientmark.app
            </a>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default SupportCenterPage
