'use client'

import { AcademyDataProvider } from '@/components/marketing/academy-data'
import { LandingHero } from '@/components/marketing/landing-hero'
import { LandingPrograms } from '@/components/marketing/landing-programs'
import { LandingEnrollment } from '@/components/marketing/landing-enrollment'
import { LandingFaq } from '@/components/marketing/landing-faq'
import { LandingCta } from '@/components/marketing/landing-cta'
import { LandingScrollProgress } from '@/components/marketing/landing-scroll-progress'
import { LandingSmoothScroll } from '@/components/marketing/landing-smooth-scroll'
import { useLocale } from '@/components/i18n/locale-provider'

/**
 * Public home page.
 * Kept focused: hero → live programs → enrollment & payment rules (once) → FAQ → CTA.
 */
export function LandingPage() {
  const { locale } = useLocale()

  return (
    <LandingSmoothScroll>
      <AcademyDataProvider>
        <LandingScrollProgress />
        <div key={locale}>
          <LandingHero />
          <LandingPrograms />
          <LandingEnrollment />
          <LandingFaq />
          <LandingCta />
        </div>
      </AcademyDataProvider>
    </LandingSmoothScroll>
  )
}
