'use client'

import { useRef } from 'react'

import { Container } from '@/components/layout/container'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { useGsapContext } from '@/lib/gsap/use-gsap-context'

/** 10. FAQ accordion — concise Bangla Q&A slots. */
export function LandingFaq() {
  const { faq } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const list = root.querySelector('[data-faq-list]')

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
    if (list) {
      gsap.fromTo(
        list,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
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
      id="faq"
      className="scroll-mt-20 border-b border-sand bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="faq-heading"
    >
      <Container width="marketing" className="space-y-10">
        <div className="space-y-3">
          <span className="block text-xs font-semibold tracking-[0.14em] text-emerald-mid">
            {faq.eyebrow}
          </span>
          <h2
            id="faq-heading"
            className="font-display text-3xl leading-[1.3] font-medium text-foreground sm:text-4xl lg:text-[2.75rem]"
          >
            {faq.heading}
          </h2>
          <p className="max-w-xl text-base leading-[1.7] text-muted-foreground sm:text-lg">
            {faq.line}
          </p>
          <div
            data-chapter-rule
            aria-hidden
            className="h-px w-full origin-left bg-sand"
          />
        </div>

        <div data-faq-list className="max-w-3xl">
          <Accordion className="border-t border-sand">
            {faq.items.map((item, index) => (
              <AccordionItem key={item.question} value={index}>
                <AccordionTrigger className="leading-[1.4]">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="leading-[1.75]">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  )
}
