'use client'

import { useEffect, useState } from 'react'
import {
  CheckCircle2Icon,
  MailIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  ShieldIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { CreateUserModal } from '@/components/admin/create-user-modal'
import { StatusBadge } from '@/components/money/status-badge'
import { FilterDropdown } from '@/components/ui/filter-dropdown'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/api'
import { getMe, type AuthUser } from '@/lib/auth'
import { apiErrorMessage } from '@/lib/error-message'
import { formatDate } from '@/lib/format'
import {
  assignUserRole,
  listUsersPaginated,
  removeUserRole,
  resendUserAccess,
  verifyUserEmail,
  type RoleName,
  type UserSummary,
} from '@/lib/api-client'

const ALL_ROLES: RoleName[] = ['admin', 'teacher', 'student']
const PAGE_SIZE = 20

const ROLE_LABELS: Record<RoleName, string> = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
}

const ROLE_TONE: Record<RoleName, 'paid' | 'pending' | 'neutral'> = {
  admin: 'paid',
  teacher: 'pending',
  student: 'neutral',
}

const ROLE_FILTER_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'admin', label: 'Admins' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'student', label: 'Students' },
]

function roleErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.body.error === 'LAST_ADMIN') {
      return 'At least one admin must remain.'
    }
    if (err.body.error === 'CANNOT_STRIP_OWN_ADMIN') {
      return 'You cannot remove your own admin role.'
    }
    if (err.body.error === 'CONFLICT') {
      return 'That role is already assigned.'
    }
    if (err.body.error === 'NOT_FOUND') {
      return 'User or role was not found.'
    }
    return apiErrorMessage(err.body, fallback)
  }
  return fallback
}

export default function AdminRolesPage() {
  const [me, setMe] = useState<AuthUser | null>(null)
  const [users, setUsers] = useState<UserSummary[] | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  async function load(
    nextPage = page,
    nextQuery = appliedQuery,
    nextRole = roleFilter,
  ): Promise<void> {
    try {
      const roleParam = nextRole === 'all' ? undefined : nextRole
      const [meResult, result] = await Promise.all([
        me ? Promise.resolve(me) : getMe(),
        listUsersPaginated({
          role: roleParam,
          q: nextQuery || undefined,
          page: nextPage,
          limit: PAGE_SIZE,
        }),
      ])
      setMe(meResult)
      setUsers(result.data)
      setPage(result.meta.page)
      setTotal(result.meta.total)
      setTotalPages(Math.max(1, result.meta.totalPages))
      setError(null)
    } catch {
      setError('Users could not be loaded. Try again.')
    }
  }

  useEffect(() => {
    let cancelled = false
    Promise.all([
      getMe(),
      listUsersPaginated({ page: 1, limit: PAGE_SIZE }),
    ])
      .then(([meResult, result]) => {
        if (cancelled) return
        setMe(meResult)
        setUsers(result.data)
        setPage(result.meta.page)
        setTotal(result.meta.total)
        setTotalPages(Math.max(1, result.meta.totalPages))
        setError(null)
      })
      .catch(() => {
        if (!cancelled) setError('Users could not be loaded. Try again.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  function applySearch(): void {
    const next = query.trim()
    setAppliedQuery(next)
    void load(1, next, roleFilter)
  }

  async function toggleRole(
    user: UserSummary,
    role: RoleName,
    hasRole: boolean,
  ): Promise<void> {
    const key = `${user.id}:${role}`
    setBusyKey(key)
    try {
      const updated = hasRole
        ? await removeUserRole(user.id, role)
        : await assignUserRole(user.id, role)
      setUsers((prev) =>
        prev
          ? prev.map((row) => (row.id === updated.id ? updated : row))
          : prev,
      )
      toast.success(
        hasRole
          ? `${ROLE_LABELS[role]} removed from ${user.email}`
          : `${ROLE_LABELS[role]} granted to ${user.email}`,
      )
    } catch (err) {
      toast.error(
        roleErrorMessage(
          err,
          hasRole
            ? 'This role could not be removed.'
            : 'This role could not be assigned.',
        ),
      )
    } finally {
      setBusyKey(null)
    }
  }

  async function handleVerifyEmail(user: UserSummary): Promise<void> {
    const key = `${user.id}:verify`
    setBusyKey(key)
    try {
      const updated = await verifyUserEmail(user.id)
      setUsers((prev) =>
        prev
          ? prev.map((row) => (row.id === updated.id ? updated : row))
          : prev,
      )
      toast.success(`Marked ${user.email} as email-verified`)
    } catch (err) {
      toast.error(roleErrorMessage(err, 'Could not verify email.'))
    } finally {
      setBusyKey(null)
    }
  }

  async function handleResendAccess(user: UserSummary): Promise<void> {
    const key = `${user.id}:resend`
    setBusyKey(key)
    try {
      const res = await resendUserAccess(user.id)
      toast.success(res.message)
    } catch (err) {
      toast.error(roleErrorMessage(err, 'Could not send access email.'))
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <AdminPageHeader
        eyebrow="Workspace"
        title="Accounts & Roles"
        description="Create accounts, manage roles, verify emails manually, and resend access emails."
        actions={
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="min-h-11 text-muted-foreground"
              onClick={() => {
                void load(page, appliedQuery, roleFilter)
              }}
            >
              <RefreshCwIcon />
              Refresh
            </Button>
            <Button
              className="min-h-11"
              onClick={() => setCreateOpen(true)}
            >
              <PlusIcon />
              New account
            </Button>
          </div>
        }
      />

      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-end">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applySearch()
            }}
            placeholder="Search by name, phone, email, or student ID"
            className="min-h-11 pl-9"
            aria-label="Search users"
          />
        </div>
        <FilterDropdown
          label="Role"
          value={roleFilter}
          options={ROLE_FILTER_OPTIONS}
          onChange={(value) => {
            setRoleFilter(value)
            void load(1, appliedQuery, value)
          }}
          className="sm:w-44"
        />
        <Button
          variant="secondary"
          className="min-h-11"
          onClick={applySearch}
        >
          Search
        </Button>
      </div>

      {users ? (
        <p className="text-sm text-muted-foreground tabular-nums">
          {total} account{total === 1 ? '' : 's'}
          {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ''}
        </p>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
      ) : null}

      {!users && !error ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {users && users.length === 0 ? (
        <div className="rounded-xl bg-primary-wash px-5 py-12 text-center">
          <p className="font-heading text-base font-semibold text-foreground">
            No accounts found
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {appliedQuery || roleFilter !== 'all'
              ? 'Try a different search or role filter.'
              : 'Create an account to get started.'}
          </p>
        </div>
      ) : null}

      {users && users.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {users.map((user) => {
            const isSelf = me?.id === user.id
            const verified = user.isEmailVerified !== false
            return (
              <li
                key={user.id}
                className="rounded-xl bg-muted/60 px-4 py-4 sm:px-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">
                        {user.fullName || user.email}
                      </p>
                      {isSelf ? (
                        <StatusBadge tone="pending" label="You" />
                      ) : null}
                      {verified ? (
                        <StatusBadge tone="paid" label="Verified" />
                      ) : (
                        <StatusBadge tone="pending" label="Unverified email" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ''}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {user.roles.length === 0 ? (
                        <span className="text-sm text-muted-foreground">
                          No roles assigned
                        </span>
                      ) : (
                        user.roles.map((role) => (
                          <StatusBadge
                            key={role}
                            tone={ROLE_TONE[role] ?? 'neutral'}
                            label={ROLE_LABELS[role] ?? role}
                          />
                        ))
                      )}
                      {user.createdAt ? (
                        <span className="ml-2 text-xs text-muted-foreground">
                          Joined {formatDate(user.createdAt)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 lg:items-end">
                    <div className="flex flex-wrap gap-2">
                      {ALL_ROLES.map((role) => {
                        const hasRole = user.roles.includes(role)
                        const key = `${user.id}:${role}`
                        const lockedSelfAdmin =
                          isSelf && role === 'admin' && hasRole
                        return (
                          <Button
                            key={role}
                            size="sm"
                            variant={hasRole ? 'secondary' : 'outline'}
                            className="min-h-10"
                            disabled={busyKey === key || lockedSelfAdmin}
                            title={
                              lockedSelfAdmin
                                ? 'You cannot remove your own admin role'
                                : undefined
                            }
                            onClick={() => {
                              void toggleRole(user, role, hasRole)
                            }}
                          >
                            <ShieldIcon />
                            {hasRole ? 'Remove' : 'Grant'} {ROLE_LABELS[role]}
                          </Button>
                        )
                      })}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!verified ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="min-h-10"
                          disabled={busyKey === `${user.id}:verify`}
                          onClick={() => {
                            void handleVerifyEmail(user)
                          }}
                        >
                          <CheckCircle2Icon />
                          Mark verified
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="min-h-10 text-muted-foreground"
                        disabled={busyKey === `${user.id}:resend`}
                        onClick={() => {
                          void handleResendAccess(user)
                        }}
                      >
                        <MailIcon />
                        {verified ? 'Send reset link' : 'Resend verification'}
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}

      {users && totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            className="min-h-11"
            disabled={page <= 1}
            onClick={() => {
              void load(page - 1, appliedQuery, roleFilter)
            }}
          >
            Previous
          </Button>
          <p className="text-sm tabular-nums text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <Button
            variant="secondary"
            className="min-h-11"
            disabled={page >= totalPages}
            onClick={() => {
              void load(page + 1, appliedQuery, roleFilter)
            }}
          >
            Next
          </Button>
        </div>
      ) : null}

      {createOpen ? (
        <CreateUserModal
          open
          onClose={() => setCreateOpen(false)}
          initialRoles={[]}
          title="Create account"
          onCreated={() => {
            void load(1, appliedQuery, roleFilter)
          }}
        />
      ) : null}
    </div>
  )
}
