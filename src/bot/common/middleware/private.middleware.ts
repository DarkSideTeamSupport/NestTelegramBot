import { MiddlewareFn } from 'telegraf';

import { Context } from '../interfaces';

export const privateOnlyMiddleware: MiddlewareFn<Context> = async (ctx, next) => {
  if (ctx.chat?.type === 'private') {
    return await next();
  }
};
