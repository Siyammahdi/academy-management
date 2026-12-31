'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react'

import { AcademyLogo } from '@/components/brand/academy-logo'
import { Container } from '@/components/layout/container'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'

export function SiteFooter() {
  const { brand, footer } = LANDING_CONTENT

  const columns = [
    {
      title: 'Academy',
      links: [
        { href: '/#programs', label: 'Programs' },
        { href: '/#path', label: 'Learning path' },
        { href: '/#teacher', label: 'Teacher' },
        { href: '/#faq', label: 'FAQ' },
      ],
    },
    {
      title: 'Portal',
      links: [
        { href: '/register', label: 'Create account' },
        { href: '/login', label: 'Log in' },
        { href: '/pay', label: 'Pay as guest' },
      ],
    },
    {
      title: 'Policies',
      links: [
        { href: '/terms', label: 'Terms & conditions' },
        { href: '/privacy', label: 'Privacy policy' },
        { href: '/refund-policy', label: 'Return & refund' },
      ],
    },
  ] as const

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-ivory/15 bg-emerald-deep text-ivory">
      <Container width="marketing">
        <div className="grid gap-10 border-b border-ivory/15 py-14 sm:py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="md:col-span-2 lg:col-span-3">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-ivory"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-md bg-ivory p-1">
                <AcademyLogo size={28} decorative />
              </span>
              {brand.name}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/75">
              {footer.tagline}
            </p>
          </div>

          {columns.map((column) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="lg:col-span-2"
            >
              <h2 className="text-xs font-medium tracking-[0.18em] text-ivory/60 uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ivory/80 transition-colors duration-200 hover:text-ivory"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="space-y-3 md:col-span-2 lg:col-span-3">
            <h2 className="text-xs font-medium tracking-[0.18em] text-ivory/60 uppercase">
              Contact
            </h2>
            <a
              href={`mailto:${footer.contactEmail}`}
              className="flex items-center gap-2 whitespace-nowrap text-sm text-ivory/85 transition-colors hover:text-ivory"
            >
              <MailIcon className="size-4 shrink-0 text-ivory/60" />
              {footer.contactEmail}
            </a>
            <a
              href={`tel:${footer.contactPhoneHref}`}
              className="flex items-center gap-2 text-sm text-ivory/85 transition-colors hover:text-ivory"
            >
              <PhoneIcon className="size-4 shrink-0 text-ivory/60" />
              {footer.contactPhone}
            </a>
            <p className="flex items-start gap-2 text-xs leading-relaxed text-ivory/70">
              <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-ivory/50" />
              {footer.addressLine}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs text-ivory/70">
              © {new Date().getFullYear()} {brand.name}
            </p>
            <p className="text-xs text-ivory/60 tabular-nums">
              Trade licence: {footer.tradeLicense}
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-md border border-ivory/25 px-3.5 text-xs font-medium tracking-wider text-ivory uppercase transition-colors hover:bg-ivory/10 sm:self-auto"
          >
            Back to top
            <ArrowUpIcon className="size-3.5" aria-hidden />
          </button>
        </div>

        <div className="border-t border-ivory/15 py-5">
          <div className="rounded-md bg-ivory p-2.5 sm:p-3">
            <Image
              src="/payment/payment-banner.png"
              alt={footer.paymentBannerAlt}
              width={5235}
              height={586}
              sizes="(min-width: 1280px) 1120px, calc(100vw - 3rem)"
              className="h-auto w-full max-w-full object-contain"
            />
          </div>
        </div>
      </Container>
    </footer>
  )
}
