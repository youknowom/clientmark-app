import React, { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { ShieldCheck, Building2, User, Lock, Phone, Sparkles, AlertCircle } from 'lucide-react'
import Cookies from 'js-cookie'
import toast from 'react-hot-toast'
import apiClient from '../../api/axiosClient'
import { ClientmarkLogo } from '../../components/brand/ClientmarkLogo'
import '../sidebarCSS/login.css'

const AcceptInvitation = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [verifying, setVerifying] = useState(true)
  const [invitationData, setInvitationData] = useState(null)
  const [verifyError, setVerifyError] = useState('')

  const [formData, setFormData] = useState({
    userName: '',
    password: '',
    confirmPassword: '',
    mobileNo: '',
    gender: 'Other',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      setVerifying(false)
      setVerifyError('Missing invitation token in link. Please use the complete link from your invitation email.')
      return
    }

    const checkToken = async () => {
      try {
        const res = await apiClient.get(`/invitation/verify/${token}`)
        if (res.data?.success) {
          setInvitationData(res.data.invitation)
          // Suggest default username from email
          const suggestedUser = (res.data.invitation.email || '').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '')
          setFormData((prev) => ({ ...prev, userName: suggestedUser }))
        } else {
          setVerifyError(res.data?.message || 'Invalid invitation.')
        }
      } catch (err) {
        setVerifyError(err?.response?.data?.message || 'This invitation link is invalid or has expired.')
      } finally {
        setVerifying(false)
      }
    }

    checkToken()
  }, [token])

  const handleAccept = async (e) => {
    e.preventDefault()

    if (!formData.userName.trim()) {
      toast.error('Please enter a username.')
      return
    }

    if (!formData.password || formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const res = await apiClient.post('/invitation/accept', {
        token,
        userName: formData.userName.trim(),
        password: formData.password,
        mobileNo: formData.mobileNo.trim() || undefined,
        gender: formData.gender,
      })

      if (res.data?.success && res.data?.token) {
        Cookies.set('token', res.data.token, {
          expires: 7,
          sameSite: 'Lax',
          secure: window.location.protocol === 'https:',
        })

        toast.success('Workspace activated! Welcome to your team.')
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 800)
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to activate workspace.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-root" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', padding: '24px' }}>
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
          border: '1px solid #E2E8F0',
          width: '100%',
          maxWidth: '520px',
          overflow: 'hidden',
        }}
      >
        {/* ── Top Header ── */}
        <div style={{ background: 'linear-gradient(135deg, #1A1F36 0%, #2E3856 100%)', padding: '32px 36px', color: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <ClientmarkLogo size={28} />
            <span style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em' }}>Clientmark</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#FCD34D', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
            <Sparkles size={14} /> Team Workspace Invitation
          </div>

          <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 6px 0', color: '#FFFFFF' }}>
            {invitationData ? `Join ${invitationData.companyName}` : 'Workspace Activation'}
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255, 255, 255, 0.75)' }}>
            Complete your profile to activate your role-based workspace and join your team.
          </p>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '32px 36px' }}>
          {verifying ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  border: '3px solid #E2E8F0',
                  borderTopColor: '#E05E3A',
                  borderRadius: '50%',
                  margin: '0 auto 16px',
                  animation: 'cm-spin 0.7s linear infinite',
                }}
              />
              <p style={{ fontSize: '14px', color: '#64748B' }}>Verifying your invitation...</p>
              <style>{`@keyframes cm-spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : verifyError ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: '#FEF2F2',
                  color: '#EF4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <AlertCircle size={28} />
              </div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                Invitation Link Unavailable
              </h2>
              <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', marginBottom: '24px' }}>
                {verifyError}
              </p>
              <Link
                to="/login"
                style={{
                  display: 'inline-block',
                  background: '#1A1F36',
                  color: '#FFFFFF',
                  padding: '10px 22px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleAccept}>
              {/* Invitee Info Banner */}
              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  marginBottom: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>Invited Colleague</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                    {invitationData.fullName}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{invitationData.email}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      background: '#EEF2FF',
                      color: '#4F46E5',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'inline-block',
                    }}
                  >
                    {invitationData.roleName}
                  </span>
                  {invitationData.departmentName && (
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                      {invitationData.departmentName}
                    </div>
                  )}
                </div>
              </div>

              {/* Username */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Username <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94A3B8' }} />
                  <input
                    type="text"
                    required
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                    placeholder="Enter your username"
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 36px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Password */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Set Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94A3B8' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="At least 6 characters"
                    style={{
                      width: '100%',
                      padding: '10px 38px 10px 36px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '12px',
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Confirm Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94A3B8' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Re-type password"
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 36px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Mobile Number (Optional) */}
              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Mobile Number (Optional)
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94A3B8' }} />
                  <input
                    type="tel"
                    value={formData.mobileNo}
                    onChange={(e) => setFormData({ ...formData, mobileNo: e.target.value })}
                    placeholder="Enter phone number"
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 36px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  background: 'var(--primary-color, #E05E3A)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  opacity: submitting ? 0.7 : 1,
                  boxShadow: '0 4px 14px rgba(224, 94, 58, 0.35)',
                  transition: 'background 0.15s ease',
                }}
              >
                {submitting ? 'Activating Workspace...' : 'Activate My Workspace'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '12.5px', color: '#64748B' }}>
                  Already have an active account?{' '}
                  <Link to="/login" style={{ color: '#E05E3A', fontWeight: 600, textDecoration: 'none' }}>
                    Sign in here
                  </Link>
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default AcceptInvitation
