'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, CheckIcon, MinusIcon, UserIcon } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { cn } from '@/lib/utils'

function ChapterHeader({
  chapter,
  eyebrow,
  heading,
  intro,
  headingId,
}: {
  chapter?: string
  eyebrow: string
  heading: string
  intro?: string
  headingId: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium tracking-[0.2em] text-emerald-mid uppercase">
          {eyebrow}
        </span>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        {chapter ? (
          <span
            aria-hidden
            className="font-mono text-sm tracking-widest text-emerald-mid"
          >
            {chapter}
          </span>
        ) : null}
        <h2
          id={headingId}
          className="font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-balance text-foreground sm:text-4xl lg:text-5xl"
        >
          {heading}
        </h2>
      </div>
      {intro ? (
        <p className="max-w-2xl text-base leading-[1.7] text-muted-foreground sm:text-lg">
          {intro}
        </p>
      ) : null}
      <div
        data-chapter-rule
        aria-hidden
        className="h-px w-full origin-left bg-sand"
      />
    </div>
  )
}

/** 3. Trust strip — one horizontal line of key facts. */
export function LandingTrustStrip() {
  return (
    <section
      aria-label="Key facts"
      className="border-b border-sand bg-primary-wash"
    >
      <Container width="marketing">
        <ul className="grid grid-cols-2 divide-sand sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:divide-x">
          {LANDING_CONTENT.trustStrip.map((item) => (
            <li
              key={item}
              className="py-4 text-center text-xs font-medium tracking-[0.16em] text-ink uppercase sm:flex-1 sm:px-4 sm:py-5"
            >
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

/** 4. Chapter 01 — Problem -> solution contrast. */
export function LandingContrast() {
  const { contrast } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const cols = root.querySelectorAll('[data-contrast-col]')

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
    if (cols.length) {
      gsap.from(cols, {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="method"
      className="scroll-mt-20 border-b border-sand bg-background py-20 sm:py-24 lg:py-28"
      aria-labelledby="contrast-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          chapter={contrast.chapter}
          eyebrow={contrast.eyebrow}
          heading={contrast.heading}
          headingId="contrast-heading"
        />

        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          <div
            data-contrast-col
            className="rounded-xl border border-sand bg-primary-wash p-6 sm:p-8"
          >
            <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
              {contrast.problem.label}
            </p>
            <h3 className="mt-3 font-display text-2xl leading-tight font-normal text-foreground sm:text-3xl">
              {contrast.problem.title}
            </h3>
            <ul className="mt-6 space-y-4">
              {contrast.problem.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-base leading-relaxed text-muted-foreground"
                >
                  <MinusIcon className="mt-1.5 size-4 shrink-0 text-muted-foreground" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            data-contrast-col
            className="rounded-xl border border-emerald-deep bg-emerald-deep p-6 text-ivory sm:p-8"
          >
            <p className="text-xs font-medium tracking-[0.2em] text-ivory/70 uppercase">
              {contrast.solution.label}
            </p>
            <h3 className="mt-3 font-display text-2xl leading-tight font-normal text-ivory sm:text-3xl">
              {contrast.solution.title}
            </h3>
            <ul className="mt-6 space-y-4">
              {contrast.solution.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-base leading-relaxed text-ivory/85"
                >
                  <CheckIcon className="mt-1.5 size-4 shrink-0 text-ivory" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** 5. Chapter 02 — Learning path: Basic -> Intermediate -> Advanced with scroll-scrubbed progress line. */
export function LandingLearningPath() {
  const { learningPath } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return

    const rule = root.querySelector('[data-chapter-rule]')
    const hLine = root.querySelector('[data-path-progress-x]')
    const vLine = root.querySelector('[data-path-progress-y]')
    const items = root.querySelectorAll('[data-path-item]')
    const mm = gsap.matchMedia()

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }

    if (items.length) {
      gsap.from(items, {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }

    mm.add('(min-width: 768px)', () => {
      if (!hLine) return
      gsap.fromTo(
        hLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: 0.6,
          },
        },
      )
    })

    mm.add('(max-width: 767px)', () => {
      if (!vLine) return
      gsap.fromTo(
        vLine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 70%',
            end: 'bottom 65%',
            scrub: 0.5,
          },
        },
      )
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      id="path"
      className="scroll-mt-20 border-b border-sand bg-background py-20 sm:py-24 lg:py-28"
      aria-labelledby="path-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          chapter={learningPath.chapter}
          eyebrow={learningPath.eyebrow}
          heading={learningPath.heading}
          intro={learningPath.intro}
          headingId="path-heading"
        />

        {/* Desktop / tablet horizontal timeline */}
        <div className="relative">
          <div
            aria-hidden
            className="absolute top-3 right-0 left-0 hidden h-px bg-sand md:block"
          />
          <div
            data-path-progress-x
            aria-hidden
            className="absolute top-3 right-0 left-0 hidden h-0.5 origin-left bg-emerald-mid will-change-transform md:block"
          />

          {/* Mobile vertical progress line */}
          <div
            aria-hidden
            className="absolute top-0 bottom-0 left-[11px] w-px bg-sand md:hidden"
          />
          <div
            data-path-progress-y
            aria-hidden
            className="absolute top-0 bottom-0 left-[10.5px] w-0.5 origin-top bg-emerald-mid will-change-transform md:hidden"
          />

          <ol className="grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
            {learningPath.levels.map((level) => (
              <li
                key={level.level}
                data-path-item
                className="relative pl-10 md:pl-0"
              >
                <div className="flex items-center gap-3 md:block">
                  <span
                    aria-hidden
                    className="absolute top-1 left-0 flex size-6 items-center justify-center rounded-full border-2 border-emerald-mid bg-background md:static"
                  >
                    <span className="size-2 rounded-full bg-emerald-deep" />
                  </span>
                  <p className="text-xs font-medium tracking-[0.2em] text-emerald-mid uppercase md:mt-6">
                    {level.index} · {level.level}
                  </p>
                </div>
                <h3 className="mt-3 font-display text-2xl leading-tight font-normal text-foreground sm:text-3xl">
                  {level.title}
                </h3>
                <p className="mt-3 text-base leading-[1.7] text-muted-foreground">
                  {level.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}

/** 6. Chapter 03 — A week here: weekly routine grid. */
export function LandingWeekRoutine() {
  const { weekRoutine } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const cards = root.querySelectorAll('[data-day-card]')

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
    if (cards.length) {
      gsap.from(cards, {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="week"
      className="scroll-mt-20 border-b border-sand bg-primary-wash py-20 sm:py-24 lg:py-28"
      aria-labelledby="week-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          chapter={weekRoutine.chapter}
          eyebrow={weekRoutine.eyebrow}
          heading={weekRoutine.heading}
          intro={weekRoutine.intro}
          headingId="week-heading"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          {weekRoutine.days.map((item) => {
            const isLive = item.channel === 'Zoom'
            const isTelegram = item.channel === 'Telegram'
            return (
              <div
                key={item.day}
                data-day-card
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-4 sm:p-5',
                  isLive
                    ? 'border-emerald-deep bg-emerald-deep text-ivory'
                    : isTelegram
                      ? 'border-emerald-mid/35 bg-background text-foreground'
                      : 'border-sand bg-background/70 text-foreground',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-mono text-xs tracking-widest uppercase',
                        isLive ? 'text-ivory/75' : 'text-muted-foreground',
                      )}
                    >
                      {item.day}
                    </span>
                    <span
                      className={cn(
                        'text-[11px] font-medium tracking-[0.14em] uppercase',
                        isLive
                          ? 'text-ivory'
                          : isTelegram
                            ? 'text-emerald-mid'
                            : 'text-muted-foreground',
                      )}
                    >
                      {item.channel}
                    </span>
                  </div>
                  <p className="mt-4 font-display text-lg leading-snug font-normal">
                    {item.title}
                  </p>
                </div>
                <p
                  className={cn(
                    'mt-5 text-xs',
                    isLive ? 'text-ivory/70' : 'text-muted-foreground',
                  )}
                >
                  {item.timeSlot}
                </p>
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/** 7. Chapter 04 — Teacher profile with arch photo slot. */
export function LandingTeacher() {
  const { teacher } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const photo = root.querySelector('[data-teacher-arch]')
    const bio = root.querySelector('[data-teacher-bio]')

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
    if (photo) {
      gsap.from(photo, {
        y: 20,
        opacity: 0,
        duration: 0.76,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
    if (bio) {
      gsap.from(bio, {
        y: 20,
        opacity: 0,
        duration: 0.76,
        delay: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="teacher"
      className="scroll-mt-20 border-b border-sand bg-background py-20 sm:py-24 lg:py-28"
      aria-labelledby="teacher-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          chapter={teacher.chapter}
          eyebrow={teacher.eyebrow}
          heading={teacher.heading}
          headingId="teacher-heading"
        />

        <div className="grid items-center gap-10 md:grid-cols-12 lg:gap-16">
          <div data-teacher-arch className="md:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-t-full border border-sand bg-primary-wash md:mx-0 lg:max-w-sm">
              {teacher.photoSrc ? (
                <Image
                  src={teacher.photoSrc}
                  alt={teacher.photoAlt}
                  fill
                  sizes="(min-width: 1024px) 384px, 80vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
                  <span className="flex size-14 items-center justify-center rounded-full border border-sand bg-background text-emerald-mid">
                    <UserIcon className="size-6" />
                  </span>
                  <span className="text-xs font-medium tracking-[0.16em] uppercase">
                    {teacher.photoPlaceholder}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div data-teacher-bio className="space-y-5 md:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-emerald-mid uppercase">
                {teacher.role}
              </p>
              <h3 className="mt-2 font-display text-3xl leading-tight font-normal text-foreground sm:text-4xl">
                {teacher.name}
              </h3>
            </div>

            <p className="max-w-xl text-base leading-[1.75] text-muted-foreground sm:text-lg">
              {teacher.bio}
            </p>

            <ul className="space-y-2.5 border-t border-sand pt-5">
              {teacher.credentials.map((cred) => (
                <li
                  key={cred}
                  className="flex items-center gap-3 text-sm text-foreground sm:text-base"
                >
                  <span
                    aria-hidden
                    className="size-1.5 shrink-0 rounded-full bg-emerald-mid"
                  />
                  {cred}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** 9. Join steps — 3 short steps. */
export function LandingJoinSteps() {
  const { joinSteps } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const items = root.querySelectorAll('[data-join-step]')

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
    if (items.length) {
      gsap.from(items, {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="enrollment"
      className="scroll-mt-20 border-b border-sand bg-primary-wash py-20 sm:py-24 lg:py-28"
      aria-labelledby="join-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          eyebrow={joinSteps.eyebrow}
          heading={joinSteps.heading}
          headingId="join-heading"
        />

        <ol className="grid gap-8 md:grid-cols-3 lg:gap-10">
          {joinSteps.steps.map((step) => (
            <li
              key={step.index}
              data-join-step
              className="rounded-xl border border-sand bg-background p-6 sm:p-7"
            >
              <p className="font-mono text-xs tracking-widest text-emerald-mid">
                {step.index}
              </p>
              <h3 className="mt-4 font-display text-2xl leading-tight font-normal text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-base leading-[1.7] text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

/** 11. Final CTA (one calm band above deep-emerald footer). */
export function LandingFinalCta() {
  const { finalCta } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const inner = root.querySelector('[data-cta-inner]')
    if (inner) {
      gsap.from(inner, {
        y: 20,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      className="bg-emerald-deep py-20 text-ivory sm:py-24 lg:py-28"
      aria-labelledby="final-cta-heading"
    >
      <Container width="marketing">
        <div
          data-cta-inner
          className="mx-auto flex max-w-2xl flex-col items-center text-center"
        >
          <p className="text-xs font-medium tracking-[0.2em] text-ivory/70 uppercase">
            {finalCta.eyebrow}
          </p>
          <h2
            id="final-cta-heading"
            className="mt-4 font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-balance text-ivory sm:text-5xl"
          >
            {finalCta.heading}
          </h2>
          <p className="mt-5 text-base leading-[1.7] text-ivory/80 sm:text-lg">
            {finalCta.body}
          </p>
          <Button
            size="lg"
            className="mt-8 min-h-12 rounded-md bg-ivory px-8 text-base font-semibold text-emerald-deep hover:bg-sand"
            render={<Link href={finalCta.primaryHref} />}
          >
            {finalCta.primaryLabel}
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
      </Container>
    </section>
  )
}
