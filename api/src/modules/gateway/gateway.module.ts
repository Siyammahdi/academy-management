import { Module } from '@nestjs/common';
import { GatewayRegistry } from './gateway.registry';
import { SslcommerzGatewayService } from './sslcommerz.gateway';

@Module({
  providers: [SslcommerzGatewayService, GatewayRegistry],
  exports: [SslcommerzGatewayService, GatewayRegistry],
})
export class GatewayModule {}
