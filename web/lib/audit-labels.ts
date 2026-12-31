/**
 * Human-readable labels for audit log actions, targets, and actors.
 */

const ACTION_LABELS: Record<string, string> = {
  enrollment_created: 'Enrollment created',
  enrollment_status_changed: 'Enrollment status changed',
  batch_created: 'Batch created',
  batch_updated: 'Batch updated',
  batch_status_changed: 'Batch status changed',
  course_created: 'Course created',
  course_updated: 'Course updated',
  payment_submitted: 'Payment submitted',
  payment_verified: 'Payment verified',
  payment_rejected: 'Payment rejected',
  payment_expired: 'Payment expired',
  penalty_applied: 'Penalty applied',
  penalty_reversed: 'Penalty reversed',
  refund_issued: 'Refund issued',
  request_created: 'Request submitted',
  request_decided: 'Request decided',
  grace_granted: 'Grace period granted',
  late_joiner_added: 'Late joiner added',
  student_removed: 'Student withdrawn',
  user_created: 'Account created',
  user_role_changed: 'Role updated',
  user_email_verified: 'Email verified by admin',
  user_access_reset: 'Access reset email sent',
  period_marked_paid_manually: 'Period marked paid manually',
  settings_updated: 'Academy settings updated',
  class_link_updated: 'Class link updated',
  homework_created: 'Homework created',
  homework_updated: 'Homework updated',
  homework_deleted: 'Homework deleted',
  recording_added: 'Recording added',
  recording_updated: 'Recording updated',
  recording_deleted: 'Recording deleted',
}

const TARGET_LABELS: Record<string, string> = {
  enrollment: 'Enrollment',
  batch: 'Batch',
  course: 'Course',
  payment: 'Payment',
  billing_period: 'Billing period',
  billingPeriod: 'Billing period',
  refund: 'Refund',
  request: 'Request',
  user: 'User',
  student: 'Student',
  settings: 'Academy settings',
  homework: 'Homework',
  recording: 'Recording',
}

function titleCaseSnake(value: string): string {
  const cleaned = value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
  if (!cleaned) return 'Event'
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase()
}

export function formatAuditAction(action: string): string {
  return ACTION_LABELS[action] ?? titleCaseSnake(action)
}

export function formatAuditTarget(targetType: string): string {
  return TARGET_LABELS[targetType] ?? titleCaseSnake(targetType)
}

export function formatAuditActor(
  actor: { email?: string | null; fullName?: string | null } | null | undefined,
  actorUserId?: string | null,
): string {
  if (actor?.fullName?.trim()) return actor.fullName.trim()
  if (actor?.email?.trim()) return actor.email.trim()
  if (!actorUserId) return 'System'
  return 'Staff account'
}
