import { Module } from '@nestjs/common';
import { EmailModule } from '../email/email.module';
import { OtpModule } from '../otp/otp.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [EmailModule, OtpModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
