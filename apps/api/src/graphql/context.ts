import { AuthUser } from '@scom/shared';
import type { Request, Response } from 'express';

export type GraphQLContext = {
  req: Request;
  res: Response;
  user: AuthUser;
};

export function createGqlContext(req: Request, res: Response): GraphQLContext {
  return {
    req,
    res,
    user: req.user!,
  };
}
