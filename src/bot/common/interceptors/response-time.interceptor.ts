import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';

import { TelegrafExecutionContext } from 'nestjs-telegraf';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { Context } from '../interfaces';

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseTimeInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = TelegrafExecutionContext.create(context);
    const { from } = ctx.getContext<Context>();

    const now = Date.now();

    const handler = context.getHandler();
    const className = context.getClass().name;
    const methodName = handler.name;

    this.logger.log(`Started: ${className}.${methodName}, user: ${from?.id}`);

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - now;
        this.logger.log(`Finished: ${className}.${methodName}, user: ${from?.id} - ${elapsed}ms`);
      }),
    );
  }
}
