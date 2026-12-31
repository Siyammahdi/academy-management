import { Injectable, NotFoundException } from '@nestjs/common';
import {
  DEFAULT_GATEWAY_PROVIDER,
  isGatewayProvider,
  type GatewayProviderId,
  type PaymentGateway,
} from './payment-gateway';
import { SslcommerzGatewayService } from './sslcommerz.gateway';

/** Resolves the active online payment gateway (SSLCommerz). */
@Injectable()
export class GatewayRegistry {
  constructor(private readonly sslcommerz: SslcommerzGatewayService) {}

  get(provider?: string | null): PaymentGateway {
    void provider;
    return this.sslcommerz;
  }

  resolveId(provider?: string | null): GatewayProviderId {
    if (isGatewayProvider(provider)) return provider;
    return DEFAULT_GATEWAY_PROVIDER;
  }

  requireConfigured(provider?: string | null): PaymentGateway {
    const gateway = this.get(provider);
    if (!gateway) {
      throw new NotFoundException('Payment gateway not found');
    }
    return gateway;
  }
}
