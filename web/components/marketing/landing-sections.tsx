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
  HandIcon,
  LayersIcon,
  MessageSquareIcon,
  MicIcon,
  MicOffIcon,
  PauseIcon,
  PlayIcon,
  SendIcon,
  UserIcon,
  UserRoundIcon,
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

const ARABIC_FONT =
  'var(--font-ar-display), "Noto Naskh Arabic", "Amiri", "Traditional Arabic", "Geeza Pro", serif'

const MINI_WAVE_BARS = ['h-2', 'h-3.5', 'h-4', 'h-2.5', 'h-4', 'h-3', 'h-2']

/**
 * 2. Problem -> Solution: clean two-panel side-by-side comparison.
 * Left: muted grey/sand recorded-course panel with video player + empty comment box.
 * Right: emerald/ivory mini live-class panel consistent with the hero tab window (voice-only ustaz).
 * Light scroll-triggered entrance only — zero pinning, zero scrub, fast on phone.
 */
export function LandingContrast() {
  const { contrast } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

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
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 84%', once: true },
        },
      )
    }

    const panels = root.querySelectorAll('[data-contrast-panel]')
    if (panels.length) {
      gsap.fromTo(
        panels,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: panels[0], start: 'top 84%', once: true },
        },
      )
    }

    const leftSteps = root.querySelectorAll('[data-step-left]')
    if (leftSteps.length) {
      gsap.fromTo(
        leftSteps,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: panels[0], start: 'top 82%', once: true },
        },
      )
    }

    const rightSteps = root.querySelectorAll('[data-step-right]')
    if (rightSteps.length) {
      gsap.fromTo(
        rightSteps,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.18,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: panels[0], start: 'top 82%', once: true },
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
      <Container width="marketing" className="space-y-8 sm:space-y-10">
        <ChapterHeader
          chapter={contrast.chapter}
          eyebrow={contrast.eyebrow}
          heading={contrast.heading}
          line={contrast.line}
          headingId="contrast-heading"
        />

        {/* Two panels: side-by-side on tablet/desktop, stacked on phone */}
        <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {/* LEFT PANEL — Recorded course (muted grey/sand) */}
          <article
            data-contrast-panel
            className="flex flex-col justify-between gap-5 rounded-2xl border border-[#CFC8B8] bg-[#ECE8DF] p-5 text-ink sm:p-6"
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CFC8B8] bg-[#F6F3EC] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground">
                  <PlayIcon className="size-3" />
                  {contrast.problem.label}
                </span>
                <h3 className="font-display text-2xl leading-[1.3] font-medium text-foreground/85 sm:text-[1.75rem]">
                  {contrast.problem.title}
                </h3>
              </div>

              {/* Small video-player visual */}
              <div className="overflow-hidden rounded-xl border border-[#C7C0B0] bg-[#454A46] text-[#ECEAE3]">
                <div className="relative flex aspect-[16/7.6] flex-col items-center justify-center px-4 py-3 md:aspect-[16/8.6] lg:aspect-[16/7.1]">
                  {/* Arabic lesson thumbnail text */}
                  <span
                    dir="rtl"
                    lang="ar"
                    className="select-none text-3xl leading-[1.2] text-[#ECEAE3]/80 sm:text-[2.15rem]"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    {contrast.problem.videoArabic}
                  </span>
                  <span className="mt-1 text-[11px] text-[#ECEAE3]/65">
                    {contrast.problem.videoArabicSub}
                  </span>

                  {/* Muted pause/play control button overlay */}
                  <span
                    aria-hidden
                    className="mt-3 flex size-9 items-center justify-center rounded-full border border-[#ECEAE3]/35 bg-[#2F3330]/80 text-[#ECEAE3]"
                  >
                    <PauseIcon className="size-4" strokeWidth={2} />
                  </span>
                </div>

                {/* Progress bar footer */}
                <div className="space-y-1.5 border-t border-[#ECEAE3]/12 bg-[#383C39] px-3 py-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE3]/20">
                    <div className="h-full w-[34%] rounded-full bg-[#A5AAA6]" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#ECEAE3]/70">
                    <span className="inline-flex items-center gap-1.5">
                      <PlayIcon className="size-2.5" />
                      {contrast.problem.label}
                    </span>
                    <span className="tabular-nums">
                      {contrast.problem.videoProgressTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 step chips */}
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 sm:gap-x-2">
                {contrast.problem.steps.map((step, i) => (
                  <div
                    key={step}
                    data-step-left
                    className="inline-flex items-center gap-1.5 sm:gap-2"
                  >
                    {i > 0 ? (
                      <ArrowRightIcon
                        aria-hidden
                        className="size-3.5 shrink-0 text-[#8F897C]"
                      />
                    ) : null}
                    <span className="inline-flex items-center rounded-full border border-[#C7C0B0] bg-[#F6F3EC] px-2.5 py-1 text-[11.5px] font-medium text-foreground/80 sm:text-xs">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Empty comment box visual */}
            <div className="space-y-1.5 rounded-xl border border-dashed border-[#BFB8A7] bg-[#F6F3EC] px-3.5 py-3">
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquareIcon className="size-3.5 text-[#8F897C]" />
                  {contrast.problem.commentPlaceholder}
                </span>
              </div>
              <p className="pl-5 text-[10px] text-[#857F73]">
                {contrast.problem.commentStatus}
              </p>
            </div>
          </article>

          {/* RIGHT PANEL — Live small batch (emerald/ivory, consistent with hero window) */}
          <article
            data-contrast-panel
            className="flex flex-col justify-between gap-5 rounded-2xl border border-emerald-deep bg-emerald-deep p-5 text-ivory sm:p-6"
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 bg-emerald-mid/40 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-ivory">
                  <span className="size-1.5 rounded-full bg-ivory" />
                  {contrast.solution.label}
                </span>
                <h3 className="font-display text-2xl leading-[1.3] font-medium text-ivory sm:text-[1.75rem]">
                  {contrast.solution.title}
                </h3>
              </div>

              {/* Mini live-class window visual (consistent with hero tab, voice-only ustaz) */}
              <div className="overflow-hidden rounded-xl border border-sand/90 bg-ivory text-ink">
                {/* Mini top tab bar */}
                <div className="flex items-center justify-between gap-2 border-b border-sand bg-[#F2ECE0] px-3 py-1.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span aria-hidden className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-emerald-deep/30" />
                      <span className="size-1.5 rounded-full bg-emerald-mid/40" />
                      <span className="size-1.5 rounded-full bg-[#C8B99F]" />
                    </span>
                    <span className="truncate font-sans text-[10.5px] font-medium text-ink">
                      {contrast.solution.tabTitle}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sand bg-ivory px-2 py-0.5 font-sans text-[9px] font-semibold tracking-[0.1em] text-ink uppercase">
                    <span className="size-1.5 rounded-full bg-destructive" />
                    LIVE
                  </span>
                </div>

                {/* Mini interior */}
                <div className="space-y-2.5 bg-[#F5F0E6] p-3">
                  {/* Mini Arabic whiteboard + Ustaz voice row */}
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-6 flex flex-col items-center justify-center rounded-lg border border-sand bg-[#FFFDF8] px-2 py-3 sm:py-3.5 lg:py-4">
                      <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                        <span
                          dir="rtl"
                          lang="ar"
                          className="select-none text-[2.25rem] leading-[1.05] text-emerald-deep lg:text-[2.6rem]"
                          style={{ fontFamily: ARABIC_FONT }}
                        >
                          {contrast.solution.boardArabicLetter}
                        </span>
                        <span aria-hidden className="h-8 w-px bg-sand" />
                        <span
                          dir="rtl"
                          lang="ar"
                          className="select-none text-[1.45rem] leading-[1.2] text-emerald-deep lg:text-[1.7rem]"
                          style={{ fontFamily: ARABIC_FONT }}
                        >
                          {contrast.solution.boardArabicWord}
                        </span>
                      </div>
                      <span className="mt-1 text-[9.5px] leading-tight text-muted-foreground sm:text-[10px]">
                        {contrast.solution.boardCaption}
                      </span>
                    </div>

                    {/* Ustaz voice-only waveform tile */}
                    <div className="col-span-6 flex flex-col justify-between rounded-lg bg-emerald-deep px-2.5 py-2.5 text-ivory sm:px-3 sm:py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-emerald-mid text-ivory">
                          <MicIcon className="size-3" strokeWidth={2.3} />
                        </span>
                        <span className="truncate font-display text-xs font-semibold sm:text-[13px]">
                          {contrast.solution.ustazLabel}
                        </span>
                        <span className="ml-auto hidden rounded-full bg-ivory/15 px-1.5 py-0.5 text-[8.5px] leading-none text-ivory/90 lg:inline-block">
                          {contrast.solution.ustazNote}
                        </span>
                      </div>

                      <div
                        aria-hidden
                        className="mt-2 flex h-6 items-center justify-center gap-[3.5px]"
                      >
                        {MINI_WAVE_BARS.map((h, i) => (
                          <span
                            key={i}
                            className={cn('w-[3px] rounded-full bg-sand', h)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mini student name tiles (2x2: names + neutral icons only, strict parda) */}
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {contrast.solution.students.map((s) => (
                      <div
                        key={s.name}
                        className={cn(
                          'flex items-center justify-between gap-1.5 rounded-md border px-2 py-1.5 sm:px-2.5',
                          s.status === 'mic'
                            ? 'border-emerald-mid/60 bg-ivory'
                            : 'border-sand bg-ivory/95',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full border border-sand bg-[#EFE9DD] text-ink-muted">
                            <UserRoundIcon className="size-3.5" strokeWidth={2} />
                            {s.status === 'hand' ? (
                              <span className="absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full border border-ivory bg-emerald-deep text-ivory">
                                <HandIcon className="size-2" strokeWidth={2.2} />
                              </span>
                            ) : null}
                          </span>
                          <span className="truncate text-[11px] font-medium text-ink">
                            {s.name}
                          </span>
                        </div>
                        {s.status === 'mic' ? (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-mid text-ivory">
                            <MicIcon className="size-2.5" strokeWidth={2.2} />
                          </span>
                        ) : (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EFE9DD] text-muted-foreground">
                            <MicOffIcon className="size-2.5" strokeWidth={2} />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3 step chips */}
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 sm:gap-x-2">
                {contrast.solution.steps.map((step, i) => (
                  <div
                    key={step}
                    data-step-right
                    className="inline-flex items-center gap-1.5 sm:gap-2"
                  >
                    {i > 0 ? (
                      <ArrowRightIcon
                        aria-hidden
                        className="size-3.5 shrink-0 text-ivory/65"
                      />
                    ) : null}
                    <span className="inline-flex items-center rounded-full border border-ivory/25 bg-emerald-mid/45 px-2.5 py-1 text-[11.5px] font-medium text-ivory sm:text-xs">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Matching live answer bar */}
            <div className="flex items-center gap-2 rounded-xl border border-ivory/20 bg-emerald-mid/35 px-3.5 py-3 text-xs font-medium text-ivory">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-ivory text-emerald-deep">
                <CheckIcon className="size-3" strokeWidth={2.6} />
              </span>
              <span>{contrast.solution.responseText}</span>
            </div>
          </article>
        </div>

        {/* One crisp concluding line below panels */}
        <p className="text-center font-display text-lg leading-[1.5] font-medium text-ink sm:text-xl">
          {contrast.closingLine}
        </p>
      </Container>
    </section>
  )
}

/**
 * 3. Learning Path: clean full-width editorial information rows.
 * No cards, no metaphor — separated by thin sand hairlines with generous whitespace.
 * Deep emerald accent on the final row. Light one-shot stagger reveal on scroll.
 */
export function LandingLearningPath() {
  const { learningPath } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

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
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 84%', once: true },
        },
      )
    }

    const rows = root.querySelectorAll('[data-path-row]')
    if (rows.length) {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: rows[0], start: 'top 86%', once: true },
        },
      )
    }
  }, [])

  const { columnLabels } = learningPath

  return (
    <section
      ref={rootRef}
      id="path"
      className="relative scroll-mt-20 border-b border-sand bg-ivory py-16 sm:py-20 lg:py-24"
      aria-labelledby="path-heading"
    >
      <Container width="marketing" className="space-y-8 sm:space-y-10">
        <ChapterHeader
          chapter={learningPath.chapter}
          eyebrow={learningPath.eyebrow}
          heading={learningPath.heading}
          line={learningPath.line}
          headingId="path-heading"
        />

        <div>
          {/* Desktop column headings strip */}
          <div
            aria-hidden
            className="hidden grid-cols-12 gap-6 border-b border-sand pb-3 lg:grid"
          >
            <span className="col-span-4 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              ধাপ ও পর্যায়
            </span>
            <span className="col-span-3 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {columnLabels.whatYouLearn}
            </span>
            <span className="col-span-3 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {columnLabels.outcome}
            </span>
            <span className="col-span-2 text-right text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {columnLabels.duration}
            </span>
          </div>

          <ol className="divide-y divide-sand border-b border-sand">
            {learningPath.levels.map((step) => {
              const isFinal = Boolean(step.highlight)
              return (
                <li
                  key={step.index}
                  data-path-row
                  className={cn(
                    'grid grid-cols-1 gap-y-5 py-8 transition-colors sm:py-9 md:grid-cols-2 md:gap-x-8 md:gap-y-6 lg:grid-cols-12 lg:items-baseline lg:gap-x-6 lg:py-10',
                    isFinal &&
                      '-mx-4 border-l-4 border-l-emerald-deep bg-[#EEF3F0] pl-3 pr-4 sm:-mx-6 sm:pl-5 sm:pr-6 lg:-mx-5 lg:pl-4 lg:pr-5',
                  )}
                >
                  {/* Number + Headline + small Arabic specimen */}
                  <div className="flex items-start gap-4 sm:gap-5 md:col-span-2 lg:col-span-4 lg:items-baseline">
                    <span
                      className={cn(
                        'shrink-0 font-display text-[2.4rem] leading-none font-normal tabular-nums sm:text-[2.75rem] lg:text-[3.1rem]',
                        isFinal ? 'text-emerald-deep' : 'text-emerald-mid',
                      )}
                    >
                      {step.index}
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="font-display text-2xl leading-[1.3] font-medium text-ink sm:text-[1.65rem]">
                        {step.title}
                      </h3>
                      <span
                        dir="rtl"
                        lang="ar"
                        className={cn(
                          'inline-block rounded border px-2 py-0.5 text-lg leading-[1.35] font-normal',
                          isFinal
                            ? 'border-emerald-deep/25 bg-ivory text-emerald-deep'
                            : 'border-sand bg-primary-wash/70 text-emerald-deep',
                        )}
                        style={{ fontFamily: ARABIC_FONT }}
                      >
                        {step.arabicExample}
                      </span>
                    </div>
                  </div>

                  {/* Column 1: What you learn */}
                  <div className="space-y-1 lg:col-span-3">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-emerald-mid uppercase lg:hidden">
                      {columnLabels.whatYouLearn}
                    </span>
                    <p className="font-sans text-[15px] leading-[1.68] text-ink/85">
                      {step.whatYouLearn}
                    </p>
                  </div>

                  {/* Column 2: Outcome */}
                  <div className="space-y-1 lg:col-span-3">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-emerald-mid uppercase lg:hidden">
                      {columnLabels.outcome}
                    </span>
                    <p className="font-sans text-[15px] leading-[1.68] text-ink/85">
                      {step.outcome}
                    </p>
                  </div>

                  {/* Column 3: Duration placeholder */}
                  <div className="space-y-1 md:col-span-2 lg:col-span-2 lg:text-right">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-emerald-mid uppercase lg:hidden">
                      {columnLabels.duration}
                    </span>
                    <span
                      className={cn(
                        'inline-flex font-sans text-sm font-medium',
                        isFinal ? 'text-emerald-deep' : 'text-muted-foreground',
                      )}
                    >
                      {step.duration}
                    </span>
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
