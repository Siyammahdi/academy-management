import { IsInt, Max, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsInt()
  @Min(1)
  @Max(28)
  defaultDueDayStart: number;

  @IsInt()
  @Min(1)
  @Max(28)
  defaultDueDayEnd: number;
}
