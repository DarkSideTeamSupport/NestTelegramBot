import { Logger } from '@nestjs/common';

import { Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { CouponService } from '@coupon/coupon.service';
import {
  CouponAlreadyUsedException,
  CouponLimitExceededException,
  CouponNotFoundException,
} from '@coupon/exceptions';

import { CANCEL_KEYBOARD, TO_MAIN_MENU } from './wizard.keyboard';
import {
  COUPON_ACTIVATED_SUCCESS,
  COUPON_ALREADY_USED_MESSAGE,
  COUPON_CODE_INPUT_MESSAGE,
  COUPON_LIMIT_EXCEEDED_MESSAGE,
  COUPON_NOT_FOUND_MESSAGE,
} from './wizard.messages';

export const COUPON_ACTIVATE_WIZARD = 'coupon_activate_wizard';

@Wizard(COUPON_ACTIVATE_WIZARD)
export class CouponActivateWizard {
  private readonly logger = new Logger(CouponActivateWizard.name);

  constructor(private readonly couponService: CouponService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(COUPON_CODE_INPUT_MESSAGE, CANCEL_KEYBOARD);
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
        COUPON_ACTIVATED_SUCCESS(amount),
        TO_MAIN_MENU,
      );
    } catch (error) {
      if (error instanceof CouponNotFoundException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          COUPON_NOT_FOUND_MESSAGE,
          TO_MAIN_MENU,
        );
        return;
      }

      if (error instanceof CouponAlreadyUsedException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          COUPON_ALREADY_USED_MESSAGE,
          TO_MAIN_MENU,
        );
        return;
      }

      if (error instanceof CouponLimitExceededException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          COUPON_LIMIT_EXCEEDED_MESSAGE,
          TO_MAIN_MENU,
        );

        return;
      }

      this.logger.error(error);
    }
  }
}
