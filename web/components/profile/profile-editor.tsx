'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/components/auth/current-user-provider'
import { formatDate } from '@/lib/format'
import {
  changePassword,
  getProfile,
  profileErrorMessage,
  updateProfile,
  type UpdateProfileInput,
  type UserProfile,
} from '@/lib/profile'
import { roleLabel } from '@/lib/user-display'
import { cn } from '@/lib/utils'

export type ProfileVariant = 'admin' | 'teacher' | 'student'

interface ProfileFormState {
  fullName: string
  email: string
  phone: string
  guardianName: string
  guardianPhone: string
}

function profileToForm(p: UserProfile): ProfileFormState {
  return {
    fullName: p.fullName ?? '',
    email: p.email,
    phone: p.phone ?? '',
    guardianName: p.student?.guardianName ?? '',
    guardianPhone: p.student?.guardianPhone ?? '',
  }
}

function emptyToNull(value: string): string | null {
  const t = value.trim()
  return t.length === 0 ? null : t
}

function buildPatch(
  baseline: ProfileFormState,
  form: ProfileFormState,
  profile: UserProfile,
): UpdateProfileInput | null {
  const patch: UpdateProfileInput = {}

  if (form.fullName.trim() !== baseline.fullName.trim()) {
    patch.fullName = form.fullName.trim()
  }
  if (form.email.trim().toLowerCase() !== baseline.email.trim().toLowerCase()) {
    patch.email = form.email.trim()
  }
  if (form.phone.trim() !== baseline.phone.trim()) {
    patch.phone = emptyToNull(form.phone)
  }

  if (profile.student) {
    const student: NonNullable<UpdateProfileInput['student']> = {}
    if (form.guardianName !== baseline.guardianName) {
      student.guardianName = emptyToNull(form.guardianName)
    }
    if (form.guardianPhone !== baseline.guardianPhone) {
      student.guardianPhone = emptyToNull(form.guardianPhone)
    }
    if (Object.keys(student).length > 0) patch.student = student
  }

  return Object.keys(patch).length > 0 ? patch : null
}

interface ProfileEditorProps {
  variant: ProfileVariant
  header: (args: {
    title: string
    description: string
    actions?: ReactNode
  }) => ReactNode
}

export function ProfileEditor({ variant, header }: ProfileEditorProps) {
  const { reload: reloadCurrentUser } = useCurrentUser()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [baseline, setBaseline] = useState<ProfileFormState | null>(null)
  const [form, setForm] = useState<ProfileFormState | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>(
    {},
  )

  const applyProfile = useCallback((next: UserProfile) => {
    const nextForm = profileToForm(next)
    setProfile(next)
    setBaseline(nextForm)
    setForm(nextForm)
  }, [])

  const reload = useCallback(async () => {
    try {
      const next = await getProfile()
      applyProfile(next)
      setLoadError(null)
    } catch (err) {
      setLoadError(profileErrorMessage(err, 'Your profile could not be loaded.'))
    }
  }, [applyProfile])

  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((next) => {
        if (cancelled) return
        applyProfile(next)
        setLoadError(null)
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            profileErrorMessage(err, 'Your profile could not be loaded.'),
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [applyProfile])

  const dirty = useMemo(() => {
    if (!baseline || !form) return false
    return JSON.stringify(baseline) !== JSON.stringify(form)
  }, [baseline, form])

  function setField<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
    setFieldErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function validateForm(state: ProfileFormState): Record<string, string> {
    const errors: Record<string, string> = {}
    if (!state.fullName.trim()) errors.fullName = 'Full name is required.'
    if (!state.email.trim()) errors.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    return errors
  }

  function onCancel() {
    if (!baseline) return
    setForm(baseline)
    setFieldErrors({})
  }

  async function onSave() {
    if (!profile || !baseline || !form) return
    const errors = validateForm(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the highlighted fields.')
      return
    }
    const patch = buildPatch(baseline, form, profile)
    if (!patch) return

    setSaving(true)
    try {
      const next = await updateProfile(patch)
      applyProfile(next)
      await reloadCurrentUser()
      toast.success('Profile saved')
    } catch (err) {
      toast.error(profileErrorMessage(err, 'Could not save your profile.'))
    } finally {
      setSaving(false)
    }
  }

  async function onChangePassword() {
    const errors: Record<string, string> = {}
    if (!currentPassword) errors.currentPassword = 'Enter your current password.'
    if (newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters.'
    }
    if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    setPasswordErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPasswordSaving(true)
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password updated. Other sessions were signed out.')
    } catch (err) {
      toast.error(profileErrorMessage(err, 'Could not change password.'))
    } finally {
      setPasswordSaving(false)
    }
  }

  const title = 'Profile'
  const description =
    variant === 'student'
      ? 'Keep your contact and guardian details up to date.'
      : 'Your contact details and password.'

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {header({
        title,
        description,
        actions: (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 text-muted-foreground"
              disabled={!dirty || saving}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="min-h-11"
              disabled={!dirty || saving || !form}
              onClick={() => {
                void onSave()
              }}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        ),
      })}

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {loadError}
          <Button
            type="button"
            variant="outline"
            className="ml-3 min-h-9"
            onClick={() => {
              void reload()
            }}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {!profile || !form ? (
        !loadError ? (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        ) : null
      ) : (
        <>
          <Section
            title="Contact details"
            description="Used for enrollment records and payment verification."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="fullName">Full name</FieldLabel>
                <Input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  error={fieldErrors.fullName}
                />
                {fieldErrors.fullName ? (
                  <FieldError>{fieldErrors.fullName}</FieldError>
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={fieldErrors.email}
                />
                {fieldErrors.email ? (
                  <FieldError>{fieldErrors.email}</FieldError>
                ) : null}
              </Field>
            </div>
          </Section>

          {profile.student ? (
            <Section
              title="Guardian contact"
              description="Optional parent or guardian contact details."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="guardianName">Guardian name</FieldLabel>
                  <Input
                    id="guardianName"
                    value={form.guardianName}
                    onChange={(e) => setField('guardianName', e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="guardianPhone">Guardian phone</FieldLabel>
                  <Input
                    id="guardianPhone"
                    value={form.guardianPhone}
                    onChange={(e) => setField('guardianPhone', e.target.value)}
                  />
                </Field>
              </div>
            </Section>
          ) : null}

          <Section
            title="Account"
            description="Managed by the academy."
          >
            <dl className="grid gap-4 sm:grid-cols-2">
              {profile.student ? (
                <ReadonlyItem
                  label="Student ID"
                  value={profile.student.studentId}
                  mono
                />
              ) : null}
              {variant !== 'student' ? (
                <ReadonlyItem
                  label="Role"
                  value={
                    <span className="flex flex-wrap gap-2">
                      {profile.roles.map((role) => (
                        <Badge
                          key={role}
                          className="bg-primary-wash text-primary-strong"
                        >
                          {roleLabel(role)}
                        </Badge>
                      ))}
                    </span>
                  }
                />
              ) : null}
              <ReadonlyItem
                label="Email verification"
                value={profile.emailVerified ? 'Verified' : 'Not verified'}
              />
              <ReadonlyItem
                label="Joined"
                value={formatDate(profile.createdAt)}
              />
            </dl>
          </Section>

          <Section
            title="Change password"
            description="Changing your password signs out your other sessions."
          >
            <div className="grid max-w-md gap-4">
              <Field>
                <FieldLabel htmlFor="currentPassword">
                  Current password
                </FieldLabel>
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value)
                    setPasswordErrors((p) => {
                      const n = { ...p }
                      delete n.currentPassword
                      return n
                    })
                  }}
                  error={passwordErrors.currentPassword}
                />
                {passwordErrors.currentPassword ? (
                  <FieldError>{passwordErrors.currentPassword}</FieldError>
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setPasswordErrors((p) => {
                      const n = { ...p }
                      delete n.newPassword
                      return n
                    })
                  }}
                  error={passwordErrors.newPassword}
                />
                {passwordErrors.newPassword ? (
                  <FieldError>{passwordErrors.newPassword}</FieldError>
                ) : (
                  <FieldDescription>At least 8 characters.</FieldDescription>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="confirmPassword">
                  Confirm password
                </FieldLabel>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setPasswordErrors((p) => {
                      const n = { ...p }
                      delete n.confirmPassword
                      return n
                    })
                  }}
                  error={passwordErrors.confirmPassword}
                />
                {passwordErrors.confirmPassword ? (
                  <FieldError>{passwordErrors.confirmPassword}</FieldError>
                ) : null}
              </Field>
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-11"
                  disabled={
                    passwordSaving ||
                    !currentPassword ||
                    !newPassword ||
                    !confirmPassword
                  }
                  onClick={() => {
                    void onChangePassword()
                  }}
                >
                  {passwordSaving ? 'Updating…' : 'Update password'}
                </Button>
              </div>
            </div>
          </Section>
        </>
      )}
    </div>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl bg-muted/50 p-5 sm:p-6">
      <div className="mb-4 space-y-1">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

function ReadonlyItem({
  label,
  value,
  mono,
}: {
  label: string
  value: ReactNode
  mono?: boolean
}) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'text-sm text-foreground',
          mono && 'break-all font-mono text-xs',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
