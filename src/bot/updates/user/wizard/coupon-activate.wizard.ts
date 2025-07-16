import { Logger, UseFilters, UseInterceptors } from '@nestjs/common';

import { Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { CouponService } from '@coupon/coupon.service';
import {
  CouponAlreadyUsedException,
  CouponLimitExceededException,
  CouponNotFoundException,
} from '@coupon/exceptions';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const COUPON_ACTIVATE_WIZARD = 'coupon_activate_wizard';

@Wizard(COUPON_ACTIVATE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class CouponActivateWizard {
  private readonly logger = new Logger(CouponActivateWizard.name);

  constructor(private readonly couponService: CouponService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.COUPON_CODE_INPUT_MESSAGE, keyboard.CANCEL_KEYBOARD);
  }

  @On('text')
  @WizardStep(2)
  async onCouponCode(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    try {
      const amount = await this.couponService.activateCoupon({
        code: text,
        userId: ctx.from!.id,
      });

      await ctx.scene.leave();
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        ctx.wizard.state['source_message_id'] as number,
        undefined,
        messages.COUPON_ACTIVATED_SUCCESS(amount),
        keyboard.TO_MAIN_MENU,
      );
    } catch (error) {
      if (error instanceof CouponNotFoundException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          messages.COUPON_NOT_FOUND_MESSAGE,
          keyboard.TO_MAIN_MENU,
        );
        return;
      }

      if (error instanceof CouponAlreadyUsedException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          messages.COUPON_ALREADY_USED_MESSAGE,
          keyboard.TO_MAIN_MENU,
        );
        return;
      }

      if (error instanceof CouponLimitExceededException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          messages.COUPON_LIMIT_EXCEEDED_MESSAGE,
          keyboard.TO_MAIN_MENU,
        );

        return;
      }

      this.logger.error(error);
    }
  }
}
