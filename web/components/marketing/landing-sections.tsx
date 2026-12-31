'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  LayersIcon,
  MoveHorizontalIcon,
  PlayIcon,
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

/** Trust strip — one concise line of facts. */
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

/**
 * 2. Problem -> Solution: interactive split-screen reveal.
 * Left: muted grey recorded-course side. Right: deep emerald live-class side.
 * Divider shifts smoothly on hover/drag/range so the solution side visibly grows.
 */
export function LandingContrast() {
  const { contrast } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)
  const [splitPct, setSplitPct] = useState(50) // % width of muted left side

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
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

    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const obj = { val: 54 }
      gsap.to(obj, {
        val: 34,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top 55%',
          end: 'bottom 55%',
          scrub: 0.5,
          onUpdate: () => setSplitPct(Math.round(obj.val)),
        },
      })
    })
    return () => mm.revert()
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

        {/* Desktop interactive split screen */}
        <div
          className="relative hidden min-h-[27rem] overflow-hidden rounded-2xl border border-sand lg:block"
          onMouseLeave={() => setSplitPct(38)}
        >
          {/* Base full emerald LIVE SOLUTION layer */}
          <div className="flex h-full min-h-[24rem] w-full flex-col justify-between bg-emerald-deep p-8 text-ivory lg:min-h-[27rem] lg:p-12">
            <div className="ml-auto w-full max-w-md text-right">
              <span className="inline-flex items-center gap-2 rounded-md border border-ivory/25 px-3 py-1 text-xs font-semibold tracking-wider text-ivory">
                <span className="size-2 rounded-full bg-ivory" />
                {contrast.solution.label}
              </span>
              <h3 className="mt-4 font-display text-3xl leading-[1.3] font-medium text-ivory lg:text-4xl">
                {contrast.solution.title}
              </h3>
            </div>

            <ul className="ml-auto grid w-full max-w-md gap-3">
              {contrast.solution.items.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-4 rounded-xl border border-ivory/20 bg-emerald-mid/35 px-4 py-3.5"
                >
                  <span className="flex items-center gap-2.5 text-base font-medium text-ivory">
                    <CheckIcon className="size-4 shrink-0 text-ivory" />
                    {item.label}
                  </span>
                  <span className="shrink-0 text-xs font-medium text-ivory/80">
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sliding left muted RECORDED PROBLEM layer using clip-path for crisp split */}
          <div
            className="absolute inset-0 flex flex-col justify-between bg-[#E9E6DE] p-8 text-ink transition-[clip-path] duration-300 ease-out lg:p-12"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <div className="max-w-md">
              <span className="inline-flex items-center gap-2 rounded-md border border-[#C9C3B6] bg-background/70 px-3 py-1 text-xs font-semibold tracking-wider text-muted-foreground">
                <PlayIcon className="size-3" />
                {contrast.problem.label}
              </span>
              <h3 className="mt-4 font-display text-3xl leading-[1.3] font-medium text-foreground/85 lg:text-4xl">
                {contrast.problem.title}
              </h3>
            </div>

            <ul className="grid max-w-md gap-3">
              {contrast.problem.items.map((item, idx) => (
                <li
                  key={item.label}
                  className="space-y-2 rounded-xl border border-[#D4CFC3] bg-background/60 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-base text-muted-foreground">
                      {item.label}
                    </span>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {item.status}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8D3C8]">
                    <div
                      className="h-full rounded-full bg-[#9CA39F]"
                      style={{ width: idx === 0 ? '28%' : idx === 1 ? '10%' : '18%' }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive divider handle */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-20 flex w-0 -translate-x-1/2 items-center justify-center border-l-2 border-ivory transition-[left] duration-300 ease-out"
            style={{ left: `${splitPct}%` }}
          >
            <span className="flex size-10 items-center justify-center rounded-full border border-sand bg-ivory text-emerald-deep shadow-sm">
              <MoveHorizontalIcon className="size-4" />
            </span>
          </div>

          {/* Accessible range overlay for dragging / keyboard shifting */}
          <input
            type="range"
            min={18}
            max={78}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            aria-label="রেকর্ডেড বনাম লাইভ ব্যাচ তুলনা স্লাইডার"
            className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        {/* Tablet 2-column side-by-side & Mobile clean stacked contrast */}
        <div className="grid gap-4 md:grid-cols-2 lg:hidden">
          <div className="rounded-xl border border-[#D4CFC3] bg-[#E9E6DE] p-5 text-ink">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <PlayIcon className="size-3" />
              {contrast.problem.label}
            </span>
            <h3 className="mt-2 font-display text-2xl leading-[1.3] font-medium">
              {contrast.problem.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {contrast.problem.items.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 border-b border-[#D4CFC3] pb-2 text-sm text-muted-foreground last:border-0 last:pb-0"
                >
                  <span>{item.label}</span>
                  <span className="text-xs">{item.status}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-deep bg-emerald-deep p-5 text-ivory">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory/80">
              <span className="size-2 rounded-full bg-ivory" />
              {contrast.solution.label}
            </span>
            <h3 className="mt-2 font-display text-2xl leading-[1.3] font-medium">
              {contrast.solution.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {contrast.solution.items.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 border-b border-ivory/15 pb-2 text-sm text-ivory/90 last:border-0 last:pb-0"
                >
                  <span className="flex items-center gap-2">
                    <CheckIcon className="size-4 shrink-0" />
                    {item.label}
                  </span>
                  <span className="text-xs text-ivory/75">{item.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}

/**
 * 3. Learning Path: journey map Basic -> Intermediate -> Advanced.
 * Path line fills with scroll and milestone level cards activate in sequence.
 */
export function LandingLearningPath() {
  const { learningPath } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return

    const rule = root.querySelector('[data-chapter-rule]')
    const hLine = root.querySelector('[data-path-progress-x]')
    const vLine = root.querySelector('[data-path-progress-y]')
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

    const updateProgress = (progress: number) => {
      if (progress > 0.66) setActiveIndex(2)
      else if (progress > 0.3) setActiveIndex(1)
      else setActiveIndex(0)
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
            start: 'top 68%',
            end: 'bottom 60%',
            scrub: 0.5,
            onUpdate: (self) => updateProgress(self.progress),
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
            start: 'top 68%',
            end: 'bottom 62%',
            scrub: 0.5,
            onUpdate: (self) => updateProgress(self.progress),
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
          {/* Horizontal track (desktop/tablet) */}
          <div
            aria-hidden
            className="absolute top-5 right-0 left-0 hidden h-0.5 bg-sand md:block"
          />
          <div
            data-path-progress-x
            aria-hidden
            className="absolute top-5 right-0 left-0 hidden h-0.5 origin-left bg-emerald-mid will-change-transform md:block"
          />

          {/* Vertical track (phone) */}
          <div
            aria-hidden
            className="absolute top-0 bottom-0 left-[19px] w-0.5 bg-sand md:hidden"
          />
          <div
            data-path-progress-y
            aria-hidden
            className="absolute top-0 bottom-0 left-[19px] w-0.5 origin-top bg-emerald-mid will-change-transform md:hidden"
          />

          <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
            {learningPath.levels.map((level, i) => {
              const reached = i <= activeIndex
              return (
                <li
                  key={level.level}
                  className="relative pl-14 md:pl-0"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={cn(
                      'absolute top-0 left-0 flex size-10 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold transition-colors duration-300 md:static',
                      reached
                        ? 'border-emerald-deep bg-emerald-deep text-ivory'
                        : 'border-sand bg-background text-muted-foreground',
                    )}
                  >
                    {level.index}
                  </button>

                  <div
                    className={cn(
                      'mt-0 rounded-xl border p-6 transition-[border-color,background-color,transform] duration-500 ease-out md:mt-6',
                      reached
                        ? 'border-emerald-mid bg-primary-wash'
                        : 'border-sand bg-background',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-[0.12em] text-emerald-mid">
                        {level.level}
                      </span>
                      <span
                        className={cn(
                          'rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors',
                          reached
                            ? 'bg-emerald-deep text-ivory'
                            : 'bg-secondary text-muted-foreground',
                        )}
                      >
                        {level.tag}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl leading-[1.35] font-medium text-foreground">
                      {level.title}
                    </h3>
                    <p className="mt-1.5 text-base leading-[1.65] text-muted-foreground">
                      {level.line}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </Container>
    </section>
  )
}

/**
 * 4. A Week: interactive 7-day calendar.
 * Selecting a day smoothly updates the featured routine card.
 */
export function LandingWeekRoutine() {
  const { weekRoutine } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)
  const [selectedIdx, setSelectedIdx] = useState(0)
  const selected = weekRoutine.days[selectedIdx]!

  const channelMeta = {
    Zoom: {
      Icon: VideoIcon,
      card: 'border-emerald-deep bg-emerald-deep text-ivory',
      pill: 'bg-ivory/15 text-ivory',
      muted: 'text-ivory/80',
      bar: 'bg-ivory',
      barTrack: 'bg-ivory/20',
    },
    Telegram: {
      Icon: SendIcon,
      card: 'border-emerald-mid bg-background text-ink',
      pill: 'bg-primary-wash text-emerald-mid',
      muted: 'text-muted-foreground',
      bar: 'bg-emerald-mid',
      barTrack: 'bg-sand',
    },
    Practice: {
      Icon: BookOpenIcon,
      card: 'border-sand bg-background text-ink',
      pill: 'bg-secondary text-ink',
      muted: 'text-muted-foreground',
      bar: 'bg-emerald-mid',
      barTrack: 'bg-sand',
    },
    Rest: {
      Icon: ClockIcon,
      card: 'border-sand bg-background/80 text-ink',
      pill: 'bg-secondary text-muted-foreground',
      muted: 'text-muted-foreground',
      bar: 'bg-muted-foreground',
      barTrack: 'bg-sand',
    },
  } as const

  const meta = channelMeta[selected.channel]
  const SelectedIcon = meta.Icon

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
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

        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-8">
            {/* Day selector strip */}
            <div
              role="tablist"
              aria-label="সপ্তাহের দিন"
              className="grid grid-cols-4 gap-2 sm:grid-cols-7"
            >
              {weekRoutine.days.map((d, i) => {
                const isSelected = i === selectedIdx
                const DayIcon = channelMeta[d.channel].Icon
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedIdx(i)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors duration-300',
                      isSelected
                        ? 'border-emerald-deep bg-emerald-deep text-ivory'
                        : 'border-sand bg-background text-ink hover:border-emerald-mid',
                    )}
                  >
                    <DayIcon
                      className={cn(
                        'size-4',
                        isSelected ? 'text-ivory' : 'text-emerald-mid',
                      )}
                    />
                    <span className="text-sm font-semibold">{d.day}</span>
                  </button>
                )
              })}
            </div>

            {/* Active day routine panel */}
            <div
              key={selected.day}
              role="tabpanel"
              className={cn(
                'modal-panel-enter rounded-2xl border p-6 sm:p-8',
                meta.card,
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex size-11 items-center justify-center rounded-xl',
                      meta.pill,
                    )}
                  >
                    <SelectedIcon className="size-5" />
                  </span>
                  <div>
                    <p className={cn('text-xs font-medium', meta.muted)}>
                      {selected.fullDay} · {selected.channel}
                    </p>
                    <h3 className="font-display text-2xl leading-[1.3] font-medium sm:text-3xl">
                      {selected.title}
                    </h3>
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-md px-3 py-1 font-sans text-xs font-medium',
                    meta.pill,
                  )}
                >
                  {selected.time}
                </span>
              </div>

              <p className={cn('mt-5 text-base leading-[1.7] sm:text-lg', meta.muted)}>
                {selected.detail}
              </p>

              <div className="mt-6 flex items-center gap-2">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    aria-hidden
                    className={cn(
                      'h-1.5 flex-1 rounded-full transition-colors duration-300',
                      bar <= selected.intensity ? meta.bar : meta.barTrack,
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Arch green dome visual */}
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

/**
 * 5. Teacher: magazine profile layout — large arch portrait, big quote, credential chips.
 */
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
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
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
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          chapter={teacher.chapter}
          eyebrow={teacher.eyebrow}
          heading={teacher.heading}
          line={teacher.line}
          headingId="teacher-heading"
        />

        <div className="grid items-center gap-10 md:grid-cols-12 lg:gap-16">
          <div data-teacher-item className="md:col-span-5">
            <div className="relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-t-full border border-sand bg-primary-wash md:mx-0 lg:max-w-[23rem]">
              {teacher.photoSrc ? (
                <Image
                  src={teacher.photoSrc}
                  alt={teacher.photoAlt}
                  fill
                  sizes="(min-width: 1024px) 368px, 80vw"
                  className="object-cover"
                />
              ) : (
                <>
                  <GeometricPattern
                    opacity={0.11}
                    className="absolute inset-0 text-emerald-mid"
                  />
                  <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
                    <span className="flex size-16 items-center justify-center rounded-full border border-sand bg-background text-emerald-mid">
                      <UserIcon className="size-7" />
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {teacher.photoPlaceholder}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div data-teacher-item className="space-y-6 md:col-span-7">
            <blockquote className="font-display text-2xl leading-[1.45] font-medium text-emerald-deep sm:text-3xl lg:text-[2.25rem]">
              {teacher.quote}
            </blockquote>

            <div className="border-t border-sand pt-5">
              <h3 className="font-display text-2xl leading-[1.3] font-medium text-foreground sm:text-3xl">
                {teacher.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-emerald-mid">
                {teacher.role}
              </p>
              <p className="mt-3 max-w-lg text-base leading-[1.7] text-muted-foreground">
                {teacher.bio}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {teacher.credentials.map((cred) => (
                <span
                  key={cred}
                  className="rounded-full border border-sand bg-primary-wash px-4 py-1.5 text-sm font-medium text-ink"
                >
                  {cred}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/**
 * 7. Join: animated stepper where connecting line draws 1 -> 2 -> 3 on scroll.
 */
export function LandingJoinSteps() {
  const { joinSteps } = LANDING_CONTENT
  const icons = [LayersIcon, CreditCardIcon, VideoIcon]
  const rootRef = useRef<HTMLElement>(null)
  const [stepActive, setStepActive] = useState(0)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const hLine = root.querySelector('[data-step-line-x]')
    const vLine = root.querySelector('[data-step-line-y]')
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

    const onProg = (p: number) => {
      if (p > 0.65) setStepActive(2)
      else if (p > 0.3) setStepActive(1)
      else setStepActive(0)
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
            start: 'top 72%',
            end: 'bottom 65%',
            scrub: 0.5,
            onUpdate: (self) => onProg(self.progress),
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
            start: 'top 72%',
            end: 'bottom 65%',
            scrub: 0.5,
            onUpdate: (self) => onProg(self.progress),
          },
        },
      )
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      id="enrollment"
      className="scroll-mt-20 border-b border-sand bg-primary-wash py-16 sm:py-20 lg:py-24"
      aria-labelledby="join-heading"
    >
      <Container width="marketing" className="space-y-12">
        <ChapterHeader
          eyebrow={joinSteps.eyebrow}
          heading={joinSteps.heading}
          line={joinSteps.line}
          headingId="join-heading"
        />

        <div className="relative">
          {/* Desktop horizontal connecting line */}
          <div
            aria-hidden
            className="absolute top-6 right-[16%] left-[16%] hidden h-0.5 bg-sand md:block"
          />
          <div
            data-step-line-x
            aria-hidden
            className="absolute top-6 right-[16%] left-[16%] hidden h-0.5 origin-left bg-emerald-deep will-change-transform md:block"
          />

          {/* Mobile vertical connecting line */}
          <div
            aria-hidden
            className="absolute top-4 bottom-4 left-[23px] w-0.5 bg-sand md:hidden"
          />
          <div
            data-step-line-y
            aria-hidden
            className="absolute top-4 bottom-4 left-[23px] w-0.5 origin-top bg-emerald-deep will-change-transform md:hidden"
          />

          <ol className="relative grid gap-8 md:grid-cols-3 md:gap-8">
            {joinSteps.steps.map((step, i) => {
              const Icon = icons[i % icons.length]!
              const active = i <= stepActive
              return (
                <li
                  key={step.index}
                  className="flex items-start gap-4 md:flex-col md:items-center md:text-center"
                >
                  <span
                    className={cn(
                      'relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300',
                      active
                        ? 'border-emerald-deep bg-emerald-deep text-ivory'
                        : 'border-sand bg-background text-emerald-mid',
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="space-y-1 md:mt-2">
                    <p className="font-mono text-xs text-emerald-mid">
                      {step.index}
                    </p>
                    <h3 className="font-display text-xl leading-[1.35] font-medium text-foreground sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.line}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </Container>
    </section>
  )
}

/**
 * 9. Final CTA: large architectural arch doorway shape containing CTA.
 */
export function LandingFinalCta() {
  const { finalCta } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const door = root.querySelector('[data-cta-door]')
    if (door) {
      gsap.fromTo(
        door,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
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
      className="bg-emerald-deep pt-16 pb-0 text-ivory sm:pt-24"
      aria-labelledby="final-cta-heading"
    >
      <Container width="marketing">
        <div
          data-cta-door
          className="relative mx-auto max-w-2xl overflow-hidden rounded-t-full border border-b-0 border-ivory/25 bg-ivory px-6 pt-20 pb-14 text-center text-ink sm:px-14 sm:pt-28 sm:pb-16"
        >
          <GeometricPattern
            opacity={0.07}
            className="absolute inset-0 text-emerald-mid"
          />
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-emerald-mid">
              {finalCta.eyebrow}
            </p>
            <h2
              id="final-cta-heading"
              className="mt-4 font-display text-3xl leading-[1.3] font-medium text-emerald-deep sm:text-5xl"
            >
              {finalCta.heading}
            </h2>
            <p className="mt-3 max-w-sm text-base leading-[1.7] text-muted-foreground sm:text-lg">
              {finalCta.line}
            </p>
            <Button
              size="lg"
              className="mt-8 min-h-12 rounded-md bg-emerald-deep px-8 text-base font-semibold text-ivory hover:bg-emerald-mid"
              render={<Link href={finalCta.primaryHref} />}
            >
              {finalCta.primaryLabel}
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  )
}
