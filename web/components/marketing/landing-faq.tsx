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

/**
 * 8. FAQ: sticky large heading left, smooth accordion right.
 */
export function LandingFaq() {
  const { faq } = LANDING_CONTENT
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, (gsap) => {
    const root = rootRef.current
    if (!root) return
    const list = root.querySelector('[data-faq-list]')
    if (list) {
      gsap.fromTo(
        list,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root, start: 'top 78%', once: true },
        },
      )
    }
  }, [])

  return (
    <section
      ref={rootRef}
      id="faq"
      className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="faq-heading"
    >
      <Container width="marketing">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="space-y-3 lg:sticky lg:top-28">
              <span className="block text-xs font-semibold tracking-[0.14em] text-emerald-mid">
                {faq.eyebrow}
              </span>
              <h2
                id="faq-heading"
                className="font-display text-4xl leading-[1.25] font-medium text-foreground sm:text-5xl lg:text-[3.5rem]"
              >
                {faq.heading}
              </h2>
              <p className="max-w-sm text-base leading-[1.7] text-muted-foreground sm:text-lg">
                {faq.line}
              </p>
            </div>
          </div>

          <div data-faq-list className="lg:col-span-7">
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
        </div>
      </Container>
    </section>
  )
}
