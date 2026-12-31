'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { usePublicAuth } from '@/lib/use-public-auth'

/**
 * Hero: deep emerald #0A3527 panel.
 * Left: oversized serif headline (line-mask reveal), subline, 1 primary + 1 secondary CTA.
 * Right: arch-shaped image visual (scale/opacity reveal).
 * Uses fromTo with clearProps so StrictMode double-mounts never leave elements at opacity 0.
 */
export function LandingHero() {
  const { hero } = LANDING_CONTENT
  const auth = usePublicAuth()
  const rootRef = useRef<HTMLElement>(null)

  const secondaryHref =
    auth.ready && auth.authenticated ? auth.homeHref : hero.secondaryCta.href
  const secondaryLabel =
    auth.ready && auth.authenticated ? 'Open portal' : hero.secondaryCta.label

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

    mm.add('(min-width: 1024px)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, clearProps: 'transform,opacity' },
          0,
        )
      }
      if (lines.length) {
        tl.fromTo(
          lines,
          { yPercent: 100, opacity: 0 },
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
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.68, clearProps: 'transform,opacity' },
          0.26,
        )
      }
      if (ctas.length) {
        tl.fromTo(
          ctas,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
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
          { opacity: 1, y: 0, duration: 0.78, clearProps: 'transform,opacity' },
          0.14,
        )
      }
      if (archImg) {
        tl.fromTo(
          archImg,
          { scale: 1.07 },
          { scale: 1, duration: 0.85, clearProps: 'transform' },
          0.14,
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
          { y: 0, opacity: 1, duration: 0.54, clearProps: 'transform,opacity' },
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
            duration: 0.54,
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
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="bg-emerald-deep text-ivory"
      aria-labelledby="hero-heading"
    >
      <Container width="marketing" className="py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-10 lg:gap-16">
          {/* Left editorial column */}
          <div className="md:col-span-7">
            <p
              data-hero-eyebrow
              className="text-xs font-medium tracking-[0.2em] text-ivory/75 uppercase"
            >
              {hero.eyebrow}
            </p>

            <h1
              id="hero-heading"
              className="mt-5 font-display text-[2.6rem] leading-[1.04] font-normal tracking-[-0.02em] text-balance text-ivory sm:text-[3.4rem] lg:text-[4.35rem]"
            >
              {hero.headlineLines.map((line) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <span data-hero-line className="block will-change-transform">
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <p
              data-hero-subline
              className="mt-5 max-w-xl text-base leading-[1.7] text-ivory/80 sm:text-lg"
            >
              {hero.subline}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div data-hero-cta>
                <Button
                  size="lg"
                  className="min-h-12 w-full rounded-md bg-ivory px-7 text-sm font-semibold text-emerald-deep hover:bg-sand sm:w-auto sm:text-base"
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
                  className="min-h-12 w-full rounded-md border-ivory/35 bg-transparent px-7 text-sm font-medium text-ivory hover:bg-ivory/10 hover:text-ivory sm:w-auto sm:text-base"
                  render={<Link href={secondaryHref} />}
                >
                  {secondaryLabel}
                </Button>
              </div>
            </div>
          </div>

          {/* Right arch visual */}
          <div className="md:col-span-5">
            <figure
              data-hero-arch
              className="mx-auto max-w-sm md:mr-0 md:ml-auto lg:max-w-[23.5rem]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full border border-ivory/25 bg-emerald-mid">
                <Image
                  data-hero-arch-img
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 376px, (min-width: 768px) 40vw, 90vw"
                  className="object-cover will-change-transform"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs text-ivory/60 md:text-right">
                {hero.image.caption}
              </figcaption>
            </figure>
          </div>
        </div>
      </Container>
    </section>
  )
}
