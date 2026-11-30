import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserResolver } from './user.resolver.js';

@Module({
  imports: [],
  providers: [UserService, UserResolver],
})
export class UserModule {}
