import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { GATEWAY_PROVIDERS } from '../../gateway/payment-gateway';

export class GuestPayGatewayDto {
  @IsString()
  @IsNotEmpty()
  billingPeriodId: string;

  @IsString()
  @IsNotEmpty()
  guestName: string;

  @IsString()
  @IsNotEmpty()
  guestPhone: string;

  @IsOptional()
  @IsIn([...GATEWAY_PROVIDERS])
  provider?: 'sslcommerz';
}
