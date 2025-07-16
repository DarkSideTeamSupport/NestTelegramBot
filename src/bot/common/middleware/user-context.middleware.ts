import { UserService } from 'src/user/user.service';
import { MiddlewareFn } from 'telegraf';

import { PrivateContext } from '../interfaces';

export function createUserMiddleware(userService: UserService): MiddlewareFn<PrivateContext> {
  return async (ctx, next) => {
    if (!ctx.from) return await next();

    const { id, username } = ctx.from;

    let startPayload: string | undefined;

    if (ctx.message && 'text' in ctx.message && typeof ctx.message.text === 'string') {
      const [command, ...args] = ctx.message.text.split(' ');

      if (command === '/start' && args.length > 0) {
        startPayload = args[0];
      }
    }

    const user = await userService.createUser({
      chatId: id,
      username: username || '',
      referredById: startPayload ? parseInt(startPayload) : undefined,
    });

    ctx.user = {
      chatId: id,
      balance: user.balance,
      isAdmin: user.isAdmin,
      createdDate: user.createdDate,
    };

    await next();
  };
}
