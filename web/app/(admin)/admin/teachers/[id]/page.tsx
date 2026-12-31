'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  MailIcon,
  RefreshCwIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { AdminPageHeader } from '@/components/admin/admin-page-header'
import {
  DetailItem,
  DetailSection,
  RoleManagementCard,
} from '@/components/admin/role-management-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getUserDetail,
  resendUserAccess,
  verifyUserEmail,
  type RoleName,
  type TeacherDetail,
} from '@/lib/api-client'
import { formatAuditAction, formatAuditTarget } from '@/lib/audit-labels'
import { formatDate } from '@/lib/format'
import { roleLabel } from '@/lib/user-display'

function dash(value: string | null | undefined): string {
  return value && value.trim().length > 0 ? value : '—'
}

export default function AdminTeacherDetailPage() {
  const params = useParams<{ id: string }>()
  const userId = params.id
  const [detail, setDetail] = useState<TeacherDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [accessBusy, setAccessBusy] = useState(false)

  async function reload(): Promise<void> {
    try {
      const next = await getUserDetail(userId)
      setDetail(next)
      setError(null)
    } catch {
      setError('Teacher details could not be loaded.')
    }
  }

  async function handleVerifyEmail(): Promise<void> {
    if (!detail?.user) return
    setAccessBusy(true)
    try {
      await verifyUserEmail(detail.user.id)
      toast.success('Email marked as verified')
      await reload()
    } catch {
      toast.error('Could not verify email.')
    } finally {
      setAccessBusy(false)
    }
  }

  async function handleResendAccess(): Promise<void> {
    if (!detail?.user) return
    setAccessBusy(true)
    try {
      const res = await resendUserAccess(detail.user.id)
      toast.success(res.message)
    } catch {
      toast.error('Could not send access email.')
    } finally {
      setAccessBusy(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    getUserDetail(userId)
      .then((next) => {
        if (cancelled) return
        setDetail(next)
        setError(null)
      })
      .catch(() => {
        if (!cancelled) setError('Teacher details could not be loaded.')
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const user = detail?.user
  const teacher = detail?.teacher

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <AdminPageHeader
        eyebrow="Academy"
        title={user?.fullName?.trim() || user?.email || 'Teacher details'}
        description="Full staff profile, assignments, activity, and role management."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="min-h-11"
              render={<Link href="/admin/teachers" />}
            >
              <ArrowLeftIcon />
              Teachers
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              onClick={() => {
                void reload()
              }}
            >
              <RefreshCwIcon />
              Refresh
            </Button>
          </div>
        }
      />

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
      ) : null}

      {!detail && !error ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : null}

      {detail && user ? (
        <>
          <DetailSection title="Contact information">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="Full name" value={dash(user.fullName)} />
              <DetailItem label="Email" value={user.email} />
              <DetailItem label="Phone" value={dash(user.phone)} />
            </dl>
          </DetailSection>

          <DetailSection title="Account information">
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="User ID" value={user.id} mono />
              <DetailItem
                label="Role"
                value={
                  <span className="flex flex-wrap gap-2">
                    {user.roles.map((role) => (
                      <Badge
                        key={role}
                        className="bg-primary-wash text-primary-strong"
                      >
                        {role === 'admin' ? 'Admin' : roleLabel(role)}
                      </Badge>
                    ))}
                  </span>
                }
              />
              <DetailItem
                label="Account status"
                value={user.status === 'active' ? 'Active' : 'Disabled'}
              />
              <DetailItem
                label="Email verification"
                value={user.emailVerified ? 'Verified' : 'Not verified'}
              />
              <DetailItem label="Joined" value={formatDate(user.createdAt)} />
              <DetailItem
                label="Last login"
                value={
                  user.lastLoginAt ? formatDate(user.lastLoginAt) : '—'
                }
              />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-4">
              {!user.emailVerified ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-10"
                  disabled={accessBusy}
                  onClick={() => {
                    void handleVerifyEmail()
                  }}
                >
                  <CheckCircle2Icon />
                  Mark email verified
                </Button>
              ) : null}
              <Button
                size="sm"
                variant="secondary"
                className="min-h-10"
                disabled={accessBusy}
                onClick={() => {
                  void handleResendAccess()
                }}
              >
                <MailIcon />
                {user.emailVerified ? 'Send reset link' : 'Resend verification'}
              </Button>
            </div>
          </DetailSection>

          {teacher ? (
            <DetailSection title="Teacher information">
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem label="Employee ID" value={dash(teacher.employeeId)} />
                <DetailItem
                  label="Designation"
                  value={dash(teacher.designation)}
                />
                <DetailItem
                  label="Department"
                  value={dash(teacher.department)}
                />
                <DetailItem
                  label="Joining date"
                  value={
                    teacher.joiningDate
                      ? formatDate(teacher.joiningDate)
                      : '—'
                  }
                />
                <DetailItem
                  label="Qualifications"
                  value={dash(teacher.qualifications)}
                />
                <DetailItem
                  label="Experience"
                  value={dash(teacher.experience)}
                />
                <DetailItem label="Bio" value={dash(teacher.bio)} />
                <DetailItem
                  label="Total students"
                  value={String(teacher.totalStudents)}
                />
                <DetailItem
                  label="Assigned courses"
                  value={
                    teacher.assignedCourses.length > 0
                      ? teacher.assignedCourses.map((c) => c.title).join(', ')
                      : 'None'
                  }
                />
                <DetailItem
                  label="Assigned batches"
                  value={
                    teacher.assignedBatches.length > 0 ? (
                      <ul className="space-y-1">
                        {teacher.assignedBatches.map((b) => (
                          <li key={b.id}>
                            <Link
                              href={`/admin/batches/${b.id}`}
                              className="text-primary-strong underline-offset-2 hover:underline"
                            >
                              {b.name}
                            </Link>
                            <span className="text-muted-foreground">
                              {' '}
                              · {b.course.title} · {b.studentCount} students
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      'None'
                    )
                  }
                />
              </dl>
            </DetailSection>
          ) : null}

          <RoleManagementCard
            userId={user.id}
            roles={user.roles}
            onUpdated={(roles: RoleName[], warnings) => {
              setDetail((prev) =>
                prev
                  ? {
                      ...prev,
                      user: { ...prev.user, roles },
                      warnings,
                    }
                  : prev,
              )
            }}
          />

          <DetailSection
            title="Activity"
            description="Recent actions by this user and audit entries targeting this account."
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <AuditList
                title="Recent activity"
                rows={detail.recentActivity}
              />
              <AuditList title="Audit logs" rows={detail.auditLogs} />
            </div>
          </DetailSection>
        </>
      ) : null}
    </div>
  )
}

function AuditList({
  title,
  rows,
}: {
  title: string
  rows: TeacherDetail['auditLogs']
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-foreground">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No entries yet.</p>
      ) : (
        <ul className="space-y-2">
          {rows.slice(0, 12).map((row) => (
            <li
              key={row.id}
              className="rounded-lg bg-background/70 px-3 py-2 text-sm"
            >
              <p className="font-medium text-foreground">
                {formatAuditAction(row.action)}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatAuditTarget(row.targetType)} · {formatDate(row.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
