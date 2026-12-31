'use client'

import { Suspense, useState, useSyncExternalStore, useTransition } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { PasswordInput } from '@/components/auth/password-input'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { homePathForRoles, login } from '@/lib/auth'
import { loginErrorMessage } from '@/lib/auth-errors'
import { ApiError } from '@/lib/api'

const DEMO_LOGINS = [
  {
    label: 'Admin',
    email: 'demo-admin@annahda.local',
    password: 'DemoAdmin123!',
  },
  {
    label: 'Teacher',
    email: 'demo-teacher@annahda.local',
    password: 'DemoTeacher123!',
  },
  {
    label: 'Student',
    email: 'demo-student@annahda.local',
    password: 'DemoStudent123!',
  },
] as const

const subscribeNoop = () => () => {}

function isDemoHost(hostname: string): boolean {
  const host = hostname.toLowerCase()
  if (
    host === 'annahda.net' ||
    host === 'www.annahda.net' ||
    host.endsWith('.annahda.net')
  ) {
    return false
  }
  return host === 'localhost' || host.endsWith('.vercel.app')
}

function useShowDemoQuickFill(): boolean {
  const hostname = useSyncExternalStore(
    subscribeNoop,
    () => window.location.hostname,
    () => '',
  )
  return isDemoHost(hostname)
}

function isSafeInternalPath(value: string | null): value is string {
  return Boolean(value && value.startsWith('/') && !value.startsWith('//'))
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const showDemoQuickFill = useShowDemoQuickFill()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string
    password?: string
  }>({})
  const verifiedBanner = searchParams.get('verified') === '1'

  function validate(): boolean {
    const next: { email?: string; password?: string } = {}
    if (!email.trim()) next.email = 'Enter your email.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!password) next.password = 'Enter your password.'
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setError(null)
    if (!validate()) return

    startTransition(async () => {
      try {
        const result = await login({
          email: email.trim(),
          password,
        })
        const from = searchParams.get('from')
        const destination = isSafeInternalPath(from)
          ? from
          : homePathForRoles(result.user.roles)
        router.replace(destination)
        router.refresh()
      } catch (err) {
        if (
          err instanceof ApiError &&
          err.body.error === 'EMAIL_NOT_VERIFIED'
        ) {
          router.replace(
            `/verify-email?email=${encodeURIComponent(email.trim())}`,
          )
          return
        }
        setError(loginErrorMessage(err))
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>
      {verifiedBanner ? (
        <p className="rounded-xl bg-status-paid-bg px-4 py-3 text-sm text-status-paid">
          Email verified. You can sign in now.
        </p>
      ) : null}

      <FieldGroup className="gap-4 sm:gap-5">
        <Field data-invalid={Boolean(fieldErrors.email) || undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            className="h-11"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }
            }}
            aria-invalid={Boolean(fieldErrors.email) || undefined}
            disabled={isPending}
          />
          {fieldErrors.email ? (
            <FieldError>{fieldErrors.email}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(fieldErrors.password) || undefined}>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link
              href="/forgot-password"
              className="inline-flex min-h-11 items-center text-xs font-medium text-primary-strong underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            className="h-11"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }))
              }
            }}
            invalid={Boolean(fieldErrors.password)}
            disabled={isPending}
          />
          {fieldErrors.password ? (
            <FieldError>{fieldErrors.password}</FieldError>
          ) : (
            <FieldDescription>
              Use the password you registered with.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>

      {searchParams.get('reset') === '1' && !error ? (
        <div
          role="status"
          className="rounded-xl bg-status-paid-bg px-4 py-3 text-sm text-status-paid"
        >
          Password updated. Sign in with your new password.
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full text-base"
        loading={isPending}
      >
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>

      {showDemoQuickFill ? (
        <div className="space-y-2.5 rounded-xl bg-primary-wash/70 p-4">
          <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
            Demo / test accounts (preview &amp; localhost only)
          </p>
          <p className="text-xs text-muted-foreground">
            Fills credentials for throwaway test accounts. Hidden on annahda.net.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_LOGINS.map((account) => (
              <Button
                key={account.label}
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 bg-background"
                disabled={isPending}
                onClick={() => {
                  setEmail(account.email)
                  setPassword(account.password)
                  setError(null)
                  setFieldErrors({})
                }}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </form>
  )
}

function LoginFallback() {
  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  )
}

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your portal"
      description="View your enrollments, dues, and payment records."
      footer={
        <>
          New here?{' '}
          <Link
            href="/register"
            className="font-medium text-primary-strong underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
