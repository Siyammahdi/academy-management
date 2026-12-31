import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

const DECIMAL_MONEY = /^\d+(\.\d{1,2})?$/;

export class CreateBatchDto {
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(1)
  capacity: number;

  // Optional Advanced overrides — when omitted, copied from Course template.
  @IsOptional()
  @IsString()
  @Matches(DECIMAL_MONEY, {
    message: 'enrollmentFee must be a non-negative decimal with up to 2 places',
  })
  enrollmentFee?: string;

  @IsOptional()
  @IsString()
  @Matches(DECIMAL_MONEY, {
    message: 'monthlyFee must be a non-negative decimal with up to 2 places',
  })
  monthlyFee?: string;

  // FEE-04 — 0-100 inclusive, entry only
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  entryDiscountPercent?: number;

  @IsDateString()
  courseStartDate: string;

  @IsDateString()
  enrollmentOpensAt: string;

  @IsDateString()
  enrollmentClosesAt: string;

  // When omitted, defaulted from AcademySettings.
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  dueDayStart?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  dueDayEnd?: number;
}
