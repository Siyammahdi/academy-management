import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Payment } from '@prisma/client';
import { Public } from '../../common/decorators/public.decorator';
import { GuestService } from './guest.service';
import type { GuestLookupResult } from './guest.service';
import { GuestLookupDto } from './dto/guest-lookup.dto';
import { PaymentsService } from '../payments/payments.service';
import { GuestPayGatewayDto } from '../payments/dto/guest-pay-gateway.dto';
import { GuestPayManualDto } from '../payments/dto/guest-pay-manual.dto';

// H-04 — rate-limit public guest lookup & pay endpoints to reduce enumeration / abuse.
@Controller('guest')
@UseGuards(ThrottlerGuard)
export class GuestController {
  constructor(
    private readonly guestService: GuestService,
    private readonly paymentsService: PaymentsService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post('lookup')
  lookup(@Body() dto: GuestLookupDto): Promise<GuestLookupResult> {
    return this.guestService.lookup(dto.identifier);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('pay/gateway')
  payGateway(
    @Body() dto: GuestPayGatewayDto,
  ): Promise<{ redirectUrl: string; provider: string }> {
    return this.paymentsService.guestPayGateway(dto.billingPeriodId, dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('pay/manual')
  payManual(@Body() dto: GuestPayManualDto): Promise<Payment> {
    return this.paymentsService.guestPayManual(dto.billingPeriodId, dto);
  }
}
