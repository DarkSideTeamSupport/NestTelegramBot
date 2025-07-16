import { Scenes } from 'telegraf';
import { User } from 'telegraf/typings/core/types/typegram';

interface ContextUser {
  chatId: number;
  balance: number;
  isAdmin: boolean;
  createdDate: Date;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Context extends Scenes.SceneContext {
  user: ContextUser;
}

export interface PrivateContext extends Omit<Context, 'from'> {
  from: User;
}
