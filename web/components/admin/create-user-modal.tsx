'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { ApiError } from '@/lib/api'
import {
  createUser,
  type RoleName,
  type UserSummary,
} from '@/lib/api-client'
import { apiErrorMessage } from '@/lib/error-message'
import { cn } from '@/lib/utils'

const ALL_ROLES: RoleName[] = ['student', 'teacher', 'admin']

const ROLE_LABELS: Record<RoleName, string> = {
  student: 'Student',
  teacher: 'Teacher',
  admin: 'Admin',
}

function formatCreateError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.body.error === 'EMAIL_ALREADY_REGISTERED') {
      return 'That email is already registered.'
    }
    return apiErrorMessage(err.body, 'Could not create account. Try again.')
  }
  return 'Could not create account. Try again.'
}

export interface CreateUserModalProps {
  open: boolean
  onClose: () => void
  onCreated: (user: UserSummary) => void
  /** Pre-selected role(s), if opened from a dedicated page. Empty by default — never defaults to Teacher. */
  initialRoles?: RoleName[]
  title?: string
}

export function CreateUserModal({
  open,
  onClose,
  onCreated,
  initialRoles = [],
  title = 'Create account',
}: CreateUserModalProps) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [roles, setRoles] = useState<RoleName[]>(initialRoles)
  const [guardianName, setGuardianName] = useState('')
  const [guardianPhone, setGuardianPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const formId = 'create-user-modal-form'

  function toggleRole(role: RoleName): void {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    )
    setError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)

    if (!fullName.trim()) {
      setError('Full name is required.')
      return
    }
    if (!phone.trim()) {
      setError('Phone number is required.')
      return
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (roles.length === 0) {
      setError('Choose at least one role.')
      return
    }
    if (password.length < 8) {
      setError('Temporary password must be at least 8 characters.')
      return
    }

    setBusy(true)
    try {
      const created = await createUser({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        password,
        roles,
        ...(roles.includes('student') && guardianName.trim()
          ? { guardianName: guardianName.trim() }
          : {}),
        ...(roles.includes('student') && guardianPhone.trim()
          ? { guardianPhone: guardianPhone.trim() }
          : {}),
      })
      toast.success(`Created ${created.fullName || created.email}`)
      onCreated(created)
      onClose()
    } catch (err) {
      setError(formatCreateError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            className="min-h-11"
            loading={busy}
          >
            {busy ? 'Creating…' : 'Create account'}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={(e) => {
          void handleSubmit(e)
        }}
        className="flex flex-col gap-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Abdullah Rahman"
          />
          <Input
            label="Phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 017XXXXXXXX"
          />
        </div>

        <Input
          label="Email"
          type="email"
          required
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
        />

        <Input
          label="Initial password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Role <span className="text-status-overdue">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_ROLES.map((role) => {
              const selected = roles.includes(role)
              return (
                <Button
                  key={role}
                  type="button"
                  size="sm"
                  variant={selected ? 'default' : 'outline'}
                  className={cn('min-h-11', !selected && 'font-normal')}
                  aria-pressed={selected}
                  onClick={() => toggleRole(role)}
                >
                  {ROLE_LABELS[role]}
                </Button>
              )
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Select an explicit role. Selecting Student also creates a student ID.
          </p>
        </div>

        {roles.includes('student') ? (
          <div className="grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
            <Input
              label="Guardian name (optional)"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
            />
            <Input
              label="Guardian phone (optional)"
              value={guardianPhone}
              onChange={(e) => setGuardianPhone(e.target.value)}
            />
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-status-overdue" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  )
}
