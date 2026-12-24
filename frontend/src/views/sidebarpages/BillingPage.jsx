import React, { useState, useEffect, useContext, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Container, Row, Col, Card, Button, Badge, Modal, Spinner } from '../../components/ui'
import { ProgressBar } from 'react-bootstrap'
import { Helmet } from 'react-helmet'
import {
  FiCheck,
  FiClock,
  FiAlertCircle,
  FiCreditCard,
  FiXCircle,
  FiUsers,
  FiInbox,
  FiFolder,
  FiGitBranch,
  FiTag,
  FiX,
  FiArrowRight,
} from 'react-icons/fi'
import { Sparkles } from 'lucide-react'
import { AuthContext } from '../../AuthContext'
import apiClient from '../../api/axiosClient'
import toast from 'react-hot-toast'
import EmptyState from '../../components/mycomponent/EmptyState'
import PlanCelebrationModal from '../../components/PlanCelebrationModal'
import '../../styles/myjobb-tokens.css'
import '../sidebarCSS/comStyle.css'
import '../sidebarCSS/table.css'

gsap.registerPlugin(useGSAP)

const getApiErrorMessage = (err, fallback) =>
  err?.data?.message || err?.response?.data?.message || err?.message || fallback

const BillingPage = () => {
  const { userData } = useContext(AuthContext)
  const navigate = useNavigate()
  const canManageBilling =
    userData?.roleId?.roleName === 'Admin' ||
    (userData?.roleId?.permissions || []).includes('manage:billing')
  const isAdmin = canManageBilling

  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState([])
  const [mySubscription, setMySubscription] = useState(null)
  const [usageData, setUsageData] = useState(null)
  const [celebration, setCelebration] = useState({
    show: false,
    planName: '',
    billingCycle: 'monthly',
    isVip: false,
  })
  const [billingCycle, setBillingCycle] = useState('yearly') // 'monthly' | 'yearly' (matches EditorialPricing default)
  const [processingPlanId, setProcessingPlanId] = useState(null)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [openingPortal, setOpeningPortal] = useState(false)

  // Clean Checkout Confirmation + Optional Promo Code Modal
  const [checkoutPlan, setCheckoutPlan] = useState(null)
  const [showPromoInput, setShowPromoInput] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState(null)

  const billingRef = useRef(null)

  useGSAP(
    () => {
      if (loading) return
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      gsap.fromTo(
        '.billing-plan-card',
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.35,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform',
        },
      )
    },
    {
      scope: billingRef,
      dependencies: [loading, billingCycle],
      revertOnUpdate: true,
    },
  )

  const fetchData = async () => {
    try {
      setLoading(true)
      const [plansRes, myPlanRes, usageRes] = await Promise.all([
        apiClient.get('/subscription/plans'),
        apiClient.get('/subscription/my-plan'),
        apiClient.get('/subscription/usage'),
      ])

      if (plansRes.data?.success) setPlans(plansRes.data.data || [])
      if (myPlanRes.data?.success) setMySubscription(myPlanRes.data.data)
      if (usageRes.data?.success) setUsageData(usageRes.data.data)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load subscription details.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Open Billing Customer Portal (Dodo or Stripe)
  const handleOpenCustomerPortal = async () => {
    if (!canManageBilling) {
      toast.error('Only workspace administrators can access the billing portal.')
      return
    }

    try {
      setOpeningPortal(true)
      toast.loading('Opening Billing Customer Portal...', { id: 'portal-load' })
      const isStripe = mySubscription?.billingProvider === 'stripe' || Boolean(mySubscription?.stripeCustomerId)
      const endpoint = isStripe
        ? '/subscription/stripe/create-portal-session'
        : '/subscription/dodo/create-portal-session'

      const res = await apiClient.post(endpoint)
      toast.dismiss('portal-load')
      if (res.data?.success && res.data?.url) {
        window.location.href = res.data.url
      } else {
        toast.error(res.data?.message || 'Failed to open billing portal.')
      }
    } catch (err) {
      toast.dismiss('portal-load')
      toast.error(getApiErrorMessage(err, 'Failed to access Customer Portal.'))
    } finally {
      setOpeningPortal(false)
    }
  }

  // Listen for Checkout Return Redirects (Dodo or Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const rawSessionId = params.get('session_id')
    const sessionId = rawSessionId && rawSessionId !== '{CHECKOUT_SESSION_ID}' ? rawSessionId : null
    const subscriptionId = params.get('subscription_id')
    const paymentId = params.get('payment_id')
    const planId = params.get('planId')
    const cycle = params.get('billingCycle')
    const status = params.get('status')
    const provider = params.get('provider') || (sessionId?.startsWith('cs_') ? 'stripe' : 'dodo')

    if (status === 'cancelled' || status === 'failed') {
      toast(status === 'failed' ? 'Payment failed or was declined.' : 'Checkout was cancelled.')
      window.history.replaceState({}, document.title, window.location.pathname)
      return
    }

    if (sessionId || subscriptionId || paymentId) {
      const verifySession = async () => {
        try {
          toast.loading('Activating your subscription...', { id: 'billing-verify' })
          let endpoint
          if (provider === 'stripe') {
            endpoint = `/subscription/stripe/verify-session?sessionId=${encodeURIComponent(sessionId)}`
          } else {
            const qs = new URLSearchParams()
            if (sessionId) qs.set('sessionId', sessionId)
            if (subscriptionId) qs.set('subscriptionId', subscriptionId)
            if (paymentId) qs.set('paymentId', paymentId)
            if (planId) qs.set('planId', planId)
            if (cycle) qs.set('billingCycle', cycle)
            endpoint = `/subscription/dodo/verify-session?${qs.toString()}`
          }

          const res = await apiClient.get(endpoint)
          toast.dismiss('billing-verify')
          if (res.data?.success) {
            const activatedPlanName = res.data?.data?.planId?.planName || 'Pro'
            const activatedCycle = res.data?.data?.billingCycle || cycle || 'monthly'
            setCelebration({
              show: true,
              planName: activatedPlanName,
              billingCycle: activatedCycle,
              isVip: false,
            })
            window.history.replaceState({}, document.title, window.location.pathname)
            fetchData()
          } else {
            toast.error(res.data?.message || 'Verification could not complete.')
          }
        } catch (err) {
          toast.dismiss('billing-verify')
          toast.error(getApiErrorMessage(err, 'Subscription activation encountered an issue.'))
        }
      }
      verifySession()
    }
  }, [])

  // Step 1: User clicks a plan card button
  const handleSelectPlan = async (plan) => {
    if (!canManageBilling) {
      toast.error('Only workspace administrators can manage billing.')
      return
    }

    const currentPlanName = mySubscription?.planId?.planName || usageData?.plan
    if (currentPlanName?.toLowerCase() === plan.planName?.toLowerCase()) {
      toast('You are already on this plan.')
      return
    }

    // Active Stripe subscription -> direct Stripe change-plan API
    const hasActiveStripeSub =
      mySubscription?.status === 'active' &&
      mySubscription?.billingProvider === 'stripe' &&
      Boolean(mySubscription?.stripeSubscriptionId)

    if (hasActiveStripeSub) {
      try {
        setProcessingPlanId(plan._id)
        toast.loading(`Updating subscription to ${plan.planName}...`, { id: 'plan-update' })
        const res = await apiClient.post('/subscription/stripe/change-plan', {
          planId: plan._id,
          billingCycle,
        })
        toast.dismiss('plan-update')

        if (res.data?.success) {
          if (res.data.usePortal && res.data.url) {
            toast.loading('Redirecting to Billing Customer Portal...', { id: 'portal-redirect' })
            window.location.href = res.data.url
            return
          }
          toast.success(res.data.message || `Successfully changed plan to ${plan.planName}!`)
          await fetchData()
          return
        } else {
          toast.error(res.data?.message || 'Failed to update plan.')
          return
        }
      } catch (err) {
        toast.dismiss('plan-update')
        toast.error(getApiErrorMessage(err, 'Plan change failed. Opening customer portal...'))
        handleOpenCustomerPortal()
        return
      } finally {
        setProcessingPlanId(null)
      }
    }

    // Free plan switch -> no checkout modal needed
    if (plan.slug === 'free' || plan.price === 0) {
      await proceedToCheckout(plan, null)
      return
    }

    // Paid plan -> open clean Order Summary / Checkout modal (with optional promo code)
    setAppliedCoupon(null)
    setCouponInput('')
    setShowPromoInput(false)
    setCheckoutPlan(plan)
  }

  // Validate coupon inside the Checkout modal
  const handleApplyCoupon = async (e) => {
    if (e) e.preventDefault()
    if (!checkoutPlan) return
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      toast.error('Please enter a promo code.')
      return
    }

    try {
      setApplyingCoupon(true)
      const res = await apiClient.post('/subscription/validate-coupon', {
        code,
        planId: checkoutPlan._id,
        billingCycle,
      })

      if (res.data?.success && res.data?.data) {
        setAppliedCoupon(res.data.data)
        toast.success(res.data.message || `Promo code ${code} applied!`)
      } else {
        toast.error(res.data?.message || 'Invalid promo code.')
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired promo code.'))
    } finally {
      setApplyingCoupon(false)
    }
  }

  // Step 2: Execute Dodo Payments Checkout
  const proceedToCheckout = async (plan, couponCode) => {
    try {
      setProcessingPlanId(plan._id)
      toast.loading(`Initializing checkout for ${plan.planName}...`, { id: 'dodo-checkout-init' })

      const res = await apiClient.post('/subscription/dodo/create-checkout-session', {
        planId: plan._id,
        billingCycle,
        couponCode: couponCode || undefined,
      })
      toast.dismiss('dodo-checkout-init')

      if (!res.data?.success) {
        toast.error(res.data?.message || 'Failed to initialize checkout.')
        return
      }

      if (res.data.isFreePlan) {
        setCheckoutPlan(null)
        await fetchData()
        setCelebration({
          show: true,
          planName: res.data.planName || plan.planName,
          billingCycle: res.data.billingCycle || billingCycle,
          isVip: Boolean(res.data.isVipActivation),
        })
        return
      }

      if (res.data.url) {
        toast.loading('Redirecting to checkout...', { id: 'dodo-redirect' })
        window.location.href = res.data.url
        return
      }

      toast.error('Unable to retrieve checkout session URL.')
    } catch (err) {
      toast.dismiss('dodo-checkout-init')
      toast.error(getApiErrorMessage(err, 'Failed to start checkout.'))
    } finally {
      setProcessingPlanId(null)
    }
  }

  // Handle Cancellation
  const handleCancelSubscription = async () => {
    try {
      setCancelling(true)
      const res = await apiClient.post('/subscription/cancel')
      if (res.data?.success) {
        toast.success(res.data.message || 'Subscription scheduled for cancellation.')
        setShowCancelModal(false)
        await fetchData()
      } else {
        toast.error(res.data?.message || 'Failed to cancel subscription.')
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to cancel subscription.'))
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" style={{ color: '#0E3B31' }} />
        <p className="mt-3" style={{ fontSize: '13px', color: '#6D6A5E' }}>
          Loading subscription & billing details...
        </p>
      </Container>
    )
  }

  const currentPlan = mySubscription?.planId
  const status = mySubscription?.status || usageData?.status || 'trial'
  const isCancelledAtPeriodEnd = mySubscription?.cancelAtPeriodEnd || usageData?.cancelAtPeriodEnd
  const graceWarning = mySubscription?.graceWarning

  const checkoutBaseAmount = checkoutPlan
    ? billingCycle === 'yearly'
      ? Number(checkoutPlan.yearlyPrice || checkoutPlan.price * 10 || 0)
      : Number(checkoutPlan.price || 0)
    : 0
  const checkoutFinalAmount = appliedCoupon ? appliedCoupon.finalPrice : checkoutBaseAmount

  return (
    <Container className="p-0 pb-5 container-lg mt-3" ref={billingRef}>
      <Helmet>
        <title>Subscription & Billing — Clientmark</title>
      </Helmet>

      {/* Header */}
      <div className="mb-4">
        <span
          style={{
            fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: '#0E3B31',
            background: '#ECFDF5',
            border: '1px solid rgba(15, 167, 110, 0.25)',
            padding: '3px 10px',
            borderRadius: '9999px',
            display: 'inline-block',
            marginBottom: '8px',
          }}
        >
          Workspace Billing
        </span>
        <h1
          style={{
            fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
            fontSize: '30px',
            fontWeight: 500,
            color: '#26251F',
            letterSpacing: '-0.02em',
            marginBottom: '4px',
          }}
        >
          Subscription & Billing
        </h1>
        <p style={{ color: '#6D6A5E', fontSize: '13.5px', margin: 0 }}>
          Manage your agency plan, track live usage limits, and review invoice history.
        </p>
      </div>

      {/* Past-Due Grace Warning Banner */}
      {graceWarning?.isPastDue && (
        <div
          style={{
            backgroundColor: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: '14px',
            padding: '14px 18px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            color: '#92400E',
            fontSize: '13px',
          }}
        >
          <FiAlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <div>
            <strong>
              Payment Past Due
              {typeof graceWarning.daysLeft === 'number' ? ` (${graceWarning.daysLeft} days left in grace period)` : ''}:
            </strong>{' '}
            {graceWarning.reason}
          </div>
        </div>
      )}

      {/* ─── Current Plan & Usage Summary ─── */}
      <Row className="g-3 mb-4">
        {/* Current Plan Overview */}
        <Col lg={5} md={12}>
          <Card
            style={{
              border: '1px solid #E7E3DA',
              borderRadius: '18px',
              height: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 10px -4px rgba(38, 37, 31, 0.05)',
            }}
          >
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span
                    style={{
                      fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      color: '#6D6A5E',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Current Workspace Plan
                  </span>
                  <Badge
                    style={{
                      backgroundColor:
                        status === 'active' ? '#ECFDF5' : status === 'trial' ? '#FFFBEB' : '#FEF2F2',
                      color:
                        status === 'active' ? '#0E3B31' : status === 'trial' ? '#B45309' : '#B91C1C',
                      border: '1px solid rgba(15, 167, 110, 0.18)',
                      fontWeight: 600,
                      fontSize: '11px',
                      borderRadius: '9999px',
                      padding: '4px 10px',
                    }}
                  >
                    {status === 'active' ? 'Active' : status === 'trial' ? 'Trial Period' : 'Past Due'}
                  </Badge>
                </div>

                <h2
                  style={{
                    fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
                    fontSize: '28px',
                    fontWeight: 500,
                    color: '#26251F',
                    marginBottom: '6px',
                  }}
                >
                  {currentPlan?.planName || usageData?.plan || 'Free'}
                </h2>

                <p style={{ fontSize: '13px', color: '#6D6A5E', lineHeight: 1.5, marginBottom: '16px' }}>
                  {currentPlan?.description || 'Standard access tier for team collaboration and task tracking.'}
                </p>

                {mySubscription?.currentPeriodEnd && (
                  <div
                    style={{
                      backgroundColor: '#FAF9F6',
                      border: '1px solid #E7E3DA',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      fontSize: '12.5px',
                      color: '#535045',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px',
                    }}
                  >
                    <FiClock size={15} style={{ color: '#0FA76E' }} />
                    <span>
                      Renewal Date:{' '}
                      <strong style={{ color: '#26251F' }}>
                        {new Date(mySubscription.currentPeriodEnd).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </strong>
                    </span>
                  </div>
                )}

                {isCancelledAtPeriodEnd && (
                  <div
                    style={{
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#92400E',
                      marginBottom: '16px',
                      display: 'flex',
                      gap: '8px',
                    }}
                  >
                    <FiAlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>
                      Subscription is set to cancel at the end of the billing period. Your workspace will remain active until then.
                    </span>
                  </div>
                )}
              </div>

              {isAdmin && (
                <div className="pt-3 d-flex flex-column gap-2" style={{ borderTop: '1px solid #EFECE6', marginTop: 'auto' }}>
                  <button
                    type="button"
                    disabled={openingPortal}
                    onClick={handleOpenCustomerPortal}
                    style={{
                      width: '100%',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      border: '1px solid #DFDBD0',
                      color: '#1F1E19',
                      backgroundColor: '#FFFFFF',
                      padding: '10px 16px',
                      display: 'inline-flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: openingPortal ? 'not-allowed' : 'pointer',
                      opacity: openingPortal ? 0.65 : 1,
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
                      transition: 'background-color 0.15s ease, border-color 0.15s ease',
                    }}
                  >
                    <FiCreditCard size={15} style={{ flexShrink: 0, color: '#0E3B31' }} />
                    <span>{openingPortal ? 'Loading Portal...' : 'Manage Invoices & Billing Portal'}</span>
                  </button>

                  {status === 'active' && !isCancelledAtPeriodEnd && (
                    <div className="d-flex justify-content-center mt-1">
                      <button
                        type="button"
                        onClick={() => setShowCancelModal(true)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: '4px 8px',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#DC2626',
                          cursor: 'pointer',
                        }}
                      >
                        Cancel subscription
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Live Usage & Entitlement Limits */}
        <Col lg={7} md={12}>
          <Card
            style={{
              border: '1px solid #E7E3DA',
              borderRadius: '18px',
              height: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 10px -4px rgba(38, 37, 31, 0.05)',
            }}
          >
            <Card.Body className="p-4 d-flex flex-column justify-content-between" style={{ height: '100%' }}>
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span
                    style={{
                      fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      color: '#6D6A5E',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Resource Usage & Limits
                  </span>
                  <span style={{ fontSize: '12px', color: '#8C8778' }}>
                    Live workspace quotas
                  </span>
                </div>

                <Row className="g-3">
                  {[
                    {
                      label: 'Team Members',
                      icon: FiUsers,
                      current: usageData?.usage?.users?.current ?? 0,
                      max: usageData?.usage?.users?.max ?? 3,
                    },
                    {
                      label: 'Leads',
                      icon: FiInbox,
                      current: usageData?.usage?.leads?.current ?? 0,
                      max: usageData?.usage?.leads?.max ?? 100,
                    },
                    {
                      label: 'Active Projects',
                      icon: FiFolder,
                      current: usageData?.usage?.projects?.current ?? 0,
                      max: usageData?.usage?.projects?.max ?? 5,
                    },
                    {
                      label: 'Branches',
                      icon: FiGitBranch,
                      current: usageData?.usage?.branches?.current ?? 0,
                      max: usageData?.usage?.branches?.max ?? 1,
                    },
                  ].map(({ label, icon: Icon, current, max }) => {
                    const isUnlimited = max === -1
                    const pct = isUnlimited ? 0 : Math.min(100, (current / (max || 1)) * 100)
                    const isNearLimit = !isUnlimited && pct >= 90

                    return (
                      <Col sm={6} xs={12} key={label}>
                        <div
                          style={{
                            backgroundColor: '#FAF9F6',
                            border: '1px solid #ECE8DF',
                            padding: '13px 15px',
                            borderRadius: '12px',
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span
                              style={{
                                fontSize: '12.5px',
                                fontWeight: 500,
                                color: '#4B483F',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '7px',
                              }}
                            >
                              <Icon size={14} style={{ color: '#0FA76E', flexShrink: 0 }} />
                              {label}
                            </span>
                            <strong
                              style={{
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#1F1E19',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {Number(current).toLocaleString('en-IN')} /{' '}
                              {isUnlimited ? '∞' : Number(max).toLocaleString('en-IN')}
                            </strong>
                          </div>
                          {!isUnlimited ? (
                            <div
                              style={{
                                height: '6px',
                                width: '100%',
                                borderRadius: '9999px',
                                backgroundColor: '#EAE6DC',
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  height: '100%',
                                  width: `${pct > 0 ? Math.max(pct, 4) : 0}%`,
                                  borderRadius: '9999px',
                                  backgroundColor: isNearLimit ? '#DC2626' : '#0FA76E',
                                  transition: 'width 0.35s ease',
                                }}
                              />
                            </div>
                          ) : (
                            <div style={{ fontSize: '11px', color: '#0FA76E', fontWeight: 600 }}>
                              Unlimited capacity
                            </div>
                          )}
                        </div>
                      </Col>
                    )
                  })}
                </Row>
              </div>

              {/* Feature Entitlements Checklist */}
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid #EFECE6' }}>
                <span
                  style={{
                    fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    color: '#6D6A5E',
                    letterSpacing: '0.05em',
                  }}
                >
                  Enabled Feature Entitlements
                </span>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {[
                    { label: 'WhatsApp Messaging & OTP', enabled: Boolean(usageData?.features?.whatsapp) },
                    { label: 'Reports & Excel Exports', enabled: Boolean(usageData?.features?.reports) },
                    { label: 'API & Webhook Integrations', enabled: Boolean(usageData?.features?.apiAccess) },
                  ].map(({ label, enabled }) => (
                    <span
                      key={label}
                      style={{
                        fontSize: '12px',
                        fontWeight: 500,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        backgroundColor: enabled ? '#ECFDF5' : '#F5F4F0',
                        border: enabled ? '1px solid #A7F3D0' : '1px solid #E7E3DA',
                        color: enabled ? '#065F46' : '#8C8778',
                      }}
                    >
                      {enabled ? (
                        <FiCheck size={12} style={{ color: '#0FA76E', flexShrink: 0 }} />
                      ) : (
                        <FiXCircle size={12} style={{ color: '#9C9789', flexShrink: 0 }} />
                      )}
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ─── Plan Switcher & Clean Pricing Grid (1:1 aligned with EditorialPricing) ─── */}
      <div className="mt-5 mb-4 text-center">
        <h2
          style={{
            fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
            fontSize: '30px',
            fontWeight: 500,
            color: '#26251F',
            letterSpacing: '-0.02em',
            marginBottom: '6px',
          }}
        >
          Simple plans, <span style={{ fontStyle: 'italic', color: '#0FA76E' }}>built to scale.</span>
        </h2>
        <p style={{ color: '#6D6A5E', fontSize: '14px', marginBottom: '22px' }}>
          Select the optimal tier for your agency size. Switch or upgrade at any time.
        </p>

        {/* Monthly / Annual Toggle (exact match with EditorialPricing) */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '5px',
            borderRadius: '9999px',
            background: '#F4F1EA',
            border: '1px solid #E7E3DA',
          }}
        >
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            style={{
              padding: '8px 18px',
              borderRadius: '9999px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13.5px',
              fontWeight: 500,
              background: billingCycle === 'monthly' ? '#FFFFFF' : 'transparent',
              color: billingCycle === 'monthly' ? '#0D0D0D' : '#67635B',
              boxShadow: billingCycle === 'monthly' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 18px',
              borderRadius: '9999px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13.5px',
              fontWeight: 500,
              background: billingCycle === 'yearly' ? '#FFFFFF' : 'transparent',
              color: billingCycle === 'yearly' ? '#0D0D0D' : '#67635B',
              boxShadow: billingCycle === 'yearly' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Annual</span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '9999px',
                background: 'rgba(227,169,79,0.22)',
                color: '#8A6337',
              }}
            >
              Save 17%
            </span>
          </button>
        </div>
      </div>

      {/* 4-Column Equal-Height Pricing Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))',
          gap: '18px',
          alignItems: 'stretch',
          marginBottom: '48px',
        }}
      >
        {plans.map((plan) => {
          const currentPlanName = mySubscription?.planId?.planName || usageData?.plan
          const isCurrent = currentPlanName?.toLowerCase() === plan.planName?.toLowerCase()
          const isFeatured = plan.slug === 'professional' || plan.planName === 'Professional'
          const displayMonthlyPrice =
            billingCycle === 'yearly'
              ? plan.yearlyPrice > 0
                ? Math.round(plan.yearlyPrice / 12)
                : 0
              : plan.price

          return (
            <div
              key={plan._id}
              className="billing-plan-card"
              style={{
                padding: '26px 24px',
                minHeight: '100%',
                position: 'relative',
                overflow: 'visible',
                display: 'flex',
                flexDirection: 'column',
                background: '#FFFFFF',
                borderRadius: '18px',
                border: isFeatured ? '1.5px solid #0E3B31' : '1px solid #E7E3DA',
                boxShadow: isFeatured
                  ? '0 16px 40px -16px rgba(14, 59, 49, 0.2)'
                  : '0 2px 6px rgba(38, 37, 31, 0.03)',
              }}
            >
              {isFeatured && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    background: '#0E3B31',
                    color: '#FFFFFF',
                    boxShadow: '0 4px 12px rgba(14, 59, 49, 0.22)',
                    whiteSpace: 'nowrap',
                    zIndex: 2,
                  }}
                >
                  <Sparkles size={11} />
                  Popular
                </span>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', gap: '8px' }}>
                <h3
                  style={{
                    fontFamily: "var(--cm-font-heading, 'Plus Jakarta Sans', sans-serif)",
                    fontSize: '21px',
                    fontWeight: 700,
                    margin: 0,
                    color: '#1C1B17',
                  }}
                >
                  {plan.planName}
                </h3>
              </div>

              <p
                style={{
                  fontSize: '13px',
                  margin: '0 0 18px',
                  minHeight: '38px',
                  lineHeight: 1.45,
                  color: '#67635B',
                }}
              >
                {plan.description}
              </p>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span
                    style={{
                      fontSize: '34px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      color: '#1C1B17',
                    }}
                  >
                    ₹{displayMonthlyPrice.toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: '13px', color: '#67635B' }}>/mo</span>
                </div>
                <div
                  style={{
                    fontSize: '11.5px',
                    marginTop: '2px',
                    minHeight: '16px',
                    color: '#8C8778',
                  }}
                >
                  {displayMonthlyPrice > 0
                    ? billingCycle === 'yearly'
                      ? `Billed ₹${(plan.yearlyPrice || 0).toLocaleString('en-IN')} annually`
                      : 'Billed monthly'
                    : 'Free forever'}
                </div>
              </div>

              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '0 0 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '9px',
                  flex: 1,
                }}
              >
                {plan.features?.map((feat, idx) => (
                  <li
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '9px',
                      fontSize: '13px',
                      lineHeight: 1.4,
                      color: '#2E2A22',
                    }}
                  >
                    <FiCheck
                      size={14}
                      style={{ color: '#0FA76E', marginTop: '2px', flexShrink: 0 }}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan)}
                disabled={isCurrent || processingPlanId === plan._id || !isAdmin}
                style={
                  isCurrent
                    ? {
                        width: '100%',
                        height: '42px',
                        borderRadius: '9999px',
                        border: '1px solid #E7E3DA',
                        background: '#F4F1EA',
                        color: '#8C8778',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: 'not-allowed',
                      }
                    : {
                        width: '100%',
                        height: '42px',
                        borderRadius: '9999px',
                        border: isFeatured ? 'none' : '1px solid #D5D0C5',
                        background: isFeatured ? '#0E3B31' : '#FFFFFF',
                        color: isFeatured ? '#FFFFFF' : '#1C1B17',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: !isAdmin ? 'not-allowed' : 'pointer',
                        opacity: !isAdmin ? 0.6 : 1,
                      }
                }
              >
                {processingPlanId === plan._id ? (
                  <Spinner size="sm" animation="border" />
                ) : isCurrent ? (
                  'Current Plan'
                ) : (
                  <>
                    <span>Select {plan.planName}</span>
                    <FiArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          )
        })}
      </div>

      {/* ─── Payment & Billing History Table ─── */}
      <div className="mt-4">
        <h3
          style={{
            fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
            fontSize: '24px',
            fontWeight: 500,
            color: '#26251F',
            letterSpacing: '-0.02em',
            marginBottom: '14px',
          }}
        >
          Payment & Billing History
        </h3>

        <div className="table-scroll-container" style={{ border: '1px solid #E7E3DA', borderRadius: '16px', background: '#FFFFFF' }}>
          <table className="user-table table mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Order / Reference</th>
                <th>Payment ID</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {!mySubscription?.paymentHistory || mySubscription.paymentHistory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-0 border-0">
                    <EmptyState
                      icon={FiCreditCard}
                      title="No payment history"
                      description="No payments or billing transactions recorded yet for this workspace."
                    />
                  </td>
                </tr>
              ) : (
                mySubscription.paymentHistory.map((item, index) => (
                  <tr key={index}>
                    <td>
                      {new Date(item.paidAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>{item.orderId || '--'}</td>
                    <td>
                      <code style={{ fontSize: '11px', color: '#26251F' }}>{item.transactionId || '--'}</code>
                    </td>
                    <td>
                      <strong>₹{(item.amount || 0).toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span style={{ textTransform: 'uppercase', fontSize: '11px', color: '#535045' }}>
                        {item.method || mySubscription?.billingProvider || 'dodo'}
                      </span>
                    </td>
                    <td>
                      <Badge
                        style={{
                          backgroundColor: item.status === 'success' ? '#ECFDF5' : '#FEF2F2',
                          color: item.status === 'success' ? '#0E3B31' : '#B91C1C',
                          fontWeight: 600,
                          fontSize: '11px',
                          borderRadius: '9999px',
                          padding: '3px 8px',
                        }}
                      >
                        {item.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── Clean Checkout Summary Modal (with Optional Promo Code) ─── */}
      <Modal
        show={Boolean(checkoutPlan)}
        onHide={() => {
          if (!processingPlanId) setCheckoutPlan(null)
        }}
        centered
      >
        <Modal.Header closeButton style={{ borderBottom: '1px solid #EFECE6', background: '#FFFFFF', padding: '18px 22px' }}>
          <Modal.Title
            style={{
              fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
              fontSize: '23px',
              fontWeight: 500,
              color: '#26251F',
            }}
          >
            Confirm Subscription
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: '#FFFFFF', padding: '20px 22px' }}>
          {checkoutPlan && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div
                style={{
                  background: '#FAF9F6',
                  border: '1px solid #E7E3DA',
                  borderRadius: '14px',
                  padding: '16px',
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: '#26251F' }}>
                      {checkoutPlan.planName} Plan
                    </div>
                    <div style={{ fontSize: '12px', color: '#6D6A5E' }}>
                      {billingCycle === 'yearly' ? 'Annual billing cycle' : 'Monthly billing cycle'}
                    </div>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: '#26251F' }}>
                    ₹{checkoutBaseAmount.toLocaleString('en-IN')}
                  </div>
                </div>

                {appliedCoupon && (
                  <div
                    className="d-flex justify-content-between align-items-center pt-2 mt-2"
                    style={{ borderTop: '1px dashed #E7E3DA', fontSize: '13px', color: '#0E3B31' }}
                  >
                    <span className="d-inline-flex align-items-center gap-1">
                      <FiTag size={13} style={{ color: '#0FA76E' }} />
                      Promo ({appliedCoupon.code})
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null)
                          setCouponInput('')
                        }}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#8C8778',
                          padding: '0 4px',
                          cursor: 'pointer',
                        }}
                        title="Remove promo code"
                      >
                        <FiX size={13} />
                      </button>
                    </span>
                    <strong>-₹{appliedCoupon.discountAmount.toLocaleString('en-IN')}</strong>
                  </div>
                )}

                <div
                  className="d-flex justify-content-between align-items-center pt-3 mt-3"
                  style={{ borderTop: '1px solid #E7E3DA' }}
                >
                  <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#26251F' }}>
                    Total due today
                  </span>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: '#0E3B31' }}>
                    ₹{checkoutFinalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Clear Interactive Promo Code Trigger / Input */}
              {!appliedCoupon && (
                <div>
                  {!showPromoInput ? (
                    <button
                      type="button"
                      onClick={() => setShowPromoInput(true)}
                      style={{
                        width: '100%',
                        border: '1px dashed #CFCAC0',
                        background: '#FAF9F6',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#26251F',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <FiTag size={14} style={{ color: '#0FA76E' }} />
                        <span>Have a promo code?</span>
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0E3B31',
                          background: '#E8F7F0',
                          border: '1px solid #BDEBD5',
                          borderRadius: '9999px',
                          padding: '3px 10px',
                        }}
                      >
                        + Add code
                      </span>
                    </button>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="d-flex align-items-center gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter promo code (e.g. WELCOME20)"
                        autoFocus
                        style={{
                          flex: 1,
                          padding: '9px 14px',
                          borderRadius: '9999px',
                          border: '1px solid #CFCAC0',
                          background: '#FAF9F6',
                          fontSize: '12.5px',
                          fontFamily: "var(--cm-font-mono, 'Geist Mono', monospace)",
                          outline: 'none',
                        }}
                      />
                      <button
                        type="submit"
                        disabled={applyingCoupon || !couponInput.trim()}
                        style={{
                          border: 'none',
                          borderRadius: '9999px',
                          padding: '9px 16px',
                          background: '#26251F',
                          color: '#FAF9F6',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: applyingCoupon || !couponInput.trim() ? 'not-allowed' : 'pointer',
                          opacity: applyingCoupon || !couponInput.trim() ? 0.55 : 1,
                        }}
                      >
                        {applyingCoupon ? 'Checking...' : 'Apply'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPromoInput(false)
                          setCouponInput('')
                        }}
                        title="Close promo input"
                        style={{
                          border: '1px solid #E7E3DA',
                          background: '#FFFFFF',
                          color: '#6D6A5E',
                          borderRadius: '9999px',
                          width: '34px',
                          height: '34px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <FiX size={14} />
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '1px solid #EFECE6', background: '#FFFFFF', padding: '14px 22px', gap: '8px' }}>
          <Button
            variant="light"
            disabled={Boolean(processingPlanId)}
            onClick={() => setCheckoutPlan(null)}
            style={{ fontSize: '13px', borderRadius: '9999px', border: '1px solid #DFDBD0' }}
          >
            Cancel
          </Button>
          <button
            type="button"
            disabled={Boolean(processingPlanId)}
            onClick={() => proceedToCheckout(checkoutPlan, appliedCoupon?.code)}
            className="mj-cta-emerald"
            style={{ height: '38px', padding: '0 20px', fontSize: '13px', cursor: 'pointer' }}
          >
            {processingPlanId ? (
              <Spinner size="sm" animation="border" />
            ) : (
              <>
                <span>{checkoutFinalAmount === 0 ? 'Activate Plan Free (₹0)' : 'Continue to Payment'}</span>
                <FiArrowRight size={14} />
              </>
            )}
          </button>
        </Modal.Footer>
      </Modal>

      {/* ─── Cancel Subscription Modal ─── */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)} centered>
        <Modal.Header closeButton style={{ borderBottom: '1px solid #E7E3DA', background: '#FAF9F6' }}>
          <Modal.Title
            style={{
              fontFamily: "var(--cm-font-heading, 'EB Garamond', Georgia, serif)",
              fontSize: '22px',
              fontWeight: 500,
              color: '#26251F',
            }}
          >
            Cancel Subscription
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-4" style={{ background: '#FAF9F6' }}>
          <p style={{ fontSize: '13.5px', color: '#3D3B32', lineHeight: 1.55 }}>
            Are you sure you want to cancel your <strong>{currentPlan?.planName}</strong> subscription?
          </p>
          <div
            style={{
              backgroundColor: '#FFFBEB',
              border: '1px solid #FDE68A',
              padding: '12px',
              borderRadius: '10px',
              fontSize: '12.5px',
              color: '#92400E',
            }}
          >
            Your plan will remain active until the end of your current period on{' '}
            <strong>
              {mySubscription?.currentPeriodEnd
                ? new Date(mySubscription.currentPeriodEnd).toLocaleDateString()
                : 'renewal date'}
            </strong>
            . You will not be charged again.
          </div>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '1px solid #E7E3DA', background: '#FAF9F6' }}>
          <Button
            variant="light"
            onClick={() => setShowCancelModal(false)}
            style={{ fontSize: '13px', borderRadius: '9999px', border: '1px solid #DFDBD0' }}
          >
            Keep Subscription
          </Button>
          <Button
            variant="danger"
            onClick={handleCancelSubscription}
            disabled={cancelling}
            style={{ fontSize: '13px', borderRadius: '9999px' }}
          >
            {cancelling ? <Spinner size="sm" animation="border" /> : 'Confirm Cancellation'}
          </Button>
        </Modal.Footer>
      </Modal>

      <PlanCelebrationModal
        show={celebration.show}
        planName={celebration.planName}
        billingCycle={celebration.billingCycle}
        isVip={celebration.isVip}
        onClose={() => setCelebration((prev) => ({ ...prev, show: false }))}
        onGoDashboard={() => {
          setCelebration((prev) => ({ ...prev, show: false }))
          const slug = userData?.tenantId?.slug
          navigate(slug ? `/${slug}/dashboard` : '/dashboard')
        }}
      />
    </Container>
  )
}

export default BillingPage
