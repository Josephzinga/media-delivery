import { Field, ObjectType, ID } from '@nestjs/graphql';

@ObjectType({ description: 'User' })
export class User {
  @Field((type) => ID)
  id!: string;

  @Field({ nullable: true })
  email: string;

  @Field({ nullable: true })
  phone: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field()
  isActive: boolean = false;
}
