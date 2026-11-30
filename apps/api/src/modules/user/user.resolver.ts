import { Query, Resolver } from '@nestjs/graphql';
import { User } from './models/user.model.js';
import { UserService } from './user.service.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { AuthUser } from '@scom/shared';
import { UseGuards } from '@nestjs/common';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard.js';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => [User!])
  async user(): Promise<User[]> {
    return this.userService.findAll();
  }
}
