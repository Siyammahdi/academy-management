'use client'

import Link from 'next/link'
import { useState } from 'react'
import { MenuIcon, XIcon } from 'lucide-react'

import { AcademyLogo } from '@/components/brand/academy-logo'
import { Container } from './container'
import { Button } from '@/components/ui/button'
import { LANDING_CONTENT } from '@/lib/marketing/landing-content'
import { usePublicAuth } from '@/lib/use-public-auth'

/**
 * Clean public header: logo, strictly 3 links max, 1 CTA.
 * Solid ivory surface with a warm sand bottom rule — no glassmorphism.
 */
export function SiteHeader() {
  const auth = usePublicAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinks = LANDING_CONTENT.nav.links
  const loggedIn = auth.ready && auth.authenticated
  const ctaHref = loggedIn ? auth.homeHref : '/register'
  const ctaLabel = loggedIn
    ? LANDING_CONTENT.nav.portalLabel
    : LANDING_CONTENT.nav.ctaLabel

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container width="marketing">
        <div className="flex h-16 items-center justify-between gap-4 sm:h-18">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
          >
            <AcademyLogo size={34} decorative priority />
            <span className="hidden sm:inline">
              {LANDING_CONTENT.brand.name}
            </span>
            <span className="sm:hidden">{LANDING_CONTENT.brand.shortName}</span>
          </Link>

          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-primary-strong"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="hidden min-h-10 rounded-md px-5 sm:inline-flex"
              render={<Link href={ctaHref} />}
            >
              {ctaLabel}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <XIcon /> : <MenuIcon />}
            </Button>
          </div>
        </div>
      </Container>

      {menuOpen ? (
        <div className="border-t border-border bg-background md:hidden">
          <Container width="marketing">
            <nav
              className="flex flex-col gap-1 py-3"
              aria-label="Mobile navigation"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center text-base text-foreground transition-colors hover:text-primary-strong"
                >
                  {link.label}
                </Link>
              ))}
              <Button
                className="mt-2 mb-2 min-h-11 rounded-md"
                render={<Link href={ctaHref} />}
                onClick={() => setMenuOpen(false)}
              >
                {ctaLabel}
              </Button>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  )
}
