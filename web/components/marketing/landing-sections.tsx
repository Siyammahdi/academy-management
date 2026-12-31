'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  LayersIcon,
  MinusIcon,
  SendIcon,
  UserIcon,
  VideoIcon,
} from 'lucide-react'

import { GeometricPattern } from '@/components/marketing/geometric-pattern'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { cn } from '@/lib/utils'

function ChapterHeader({
  chapter,
  eyebrow,
  heading,
  line,
  headingId,
}: {
  chapter?: string
  eyebrow: string
  heading: string
  line?: string
  headingId: string
}) {
  return (
    <div className="space-y-3">
      <span className="block text-xs font-semibold tracking-[0.14em] text-emerald-mid">
        {eyebrow}
      </span>
      <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
        {chapter ? (
          <span
            aria-hidden
            className="font-mono text-sm font-medium tracking-wider text-emerald-mid"
          >
            {chapter}
          </span>
        ) : null}
        <h2
          id={headingId}
          className="font-display text-3xl leading-[1.3] font-medium text-foreground sm:text-4xl lg:text-[2.75rem]"
        >
          {heading}
        </h2>
      </div>
      {line ? (
        <p className="max-w-xl text-base leading-[1.7] text-muted-foreground sm:text-lg">
          {line}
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

/** 3. Trust strip — one concise visual line of facts with subtle icons. */
export function LandingTrustStrip() {
  const icons = [VideoIcon, SendIcon, LayersIcon, ClockIcon]

  return (
    <section
      aria-label="মূল বৈশিষ্ট্য"
      className="border-b border-sand bg-primary-wash"
    >
      <Container width="marketing">
        <ul className="grid grid-cols-2 divide-sand sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:divide-x">
          {LANDING_CONTENT.trustStrip.map((item, i) => {
            const Icon = icons[i % icons.length]!
            return (
              <li
                key={item}
                className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-ink sm:flex-1 sm:px-4 sm:py-5"
              >
                <Icon className="size-4 shrink-0 text-emerald-mid" />
                <span>{item}</span>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

/** 4. Chapter 01 — Problem -> solution with arch relief calligraphy visual. */
export function LandingContrast() {
  const { contrast } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const blocks = root.querySelectorAll('[data-contrast-block]')

    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }
    if (blocks.length) {
      gsap.fromTo(
        blocks,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 76%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="method"
      className="scroll-mt-20 border-b border-sand bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="contrast-heading"
    >
      <Container width="marketing" className="space-y-10">
        <ChapterHeader
          chapter={contrast.chapter}
          eyebrow={contrast.eyebrow}
          heading={contrast.heading}
          line={contrast.line}
          headingId="contrast-heading"
        />

        <div className="grid items-center gap-6 md:grid-cols-12 lg:gap-8">
          <div
            data-contrast-block
            className="rounded-xl border border-sand bg-primary-wash p-6 md:col-span-4"
          >
            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground">
              {contrast.problem.label}
            </p>
            <h3 className="mt-2 font-display text-2xl leading-[1.35] font-medium text-foreground">
              {contrast.problem.title}
            </h3>
            <ul className="mt-5 space-y-3">
              {contrast.problem.points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-base text-muted-foreground"
                >
                  <MinusIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            data-contrast-block
            className="mx-auto w-full max-w-[16rem] md:col-span-4 md:max-w-[15rem] lg:max-w-[18rem]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full border border-sand bg-primary-wash">
              <Image
                src={contrast.image.src}
                alt={contrast.image.alt}
                fill
                sizes="(min-width: 1024px) 288px, (min-width: 768px) 240px, 70vw"
                className="object-cover"
              />
            </div>
          </div>

          <div
            data-contrast-block
            className="rounded-xl border border-emerald-deep bg-emerald-deep p-6 text-ivory md:col-span-4"
          >
            <p className="text-xs font-semibold tracking-[0.12em] text-ivory/70">
              {contrast.solution.label}
            </p>
            <h3 className="mt-2 font-display text-2xl leading-[1.35] font-medium text-ivory">
              {contrast.solution.title}
            </h3>
            <ul className="mt-5 space-y-3">
              {contrast.solution.points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-base text-ivory/90"
                >
                  <CheckIcon className="size-4 shrink-0 text-ivory" />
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

/** 5. Chapter 02 — Learning path visual timeline with scroll-scrubbed line. */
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
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }

    if (items.length) {
      gsap.fromTo(
        items,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 76%', once: true },
        },
      )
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
      className="relative scroll-mt-20 overflow-hidden border-b border-sand bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="path-heading"
    >
      <GeometricPattern
        opacity={0.045}
        className="absolute inset-y-0 right-0 w-1/2 text-emerald-mid"
      />

      <Container width="marketing" className="relative z-10 space-y-12">
        <ChapterHeader
          chapter={learningPath.chapter}
          eyebrow={learningPath.eyebrow}
          heading={learningPath.heading}
          line={learningPath.line}
          headingId="path-heading"
        />

        <div className="relative">
          <div
            aria-hidden
            className="absolute top-3.5 right-0 left-0 hidden h-px bg-sand md:block"
          />
          <div
            data-path-progress-x
            aria-hidden
            className="absolute top-3.5 right-0 left-0 hidden h-0.5 origin-left bg-emerald-mid will-change-transform md:block"
          />

          <div
            aria-hidden
            className="absolute top-0 bottom-0 left-[13px] w-px bg-sand md:hidden"
          />
          <div
            data-path-progress-y
            aria-hidden
            className="absolute top-0 bottom-0 left-[12.5px] w-0.5 origin-top bg-emerald-mid will-change-transform md:hidden"
          />

          <ol className="grid gap-9 md:grid-cols-3 md:gap-8 lg:gap-12">
            {learningPath.levels.map((level) => (
              <li
                key={level.level}
                data-path-item
                className="relative pl-12 md:pl-0"
              >
                <div className="flex items-center gap-3 md:block">
                  <span
                    aria-hidden
                    className="absolute top-0.5 left-0 flex size-7 items-center justify-center rounded-full border-2 border-emerald-mid bg-background font-mono text-xs font-semibold text-emerald-deep md:static"
                  >
                    {level.index}
                  </span>
                  <p className="text-xs font-semibold tracking-[0.12em] text-emerald-mid md:mt-5">
                    {level.level}
                  </p>
                </div>
                <h3 className="mt-2 font-display text-2xl leading-[1.35] font-medium text-foreground">
                  {level.title}
                </h3>
                <p className="mt-1.5 text-base leading-[1.65] text-muted-foreground">
                  {level.line}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}

/** 6. Chapter 03 — Weekly visual routine paired with arch green-dome image. */
export function LandingWeekRoutine() {
  const { weekRoutine } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  const channelMeta = {
    Zoom: {
      Icon: VideoIcon,
      box: 'border-emerald-deep bg-emerald-deep text-ivory',
      muted: 'text-ivory/75',
    },
    Telegram: {
      Icon: SendIcon,
      box: 'border-emerald-mid/40 bg-background text-foreground',
      muted: 'text-emerald-mid',
    },
    Practice: {
      Icon: BookOpenIcon,
      box: 'border-sand bg-background text-foreground',
      muted: 'text-muted-foreground',
    },
    Rest: {
      Icon: ClockIcon,
      box: 'border-sand bg-background/60 text-muted-foreground',
      muted: 'text-muted-foreground',
    },
  } as const

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const cards = root.querySelectorAll('[data-day-card]')

    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }
    if (cards.length) {
      gsap.fromTo(
        cards,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 76%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="week"
      className="scroll-mt-20 border-b border-sand bg-primary-wash py-16 sm:py-20 lg:py-24"
      aria-labelledby="week-heading"
    >
      <Container width="marketing" className="space-y-10">
        <ChapterHeader
          chapter={weekRoutine.chapter}
          eyebrow={weekRoutine.eyebrow}
          heading={weekRoutine.heading}
          line={weekRoutine.line}
          headingId="week-heading"
        />

        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7 lg:col-span-8 lg:grid-cols-4">
            {weekRoutine.days.map((item) => {
              const meta = channelMeta[item.channel]
              const Icon = meta.Icon
              return (
                <div
                  key={item.day}
                  data-day-card
                  className={cn(
                    'flex flex-col justify-between rounded-xl border p-4',
                    meta.box,
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{item.day}</span>
                    <Icon className={cn('size-4 shrink-0', meta.muted)} />
                  </div>
                  <div className="mt-4">
                    <p className="text-[15px] font-medium leading-snug">
                      {item.label}
                    </p>
                    <p className={cn('mt-0.5 font-sans text-[11px]', meta.muted)}>
                      {item.channel}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mx-auto w-full max-w-xs lg:col-span-4 lg:mr-0 lg:ml-auto">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full border border-sand bg-background">
              <Image
                src={weekRoutine.image.src}
                alt={weekRoutine.image.alt}
                fill
                sizes="(min-width: 1024px) 320px, 75vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** 7. Chapter 04 — Teacher profile with arch photo slot & subtle lattice. */
export function LandingTeacher() {
  const { teacher } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const items = root.querySelectorAll('[data-teacher-item]')

    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }
    if (items.length) {
      gsap.fromTo(
        items,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 76%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="teacher"
      className="scroll-mt-20 border-b border-sand bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="teacher-heading"
    >
      <Container width="marketing" className="space-y-10">
        <ChapterHeader
          chapter={teacher.chapter}
          eyebrow={teacher.eyebrow}
          heading={teacher.heading}
          line={teacher.line}
          headingId="teacher-heading"
        />

        <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-14">
          <div data-teacher-item className="md:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[17rem] overflow-hidden rounded-t-full border border-sand bg-primary-wash md:mx-0 lg:max-w-[20rem]">
              {teacher.photoSrc ? (
                <Image
                  src={teacher.photoSrc}
                  alt={teacher.photoAlt}
                  fill
                  sizes="(min-width: 1024px) 320px, 75vw"
                  className="object-cover"
                />
              ) : (
                <>
                  <GeometricPattern
                    opacity={0.1}
                    className="absolute inset-0 text-emerald-mid"
                  />
                  <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
                    <span className="flex size-14 items-center justify-center rounded-full border border-sand bg-background text-emerald-mid">
                      <UserIcon className="size-6" />
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {teacher.photoPlaceholder}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div data-teacher-item className="space-y-3 md:col-span-7">
            <p className="text-xs font-semibold tracking-[0.12em] text-emerald-mid">
              {teacher.role}
            </p>
            <h3 className="font-display text-3xl leading-[1.3] font-medium text-foreground sm:text-4xl">
              {teacher.name}
            </h3>
            <p className="max-w-lg text-base leading-[1.75] text-muted-foreground sm:text-lg">
              {teacher.bio}
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** 9. Join steps — compact visual icon tiles. */
export function LandingJoinSteps() {
  const { joinSteps } = LANDING_CONTENT
  const icons = [LayersIcon, CreditCardIcon, CheckCircle2Icon]
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const items = root.querySelectorAll('[data-join-step]')

    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }
    if (items.length) {
      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 76%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="enrollment"
      className="scroll-mt-20 border-b border-sand bg-primary-wash py-16 sm:py-20 lg:py-24"
      aria-labelledby="join-heading"
    >
      <Container width="marketing" className="space-y-10">
        <ChapterHeader
          eyebrow={joinSteps.eyebrow}
          heading={joinSteps.heading}
          line={joinSteps.line}
          headingId="join-heading"
        />

        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {joinSteps.steps.map((step, i) => {
            const Icon = icons[i % icons.length]!
            return (
              <li
                key={step.index}
                data-join-step
                className="flex items-center gap-4 rounded-xl border border-sand bg-background p-5 sm:p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-wash text-emerald-mid">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-xs text-emerald-mid">
                    {step.index}
                  </p>
                  <p className="mt-0.5 font-display text-xl leading-[1.35] font-medium text-foreground">
                    {step.title}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}

/** 11. Final CTA with subtle geometric pattern accent. */
export function LandingFinalCta() {
  const { finalCta } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const inner = root.querySelector('[data-cta-inner]')
    if (inner) {
      gsap.fromTo(
        inner,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-emerald-deep py-16 text-ivory sm:py-20 lg:py-24"
      aria-labelledby="final-cta-heading"
    >
      <GeometricPattern
        opacity={0.07}
        className="absolute inset-0 text-sand"
      />
      <Container width="marketing" className="relative z-10">
        <div
          data-cta-inner
          className="mx-auto flex max-w-xl flex-col items-center text-center"
        >
          <p className="text-xs font-semibold tracking-[0.16em] text-ivory/70">
            {finalCta.eyebrow}
          </p>
          <h2
            id="final-cta-heading"
            className="mt-3 font-display text-3xl leading-[1.3] font-medium text-ivory sm:text-5xl"
          >
            {finalCta.heading}
          </h2>
          <p className="mt-3 text-base leading-[1.7] text-ivory/80 sm:text-lg">
            {finalCta.line}
          </p>
          <Button
            size="lg"
            className="mt-7 min-h-12 rounded-md bg-ivory px-8 text-base font-semibold text-emerald-deep hover:bg-sand"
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
