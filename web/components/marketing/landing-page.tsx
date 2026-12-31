'use client'

import { useEffect } from 'react'

import { AcademyDataProvider } from '@/components/marketing/academy-data'
import { LandingHero } from '@/components/marketing/landing-hero'
import {
  LandingContrast,
  LandingFinalCta,
  LandingJoinSteps,
  LandingLearningPath,
  LandingTeacher,
  LandingTrustStrip,
  LandingWeekRoutine,
} from '@/components/marketing/landing-sections'
import { LandingPrograms } from '@/components/marketing/landing-programs'
import { LandingFaq } from '@/components/marketing/landing-faq'
import { LandingScrollProgress } from '@/components/marketing/landing-scroll-progress'
import { LandingSmoothScroll } from '@/components/marketing/landing-smooth-scroll'
import { registerGsap, ScrollTrigger } from '@/lib/gsap'

/**
 * Editorial landing page — strictly follows the 11-section spec:
 * Nav (SiteHeader) → Hero → Trust strip → Ch 01 Contrast → Ch 02 Learning path →
 * Ch 03 Week routine → Ch 04 Teacher → Ch 05 Programs (live API) →
 * Join steps → FAQ → Final CTA + Footer (SiteFooter).
 */
export function LandingPage() {
  useEffect(() => {
    registerGsap()
    let timer = 0
    function onResize() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        ScrollTrigger.refresh()
      }, 150)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div lang="bn" className="landing-bn">
      <LandingSmoothScroll>
        <AcademyDataProvider>
          <LandingScrollProgress />
          <LandingHero />
          <LandingTrustStrip />
          <LandingContrast />
          <LandingLearningPath />
          <LandingWeekRoutine />
          <LandingTeacher />
          <LandingPrograms />
          <LandingJoinSteps />
          <LandingFaq />
          <LandingFinalCta />
        </AcademyDataProvider>
      </LandingSmoothScroll>
    </div>
  )
}
