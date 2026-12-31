'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowDownIcon, ArrowRightIcon } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { HeroClassScene } from '@/components/marketing/hero-class-scene'
import { Button } from '@/components/ui/button'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { usePublicAuth } from '@/lib/use-public-auth'

/**
 * 1. Hero:
 * - Large subtle Arabic-inspired calligraphy stroke SVG drawn on load
 * - Premium tab/app-window Arabic live audio class scene with desktop scroll parallax
 * - Floating Arabic word & Bangla question chips with gentle transform loops
 * - Minimal scroll cue
 */
export function LandingHero() {
  const { hero } = LANDING_CONTENT
  const auth = usePublicAuth()
  const rootRef = useRef<HTMLElement>(null)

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
    const heroWindow = root.querySelector('[data-hero-window]')
    const sceneTopbar = root.querySelector('[data-scene-topbar]')
    const sceneBoard = root.querySelector('[data-scene-board]')
    const sceneVoice = root.querySelector('[data-scene-voice]')
    const sceneStudents = root.querySelectorAll('[data-scene-student]')
    const heroChips = root.querySelectorAll('[data-hero-chip]')
    const waveBars = root.querySelectorAll<HTMLElement>('[data-scene-wave]')
    const liveDot = root.querySelector('[data-scene-live-dot]')
    const chipFloats = root.querySelectorAll<HTMLElement>('[data-chip-float]')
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

    // Subtle audio waveform loop near teacher tile
    waveBars.forEach((bar, i) => {
      const targetScale = Number(bar.dataset.waveScale ?? 0.65)
      gsap.fromTo(
        bar,
        { scaleY: 0.28 },
        {
          scaleY: targetScale,
          duration: 0.55 + (i % 3) * 0.16,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: i * 0.09,
        },
      )
    })

    // Soft pulsing LIVE dot (flat opacity/scale only, zero glow)
    if (liveDot) {
      gsap.to(liveDot, {
        opacity: 0.35,
        scale: 0.85,
        duration: 1.05,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }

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
      if (heroWindow) {
        tl.fromTo(
          heroWindow,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.72, clearProps: 'transform,opacity' },
          0.12,
        )
      }
      if (sceneTopbar) {
        tl.fromTo(
          sceneTopbar,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.4, clearProps: 'transform,opacity' },
          0.22,
        )
      }
      if (sceneBoard) {
        tl.fromTo(
          sceneBoard,
          { opacity: 0, y: 12, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.56,
            clearProps: 'transform,opacity',
          },
          0.28,
        )
      }
      if (sceneVoice) {
        tl.fromTo(
          sceneVoice,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.46, clearProps: 'transform,opacity' },
          0.38,
        )
      }
      if (sceneStudents.length) {
        tl.fromTo(
          sceneStudents,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.055,
            clearProps: 'transform,opacity',
          },
          0.44,
        )
      }
      if (heroChips.length) {
        tl.fromTo(
          heroChips,
          { opacity: 0, y: 12, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.48,
            stagger: 0.1,
            clearProps: 'transform,opacity',
          },
          0.54,
        )
      }

      // Continuous gentle floating loops on inner wrappers (different speeds, transform only)
      const floatConfigs = [
        { y: -6, duration: 3.5 },
        { y: 5, duration: 4.4 },
      ]
      chipFloats.forEach((el, idx) => {
        const cfg = floatConfigs[idx % floatConfigs.length] ?? { y: -5, duration: 3.8 }
        gsap.to(el, {
          y: cfg.y,
          duration: cfg.duration,
          delay: 0.95 + idx * 0.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })

      // Subtle scroll parallax on the app window
      if (heroWindow) {
        gsap.fromTo(
          heroWindow,
          { y: 0 },
          {
            y: -18,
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
      if (heroWindow) {
        tl.fromTo(
          heroWindow,
          { opacity: 0 },
          { opacity: 1, duration: 0.55, clearProps: 'opacity' },
          0.18,
        )
      }
      if (sceneBoard) {
        tl.fromTo(
          sceneBoard,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.42, clearProps: 'transform,opacity' },
          0.24,
        )
      }
      if (sceneVoice) {
        tl.fromTo(
          sceneVoice,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.36, clearProps: 'transform,opacity' },
          0.3,
        )
      }
      if (sceneStudents.length) {
        tl.fromTo(
          sceneStudents,
          { opacity: 0, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            stagger: 0.04,
            clearProps: 'transform,opacity',
          },
          0.34,
        )
      }
      if (heroChips.length) {
        tl.fromTo(
          heroChips,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          0.42,
        )
      }

      // Lighter float on tablet/phone
      chipFloats.forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -3 : 3,
          duration: 3.8 + idx * 0.4,
          delay: 0.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })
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

          {/* Right arch visual: bespoke live-class editorial scene */}
          <div className="relative md:col-span-6 lg:col-span-5">
            <HeroClassScene />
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
