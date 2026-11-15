import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';

@Module({
  imports: [],
  providers: [UserService],
})
export class UserModule {}
