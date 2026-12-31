import {
  IsArray,
  ArrayMinSize,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator'
import { RoleName } from '@prisma/client'

const ROLES = Object.values(RoleName)

export class CreateUserDto {
  @IsEmail()
  email: string

  @IsString()
  @MinLength(8)
  password: string

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(ROLES, { each: true })
  roles: RoleName[]

  // Required when granting the student role (creates ANA profile).
  // Accepted for teacher/admin as well.
  @ValidateIf((dto: CreateUserDto) => dto.roles?.includes('student'))
  @IsString()
  @IsNotEmpty()
  fullName?: string

  @ValidateIf((dto: CreateUserDto) => dto.roles?.includes('student'))
  @IsString()
  @IsNotEmpty()
  phone?: string

  @IsOptional()
  @IsString()
  guardianName?: string

  @IsOptional()
  @IsString()
  guardianPhone?: string
}
