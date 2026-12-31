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

/** 10. FAQ accordion with smooth transitions and placeholder question slots. */
export function LandingFaq() {
  const { faq } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const rule = root.querySelector('[data-chapter-rule]')
    const list = root.querySelector('[data-faq-list]')

    if (rule) {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      })
    }
    if (list) {
      gsap.from(list, {
        y: 16,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      })
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="faq"
      className="scroll-mt-20 border-b border-sand bg-background py-20 sm:py-24 lg:py-28"
      aria-labelledby="faq-heading"
    >
      <Container width="marketing" className="space-y-12">
        <div className="space-y-4">
          <span className="block text-xs font-medium tracking-[0.2em] text-emerald-mid uppercase">
            {faq.eyebrow}
          </span>
          <h2
            id="faq-heading"
            className="font-display text-3xl leading-[1.08] font-normal tracking-[-0.02em] text-foreground sm:text-4xl lg:text-5xl"
          >
            {faq.heading}
          </h2>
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
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  )
}
