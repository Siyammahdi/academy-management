import { randomUUID } from 'node:crypto';

/** Online gateway — SSLCommerz only. Manual is stored as PaymentMethod.manual + provider manual. */
export const GATEWAY_PROVIDERS = ['sslcommerz'] as const;
export type GatewayProviderId = (typeof GATEWAY_PROVIDERS)[number];

export type PaymentProviderId = GatewayProviderId | 'manual';

export function isGatewayProvider(value: unknown): value is GatewayProviderId {
  return (
    typeof value === 'string' &&
    (GATEWAY_PROVIDERS as readonly string[]).includes(value)
  );
}

/** Default online gateway for new checkouts. */
export const DEFAULT_GATEWAY_PROVIDER: GatewayProviderId = 'sslcommerz';

export interface GatewaySessionParams {
  /** Unique invoice / tran_id we generate and store as Payment.transactionReference. */
  transactionReference: string;
  /** Decimal string, e.g. "1500.00". */
  amount: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  /** Opaque merchant reference (e.g. billing period id). */
  reference?: string;
  checkoutItems?: string;
}

export interface GatewaySessionResult {
  redirectUrl: string;
  sessionKey?: string;
}

export type GatewayTrxStatus =
  | 'processing'
  | 'success'
  | 'failed'
  | 'refund'
  | 'canceled';

export interface GatewayStatusQuery {
  invoiceNumber: string;
  /** SSLCommerz val_id. */
  providerRef?: string;
}

export interface GatewayStatusResult {
  invoiceNumber: string;
  trxStatus: GatewayTrxStatus;
  trxId?: string;
  amount?: string;
}

export interface PaymentGateway {
  readonly provider: GatewayProviderId;
  initiateSession(params: GatewaySessionParams): Promise<GatewaySessionResult>;
  checkStatus(query: GatewayStatusQuery): Promise<GatewayStatusResult | null>;
}

/** Unique tran_id for SSLCommerz gateway payments (PAY-04 idempotency anchor). */
export function generateGatewayInvoiceNumber(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _provider: GatewayProviderId,
): string {
  return `GW-${randomUUID()}`;
}
