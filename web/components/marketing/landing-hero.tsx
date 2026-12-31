'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDownIcon, ArrowRightIcon, CalendarIcon } from 'lucide-react'

import { useAcademyData } from '@/components/marketing/academy-data'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { usePublicAuth } from '@/lib/use-public-auth'

/**
 * 1. Hero:
 * - Large subtle Arabic-inspired calligraphy stroke SVG drawn on load
 * - Arch window with scroll-scrubbed layered image parallax (desktop)
 * - Floating live-batch card overlapping arch (real API data; calm fallback if 0 open)
 * - Minimal scroll cue
 */
export function LandingHero() {
  const { hero } = LANDING_CONTENT
  const auth = usePublicAuth()
  const { status, courses, openBatches } = useAcademyData()
  const rootRef = useRef<HTMLElement>(null)

  const liveBatch = openBatches[0] ?? null
  const liveCourse = liveBatch
    ? courses.find((c) => c.id === liveBatch.courseId) ?? null
    : null

  const secondaryHref =
    auth.ready && auth.authenticated ? auth.homeHref : hero.secondaryCta.href
  const secondaryLabel =
    auth.ready && auth.authenticated ? 'পোর্টাল' : hero.secondaryCta.label

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return

    const mm = gsap.matchMedia()
    const lines = root.querySelectorAll('[data-hero-line]')
    const eyebrow = root.querySelector('[data-hero-eyebrow]')
    const subline = root.querySelector('[data-hero-subline]')
    const ctas = root.querySelectorAll('[data-hero-cta]')
    const arch = root.querySelector('[data-hero-arch]')
    const archImg = root.querySelector('[data-hero-arch-img]')
    const floating = root.querySelector('[data-hero-float]')
    const strokes = root.querySelectorAll<SVGPathElement>('[data-calligraphy-stroke]')
    const scrollCue = root.querySelector('[data-scroll-cue]')

    // Draw calligraphic stroke lines subtly on mount
    strokes.forEach((path, i) => {
      const len = path.getTotalLength()
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 2.2,
        delay: 0.2 + i * 0.28,
        ease: 'power2.out',
      })
    })

    mm.add('(min-width: 1024px)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, clearProps: 'transform,opacity' },
          0,
        )
      }
      if (lines.length) {
        tl.fromTo(
          lines,
          { yPercent: 90, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.1,
            clearProps: 'transform,opacity',
          },
          0.08,
        )
      }
      if (subline) {
        tl.fromTo(
          subline,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, clearProps: 'transform,opacity' },
          0.26,
        )
      }
      if (ctas.length) {
        tl.fromTo(
          ctas,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          },
          0.34,
        )
      }
      if (arch) {
        tl.fromTo(
          arch,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity' },
          0.14,
        )
      }
      if (floating) {
        tl.fromTo(
          floating,
          { opacity: 0, y: 20, x: -8 },
          { opacity: 1, y: 0, x: 0, duration: 0.7, clearProps: 'transform,opacity' },
          0.48,
        )
      }

      // Layered parallax inside arch window on scroll
      if (archImg) {
        gsap.fromTo(
          archImg,
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1.12,
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        )
      }
      if (floating) {
        gsap.to(floating, {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        })
      }
    })

    mm.add('(max-width: 1023px)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      if (lines.length) {
        tl.fromTo(
          lines,
          { yPercent: 35, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          0,
        )
      }
      if (subline) {
        tl.fromTo(
          subline,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.52, clearProps: 'transform,opacity' },
          0.14,
        )
      }
      if (ctas.length) {
        tl.fromTo(
          ctas,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.06,
            clearProps: 'transform,opacity',
          },
          0.22,
        )
      }
      if (arch) {
        tl.fromTo(
          arch,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, clearProps: 'opacity' },
          0.18,
        )
      }
      if (floating) {
        tl.fromTo(
          floating,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, clearProps: 'transform,opacity' },
          0.35,
        )
      }
    })

    if (scrollCue) {
      gsap.to(scrollCue, {
        y: 6,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-emerald-deep text-ivory"
      aria-labelledby="hero-heading"
    >
      {/* Subtle large Arabic-inspired calligraphic reed-pen SVG stroke in background */}
      <svg
        aria-hidden
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full text-sand opacity-[0.11]"
      >
        <path
          data-calligraphy-stroke
          d="M -60 540 C 120 490, 220 260, 420 290 C 600 320, 560 590, 770 530 C 940 480, 1020 180, 1260 150"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          data-calligraphy-stroke
          d="M 80 120 C 260 100, 380 280, 520 240 C 660 200, 740 80, 960 190 C 1070 245, 1140 340, 1260 320"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          data-calligraphy-stroke
          d="M 240 660 C 420 620, 520 510, 680 560 C 850 615, 980 420, 1190 460"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>

      <Container
        width="marketing"
        className="relative z-10 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
      >
        <div className="grid items-center gap-12 md:grid-cols-12 md:gap-8 lg:gap-14">
          {/* Left column */}
          <div className="md:col-span-6 lg:col-span-7">
            <p
              data-hero-eyebrow
              className="font-sans text-xs font-medium tracking-[0.2em] text-ivory/75 uppercase"
            >
              {hero.eyebrow}
            </p>

            <h1
              id="hero-heading"
              className="mt-5 font-display text-[2.55rem] leading-[1.32] font-medium text-ivory sm:text-[3.35rem] lg:text-[4.3rem]"
            >
              {hero.headlineLines.map((line) => (
                <span key={line} className="block overflow-hidden pt-1 pb-2">
                  <span data-hero-line className="block will-change-transform">
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <p
              data-hero-subline
              className="mt-4 max-w-lg text-lg leading-[1.7] text-ivory/80 sm:text-xl"
            >
              {hero.subline}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div data-hero-cta>
                <Button
                  size="lg"
                  className="min-h-12 w-full rounded-md bg-ivory px-7 text-base font-semibold text-emerald-deep hover:bg-sand sm:w-auto"
                  render={<Link href={hero.primaryCta.href} />}
                >
                  {hero.primaryCta.label}
                  <ArrowRightIcon className="size-4" />
                </Button>
              </div>
              <div data-hero-cta>
                <Button
                  size="lg"
                  variant="outline"
                  className="min-h-12 w-full rounded-md border-ivory/35 bg-transparent px-7 text-base font-medium text-ivory hover:bg-ivory/10 hover:text-ivory sm:w-auto"
                  render={<Link href={secondaryHref} />}
                >
                  {secondaryLabel}
                </Button>
              </div>
            </div>
          </div>

          {/* Right arch visual + overlapping live-batch card */}
          <div className="relative md:col-span-6 lg:col-span-5">
            <div
              data-hero-arch
              className="relative mx-auto max-w-[19rem] sm:max-w-[22rem] md:mr-0 md:ml-auto lg:max-w-[24rem]"
            >
              {/* Outer offset hairline arch */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-3 -right-3 bottom-3 left-3 rounded-t-full border border-ivory/25"
              />
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full border border-ivory/35 bg-emerald-mid">
                <Image
                  data-hero-arch-img
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 384px, (min-width: 768px) 42vw, 85vw"
                  className="object-cover will-change-transform"
                />
              </div>

              {/* Floating live-batch card overlapping bottom-left edge of arch */}
              <Link
                href={liveCourse ? `/courses/${liveCourse.slug}` : '#programs'}
                data-hero-float
                className="absolute -bottom-5 left-0 z-20 block w-[min(16.5rem,calc(100%-1rem))] rounded-xl border border-sand bg-ivory p-4 text-ink shadow-md transition-transform duration-300 hover:-translate-y-0.5 sm:-left-6"
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-emerald-mid">
                  <span className="size-2 rounded-full bg-emerald-mid" />
                  <span>{liveBatch ? hero.floatingCard.liveLabel : hero.floatingCard.emptyTitle}</span>
                </div>
                {liveBatch ? (
                  <div className="mt-2 space-y-1">
                    <p className="truncate font-display text-lg leading-snug font-medium text-ink">
                      {liveCourse?.title ?? liveBatch.name}
                    </p>
                    <div className="flex items-center justify-between gap-2 font-sans text-xs text-muted-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CalendarIcon className="size-3.5 text-emerald-mid" />
                        {formatDate(liveBatch.courseStartDate)}
                      </span>
                      <span>
                        {liveBatch.seatsRemaining}
                        {hero.floatingCard.seatsSuffix}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {status === 'loading'
                      ? 'লোড হচ্ছে…'
                      : hero.floatingCard.emptyLine}
                  </p>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Minimal scroll cue */}
        <div className="mt-14 flex items-center justify-center md:justify-start">
          <a
            href="#method"
            data-scroll-cue
            className="inline-flex items-center gap-2 text-xs font-medium tracking-wider text-ivory/70 transition-colors hover:text-ivory"
          >
            <ArrowDownIcon className="size-3.5" />
            <span>{hero.scrollCue}</span>
          </a>
        </div>
      </Container>
    </section>
  )
}
