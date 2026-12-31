'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  LockIcon,
  ShieldCheckIcon,
  WalletIcon,
} from 'lucide-react'

import { PolicyAcceptance } from '@/components/payments/policy-acceptance'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { payErrorMessage } from '@/lib/error-message'
import { formatMoney } from '@/lib/format'
import { en } from '@/lib/marketing/en'
import { payGateway, payManual } from '@/lib/api-client'

const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/
const HTTPS_URL_PATTERN = /^https:\/\/.+/i

const MANUAL_METHODS = ['bKash', 'Nagad', 'Bank transfer', 'Cash'] as const

export interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  billingPeriodId: string
  periodLabel: string
  /** Server-computed outstanding — locked to exact batch fee. */
  outstanding: string
  onSubmitted: () => void
  purpose?: 'enrollment' | 'due'
}

type Mode = 'choose' | 'manual' | 'submitted'

/**
 * Payment dialog: SSLCommerz primary, manual payment secondary.
 * Gateway webhook / confirm is the sole settlement path (PAY-03).
 */
export function PaymentModal(props: PaymentModalProps) {
  if (!props.isOpen) return null
  return (
    <PaymentModalInner
      key={`${props.billingPeriodId}-${props.outstanding}`}
      {...props}
    />
  )
}

function PaymentModalInner({
  isOpen,
  onClose,
  billingPeriodId,
  periodLabel,
  outstanding,
  onSubmitted,
  purpose = 'due',
}: PaymentModalProps) {
  const [mode, setMode] = useState<Mode>('choose')
  const [manualMethod, setManualMethod] = useState<string>('bKash')
  const [transactionReference, setTransactionReference] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [note, setNote] = useState('')
  const [policiesAccepted, setPoliciesAccepted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function requirePolicies(): boolean {
    if (policiesAccepted) return true
    setError(en.checkoutAcceptance.required)
    return false
  }

  async function startOnline(): Promise<void> {
    if (!requirePolicies()) return
    setError(null)
    setIsSubmitting(true)
    try {
      const { redirectUrl } = await payGateway(billingPeriodId, 'sslcommerz')
      window.location.href = redirectUrl
    } catch (err) {
      setError(
        payErrorMessage(
          err,
          'Online payment could not be started. Try again or use manual payment.',
        ),
      )
      setIsSubmitting(false)
    }
  }

  async function handleManualSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    setError(null)

    if (!requirePolicies()) return

    if (!DECIMAL_PATTERN.test(outstanding)) {
      setError('This due amount looks invalid. Refresh and try again.')
      return
    }
    if (!transactionReference.trim()) {
      setError('Enter the transaction reference from your payment.')
      return
    }
    if (!HTTPS_URL_PATTERN.test(proofUrl.trim())) {
      setError('Proof must be an https link to your receipt or screenshot.')
      return
    }

    setIsSubmitting(true)
    try {
      await payManual(billingPeriodId, {
        amount: outstanding,
        manualMethod: manualMethod.trim() || undefined,
        transactionReference: transactionReference.trim(),
        proofUrl: proofUrl.trim(),
        note: note.trim() || undefined,
      })
      setMode('submitted')
    } catch (err) {
      setError(
        payErrorMessage(
          err,
          'Payment could not be submitted. Try again or contact an admin.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={purpose === 'enrollment' ? 'Complete enrollment payment' : 'Pay this due'}
    >
      <div className="flex flex-col gap-5">
        <div className="rounded-xl bg-primary-wash px-4 py-4">
          <p className="text-sm text-primary-strong/80">{periodLabel}</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-foreground">
            {formatMoney(outstanding)}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LockIcon className="size-3.5 shrink-0" />
            Amount is fixed to the batch fee — it cannot be edited here.
          </p>
        </div>

        {purpose === 'enrollment' && mode === 'choose' ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Online payment activates your enrollment once SSLCommerz confirms
            it. Manual payment stays <strong>Pending</strong> until a teacher or
            admin verifies your proof.
          </p>
        ) : null}

        {mode !== 'submitted' ? (
          <PolicyAcceptance
            checked={policiesAccepted}
            onCheckedChange={(next) => {
              setPoliciesAccepted(next)
              if (next) setError(null)
            }}
            copy={en.checkoutAcceptance}
            invalid={Boolean(error && !policiesAccepted)}
          />
        ) : null}

        {mode === 'choose' ? (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                void startOnline()
              }}
              disabled={isSubmitting}
              className="flex min-h-16 items-start gap-3 rounded-xl bg-primary px-4 py-3.5 text-left text-primary-foreground transition-opacity disabled:opacity-70"
            >
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15">
                <ShieldCheckIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="block text-sm font-semibold">
                    {isSubmitting ? 'Opening SSLCommerz…' : 'Pay online (SSLCommerz)'}
                  </span>
                  <span className="rounded-md bg-primary-foreground/15 px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase">
                    Primary
                  </span>
                </span>
                <span className="mt-1 block text-xs text-primary-foreground/80">
                  Card, bKash, Nagad &amp; net banking · automatic confirmation
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('manual')
                setError(null)
              }}
              disabled={isSubmitting}
              className="flex min-h-14 items-start gap-3 rounded-xl bg-muted/60 px-4 py-3 text-left transition-colors hover:bg-muted"
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-status-pending/15 text-status-pending">
                <WalletIcon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">
                  Manual payment (fallback)
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  bKash / Nagad / bank transfer · requires reference + proof link
                </span>
              </span>
            </button>
          </div>
        ) : null}

        {mode === 'manual' ? (
          <form
            onSubmit={handleManualSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Payment method
              </p>
              <div className="flex flex-wrap gap-2">
                {MANUAL_METHODS.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    size="sm"
                    variant={manualMethod === item ? 'default' : 'outline'}
                    className="min-h-10"
                    onClick={() => setManualMethod(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-muted/50 px-4 py-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Amount
              </p>
              <p className="mt-1 font-heading text-lg font-semibold tabular-nums text-foreground">
                {formatMoney(outstanding)}
              </p>
            </div>

            <Input
              label="Transaction reference"
              required
              autoComplete="off"
              placeholder="e.g. bKash TrxID"
              value={transactionReference}
              onChange={(e) => setTransactionReference(e.target.value)}
            />
            <Input
              label="Proof URL (https)"
              type="url"
              required
              autoComplete="off"
              placeholder="https://…"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Note (optional)
              </label>
              <Textarea
                rows={2}
                placeholder="Any extra detail for the verifier"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-border/60 pt-4">
              <Button
                type="button"
                variant="secondary"
                className="min-h-11"
                onClick={() => {
                  setMode('choose')
                  setError(null)
                }}
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button
                type="submit"
                className="min-h-11"
                loading={isSubmitting}
              >
                {isSubmitting ? 'Submitting…' : 'Submit for verification'}
              </Button>
            </div>
          </form>
        ) : null}

        {mode === 'submitted' ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-status-pending-bg px-4 py-4">
              <p className="font-heading text-base font-semibold text-foreground">
                Submitted · Pending verification
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {purpose === 'enrollment'
                  ? 'Your enrollment remains Pending until a teacher or admin verifies this payment.'
                  : 'This due remains Pending until a teacher or admin verifies your proof.'}
              </p>
            </div>
            <Button className="min-h-11 self-start" onClick={onSubmitted}>
              Done
            </Button>
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-status-overdue" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  )
}
