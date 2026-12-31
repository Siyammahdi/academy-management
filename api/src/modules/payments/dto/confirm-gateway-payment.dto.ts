import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { GATEWAY_PROVIDERS } from '../../gateway/payment-gateway';

/** Public confirm after SSLCommerz return (validates via Order Validation API). */
export class ConfirmGatewayPaymentDto {
  @IsOptional()
  @IsIn([...GATEWAY_PROVIDERS])
  provider?: 'sslcommerz';

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  transactionReference: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  valId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  trxId?: string;
}
