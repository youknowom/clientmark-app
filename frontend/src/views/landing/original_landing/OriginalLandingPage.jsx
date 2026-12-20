import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { resetToDefaultFavicon } from '../../../helpers/dynamicFavicon'

import { LandingNavbar } from '../LandingNavbar'
import { HeroSection } from '../HeroSection'
import { FeatureBentoGrid as OriginalFeatureBentoGrid } from './OriginalFeatureBentoGrid'
import { FeaturedWorkSection } from '../FeaturedWorkSection'
import { PrinciplesSection } from '../PrinciplesSection'
import { StudioStatsSection } from '../StudioStatsSection'
import { PricingSection } from '../PricingSection'
import { FaqSection } from '../FaqSection'
import { PreFooterCta } from '../PreFooterCta'
import { LandingFooter } from '../LandingFooter'
import { ClientmarkCopilot } from '../../../components/brand/ClientmarkCopilot'

import '../../../styles/clientmark-landing.css'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/**
 * OriginalLandingPage — Exact light-mode Clientmark landing page restored
 * from commit fbf2174 (matches the live clientmark.app layout).
 * Mounted at /original-landing so visitors on RevampWinterLanding can
 * browse the full original site anytime.
 */
export default function OriginalLandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [demoLoading] = useState(false)
  const landingRef = useRef(null)
  const navigate = useNavigate()

  // Live demo sandbox endpoint was removed in commit be00dc3; route smoothly to trial signup
  const handleDemoClick = () => {
    toast('Start your free 14-day trial to explore a live workspace.')
    navigate('/register')
  }

  useEffect(() => {
    resetToDefaultFavicon()
    document.title = 'Clientmark: CRM, WhatsApp Pipelines & Project Delivery'

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      const headings = landingRef.current?.querySelectorAll('[data-reveal="words"]') || []
      headings.forEach((heading) => {
        const words = heading.querySelectorAll('.reveal-word')
        if (words.length > 0) {
          gsap.fromTo(
            words,
            { y: 30, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.65,
              stagger: 0.05,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: heading,
                start: 'top 85%',
                toggleActions: 'play none none none',
              },
            }
          )
        }
      })

      const bentoCards = landingRef.current?.querySelectorAll('#services .cm-card-3d') || []
      if (bentoCards.length > 0) {
        gsap.fromTo(
          bentoCards,
          { y: 35, autoAlpha: 0, scale: 0.98 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '#services',
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      const statCards = landingRef.current?.querySelectorAll('.cm-stat-card') || []
      if (statCards.length > 0) {
        gsap.fromTo(
          statCards,
          { y: 30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: statCards[0],
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      const pricingCards = landingRef.current?.querySelectorAll('#pricing .cm-card-3d') || []
      if (pricingCards.length > 0) {
        gsap.fromTo(
          pricingCards,
          { y: 30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '#pricing',
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        )
      }
    },
    {
      scope: landingRef,
      dependencies: [],
      revertOnUpdate: true,
    }
  )

  return (
    <div
      ref={landingRef}
      style={{
        backgroundColor: '#F5F5F7',
        color: '#161722',
        minHeight: '100vh',
        fontFamily: "var(--cm-font, 'Poppins', sans-serif)",
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <LandingNavbar
        scrolled={scrolled}
        onDemoClick={handleDemoClick}
        demoLoading={demoLoading}
      />

      <HeroSection onDemoClick={handleDemoClick} demoLoading={demoLoading} />

      <OriginalFeatureBentoGrid />

      <FeaturedWorkSection />

      <PrinciplesSection />

      <StudioStatsSection />

      <PricingSection />

      <FaqSection />

      <PreFooterCta onDemoClick={handleDemoClick} demoLoading={demoLoading} />

      <LandingFooter />

      <ClientmarkCopilot />
    </div>
  )
}
