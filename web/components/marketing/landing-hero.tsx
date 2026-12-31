'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'

import {
  TelegramIcon,
  ZoomIcon,
} from '@/components/brand/social-icons'
import { HeroCourseMarquee } from '@/components/marketing/hero-course-marquee'
import { useMarketingCopy } from '@/components/i18n/locale-provider'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { EASE } from '@/lib/gsap'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { useMagnetic } from '@/lib/gsap/use-magnetic'
import { usePrefersReducedMotion } from '@/lib/gsap/use-prefers-reduced-motion'
import { MEDIA } from '@/lib/marketing/media'
import { usePublicAuth } from '@/lib/use-public-auth'

/**
 * Centered academy opening over a photo background.
 * Headline, lead, and CTAs are ALWAYS rendered visible (never gated on
 * opacity-0), so they remain legible even if animations never trigger.
 */
export function LandingHero() {
  const t = useMarketingCopy()
  const auth = usePublicAuth()
  const secondaryCta = auth.authenticated
    ? { href: auth.homeHref, label: t.nav.goToApp }
    : { href: '/register', label: t.hero.ctaRegister }
  const rootRef = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()
  const magneticRef = useMagnetic<HTMLAnchorElement>(0.36)

  useGsapContext(rootRef, (gsap) => {
    if (reduced) return
    const root = rootRef.current
    if (!root) return

    const bg = root.querySelector<HTMLElement>('[data-hero-bg]')
    const headline = root.querySelector<HTMLElement>('[data-hero-headline]')
    const soft = root.querySelectorAll('[data-hero-fade]')
    const arrow = root.querySelector('[data-hero-arrow]')

    // Subtle vertical lift only — never hides text behind opacity: 0.
    if (headline) {
      gsap.from(headline, {
        y: 16,
        duration: 0.7,
        ease: EASE.expo,
        clearProps: 'transform',
      })
    }

    if (soft.length) {
      gsap.from(soft, {
        y: 12,
        duration: 0.6,
        stagger: 0.08,
        ease: EASE.expo,
        clearProps: 'transform',
      })
    }

    if (arrow) {
      gsap.to(arrow, {
        x: 4,
        duration: 0.85,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 0.5,
      })
    }

    if (bg) {
      gsap.to(bg, {
        yPercent: 10,
        scale: 1.05,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      })
    }
  }, [reduced])

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          data-hero-bg
          src={MEDIA.heroBg.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-background/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary-wash/55 via-background/50 to-background" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
        </div>
      </div>

      <Container
        width="marketing"
        className="relative z-10 flex flex-col items-center pt-10 text-center sm:pt-14 lg:pt-16"
      >
        <div
          data-hero-fade
          className="flex max-w-xl flex-col items-center gap-3.5 sm:gap-4"
        >
          <div
            className="relative flex h-12 items-center justify-center sm:h-14"
            aria-label="Live on Zoom and Telegram"
          >
            <span className="relative z-10 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background sm:size-12">
              <ZoomIcon className="size-5" />
              <span className="sr-only">Zoom</span>
            </span>
            <span className="-ml-3 flex size-11 items-center justify-center rounded-full bg-primary-strong text-primary-foreground ring-2 ring-background sm:size-12">
              <TelegramIcon className="size-5" />
              <span className="sr-only">Telegram</span>
            </span>
          </div>

          <p className="font-heading text-base font-semibold tracking-tight text-balance text-foreground sm:text-lg md:text-xl">
            {t.hero.identity}
          </p>
        </div>

        <h1
          id="hero-heading"
          data-hero-headline
          className="mt-7 max-w-3xl font-heading text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:mt-8 sm:text-5xl lg:text-6xl"
        >
          {t.hero.headline}
        </h1>

        <p
          data-hero-fade
          className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:mt-6 sm:text-lg"
        >
          {t.hero.lead}
        </p>

        <div
          data-hero-fade
          className="mt-8 flex w-full max-w-md flex-col gap-3 sm:mt-10 sm:max-w-none sm:w-auto sm:flex-row sm:items-center sm:justify-center"
        >
          <Button
            size="lg"
            className="min-h-12 w-full px-7 sm:w-auto"
            render={<Link ref={magneticRef} href="#programs" />}
          >
            {t.hero.ctaPrograms}
            <span data-hero-arrow className="inline-flex">
              <ArrowRightIcon />
            </span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="min-h-12 w-full border-border/80 bg-background/80 px-6 backdrop-blur-sm sm:w-auto"
            render={<Link href={secondaryCta.href} />}
          >
            {secondaryCta.label}
          </Button>
        </div>
      </Container>

      <div className="relative z-10 mt-12 pb-4 sm:mt-16 sm:pb-6 lg:mt-20">
        <HeroCourseMarquee />
      </div>
    </section>
  )
}
