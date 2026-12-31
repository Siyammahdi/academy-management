import { apiFetch } from './api';

export interface GuestOutstandingDue {
  billingPeriodId: string;
  courseTitle: string;
  batchName: string;
  periodMonth: string;
  amountOutstanding: string;
}

export interface GuestLookupResult {
  student: { fullName: string };
  outstandingDues: GuestOutstandingDue[];
}

export function guestLookup(identifier: string): Promise<GuestLookupResult> {
  return apiFetch('/guest/lookup', {
    method: 'POST',
    body: JSON.stringify({ identifier }),
  });
}

export interface GuestPayGatewayInput {
  billingPeriodId: string;
  guestName: string;
  guestPhone: string;
  provider?: 'sslcommerz';
}

export function guestPayGateway(
  input: GuestPayGatewayInput,
): Promise<{ redirectUrl: string; provider: string }> {
  return apiFetch('/guest/pay/gateway', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      provider: 'sslcommerz',
    }),
  });
}

export interface GuestPayManualInput {
  billingPeriodId: string;
  amount: string;
  manualMethod?: string;
  transactionReference: string;
  proofUrl: string;
  note?: string;
  guestName: string;
  guestPhone: string;
}

export interface GuestPayment {
  id: string;
  status: string;
}

export function guestPayManual(
  input: GuestPayManualInput,
): Promise<GuestPayment> {
  return apiFetch('/guest/pay/manual', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
