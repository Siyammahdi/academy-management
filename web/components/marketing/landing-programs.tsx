'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'

import { useAcademyData } from '@/components/marketing/academy-data'
import { Container } from '@/components/layout/container'
import { CourseCover } from '@/components/student/course-cover'
import { Button } from '@/components/ui/button'
import { batchEntryFee } from '@/lib/batch-status'
import { formatDate, formatMoney } from '@/lib/format'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'
import { cn } from '@/lib/utils'

/**
 * 8. Chapter 05 — Programs: real open batches from API as normal course cards.
 * Ivory cards, warm sand border, minimal shadow, hover subtle lift + emerald border.
 * Zero hardcoded courses, fees, or stats.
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
        gsap.from(rule, {
          scaleX: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 82%', once: true },
        })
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
      className="scroll-mt-20 border-b border-sand bg-background py-20 sm:py-24 lg:py-28"
      aria-labelledby="programs-heading"
    >
      <Container width="marketing" className="space-y-12">
        <div className="space-y-4">
          <span className="block text-xs font-medium tracking-[0.2em] text-emerald-mid uppercase">
            {programs.eyebrow}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span
              aria-hidden
              className="font-mono text-sm tracking-widest text-emerald-mid"
            >
              {programs.chapter}
            </span>
            <h2
              id="programs-heading"
              className="font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-foreground sm:text-4xl lg:text-5xl"
            >
              {programs.heading}
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-[1.7] text-muted-foreground sm:text-lg">
            {programs.intro}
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
          <p className="text-base text-muted-foreground">
            {programs.emptyLine}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {openBatches.map((batch) => {
              const course = courseById.get(batch.courseId)
              const courseTitle = course?.title ?? batch.name
              const levelLabel = course?.category?.trim() || null
              const isFull = batch.seatsRemaining <= 0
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
                  <CourseCover
                    courseId={batch.courseId}
                    title={courseTitle}
                    hasThumbnail={course?.hasThumbnail}
                    updatedAt={course?.updatedAt}
                    className="aspect-[16/10] w-full"
                  />

                  <div className="flex flex-1 flex-col gap-5 p-6">
                    <div className="space-y-2">
                      {levelLabel ? (
                        <p className="text-xs font-medium tracking-[0.18em] text-emerald-mid uppercase">
                          {levelLabel}
                        </p>
                      ) : null}
                      <h3 className="font-display text-2xl leading-snug font-normal text-foreground">
                        {courseTitle}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {batch.name}
                      </p>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 border-t border-sand pt-4 text-sm">
                      <div>
                        <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                          {programs.startsLabel}
                        </dt>
                        <dd className="mt-1 font-medium tabular-nums text-foreground">
                          {formatDate(batch.courseStartDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                          Seats
                        </dt>
                        <dd
                          className={cn(
                            'mt-1 font-medium tabular-nums',
                            isFull ? 'text-status-overdue' : 'text-foreground',
                          )}
                        >
                          {isFull
                            ? programs.fullLabel
                            : `${batch.seatsRemaining} ${programs.seatsLeftSuffix}`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                          {programs.entryLabel}
                        </dt>
                        <dd className="mt-1 font-semibold tabular-nums text-foreground">
                          {formatMoney(batchEntryFee(batch))}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                          {programs.monthlyLabel}
                        </dt>
                        <dd className="mt-1 font-semibold tabular-nums text-foreground">
                          {formatMoney(batch.monthlyFee)}
                        </dd>
                      </div>
                    </dl>

                    <Button
                      className="mt-auto min-h-11 w-full rounded-md"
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
