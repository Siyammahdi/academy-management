'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowRightIcon, ClockIcon } from 'lucide-react'

import { useAcademyData } from '@/components/marketing/academy-data'
import { Container } from '@/components/layout/container'
import { CourseCover } from '@/components/student/course-cover'
import { Button } from '@/components/ui/button'
import { batchEntryFee } from '@/lib/batch-status'
import { formatDate, formatMoney } from '@/lib/format'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { cn } from '@/lib/utils'

function startCountdownLabel(startIso: string): string {
  const start = new Date(startIso)
  const diffDays = Math.ceil((start.getTime() - Date.now()) / 86_400_000)
  if (Number.isNaN(diffDays)) return ''
  if (diffDays <= 0) return 'চলমান'
  if (diffDays === 1) return 'আগামীকাল শুরু'
  return `${diffDays} দিন বাকি`
}

/**
 * 6. Programs: course cards from live API with seat meter bar & start countdown.
 */
export function LandingPrograms() {
  const { programs } = LANDING_CONTENT
  const { status, courses, openBatches } = useAcademyData()
  const rootRef = useRef<HTMLElement>(null)

  const courseById = new Map(courses.map((course) => [course.id, course]))

  useGsapContext(
    rootRef,
    (gsap) => {
      const root = rootRef.current
      if (!root) return
      const rule = root.querySelector('[data-chapter-rule]')
      const cards = root.querySelectorAll('[data-program-card]')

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
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: root, start: 'top 80%', once: true },
          },
        )
      }
    },
    [status, openBatches.length],
  )

  return (
    <section
      ref={rootRef}
      id="programs"
      className="scroll-mt-20 border-b border-sand bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="programs-heading"
    >
      <Container width="marketing" className="space-y-10">
        <div className="space-y-3">
          <span className="block text-xs font-semibold tracking-[0.14em] text-emerald-mid">
            {programs.eyebrow}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
            <span
              aria-hidden
              className="font-mono text-sm font-medium tracking-wider text-emerald-mid"
            >
              {programs.chapter}
            </span>
            <h2
              id="programs-heading"
              className="font-display text-3xl leading-[1.3] font-medium text-foreground sm:text-4xl lg:text-[2.75rem]"
            >
              {programs.heading}
            </h2>
          </div>
          <p className="max-w-xl text-base leading-[1.7] text-muted-foreground sm:text-lg">
            {programs.line}
          </p>
          <div
            data-chapter-rule
            aria-hidden
            className="h-px w-full origin-left bg-sand"
          />
        </div>

        {status === 'loading' ? (
          <p className="text-base text-muted-foreground">
            {programs.loadingLine}
          </p>
        ) : status === 'error' ? (
          <p className="text-base text-muted-foreground">
            {programs.errorLine}
          </p>
        ) : openBatches.length === 0 ? (
          <p className="rounded-xl border border-sand bg-primary-wash px-5 py-6 text-base text-muted-foreground">
            {programs.emptyLine}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {openBatches.map((batch) => {
              const course = courseById.get(batch.courseId)
              const courseTitle = course?.title ?? batch.name
              const levelLabel = course?.category?.trim() || null
              const isFull = batch.seatsRemaining <= 0
              const filled = Math.max(0, batch.capacity - batch.seatsRemaining)
              const pct =
                batch.capacity > 0
                  ? Math.min(100, Math.round((filled / batch.capacity) * 100))
                  : 0
              const countdown = startCountdownLabel(batch.courseStartDate)
              const enrollHref = course
                ? `/courses/${course.slug}`
                : `/dashboard/enroll`

              return (
                <article
                  key={batch.id}
                  data-program-card
                  className={cn(
                    'group flex flex-col overflow-hidden rounded-xl border border-sand bg-ivory shadow-xs',
                    'transition-[transform,border-color,box-shadow] duration-300 ease-out',
                    'hover:-translate-y-1 hover:border-emerald-mid hover:shadow-sm',
                  )}
                >
                  <div className="relative">
                    <CourseCover
                      courseId={batch.courseId}
                      title={courseTitle}
                      hasThumbnail={course?.hasThumbnail}
                      updatedAt={course?.updatedAt}
                      className="aspect-[16/10] w-full"
                    />
                    {countdown ? (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-md border border-sand bg-ivory px-2.5 py-1 font-sans text-xs font-medium text-emerald-deep">
                        <ClockIcon className="size-3.5 text-emerald-mid" />
                        {countdown}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col gap-5 p-6">
                    <div className="space-y-1.5">
                      {levelLabel ? (
                        <p className="text-xs font-semibold tracking-[0.12em] text-emerald-mid">
                          {levelLabel}
                        </p>
                      ) : null}
                      <h3 className="font-display text-2xl leading-[1.35] font-medium text-foreground">
                        {courseTitle}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {batch.name} · {programs.startsLabel}{' '}
                        <span className="font-sans tabular-nums">
                          {formatDate(batch.courseStartDate)}
                        </span>
                      </p>
                    </div>

                    {/* Visual seat meter bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">আসন অবস্থা</span>
                        <span
                          className={cn(
                            'font-sans font-medium tabular-nums',
                            isFull ? 'text-status-overdue' : 'text-emerald-deep',
                          )}
                        >
                          {isFull
                            ? programs.fullLabel
                            : `${batch.seatsRemaining}/${batch.capacity} ${programs.seatsLeftSuffix}`}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-sand">
                        <div
                          className={cn(
                            'h-full rounded-full transition-[width] duration-500',
                            isFull ? 'bg-status-overdue' : 'bg-emerald-mid',
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 border-t border-sand pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {programs.entryLabel}
                        </dt>
                        <dd className="mt-0.5 font-sans font-semibold tabular-nums text-foreground">
                          {formatMoney(batchEntryFee(batch))}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {programs.monthlyLabel}
                        </dt>
                        <dd className="mt-0.5 font-sans font-semibold tabular-nums text-foreground">
                          {formatMoney(batch.monthlyFee)}
                        </dd>
                      </div>
                    </dl>

                    <Button
                      className="mt-auto min-h-11 w-full rounded-md text-base"
                      disabled={isFull}
                      render={isFull ? undefined : <Link href={enrollHref} />}
                    >
                      {isFull ? programs.fullLabel : programs.enrollLabel}
                      {!isFull ? <ArrowRightIcon className="size-4" /> : null}
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </Container>
    </section>
  )
}
