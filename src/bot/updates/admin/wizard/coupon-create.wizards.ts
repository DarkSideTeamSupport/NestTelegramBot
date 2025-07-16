import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { CouponService } from '@coupon/coupon.service';

import { ADMIN_MENU } from '../admin.keyboard';
import { ADMIN_MENU_MESSAGE } from '../admin.messages';
import { CANCEL_KEYBOARD, WIZARD_CANCEL_ACTION } from './wizard.keyboard';
import {
  COUPON_ALREADY_EXISTS_MESSAGE,
  COUPON_AMOUNT_INPUT_MESSAGE,
  COUPON_CODE_INPUT_MESSAGE,
  COUPON_CREATED_SUCCESS,
  COUPON_MAX_USES_INPUT_MESSAGE,
} from './wizard.messages';

export const COUPON_CREATE_WIZARD = 'coupon_create_wizard';

@Wizard(COUPON_CREATE_WIZARD)
export class CouponCreateWizard {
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

    const coupon = await this.couponService.findCouponByCode(text);

    if (coupon) {
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        ctx.wizard.state['source_message_id'] as number,
        undefined,
        `${COUPON_ALREADY_EXISTS_MESSAGE} \n\n ${COUPON_CODE_INPUT_MESSAGE}`,
        CANCEL_KEYBOARD,
      );
      return;
    }

    ctx.wizard.state['coupon_code'] = text;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      COUPON_AMOUNT_INPUT_MESSAGE,
      CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(3)
  async onProductDescription(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    const couponAmount = parseInt(text);
    if (isNaN(couponAmount)) {
      return;
    }

    ctx.wizard.state['coupon_amount'] = couponAmount;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      COUPON_MAX_USES_INPUT_MESSAGE,
      CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(4)
  async onCouponMaxUses(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    const couponCode = ctx.wizard.state['coupon_code'] as string;
    const couponAmount = parseInt(ctx.wizard.state['coupon_amount'] as string);
    const couponMaxUses = parseInt(text);

    if (isNaN(couponMaxUses)) {
      return;
    }

    const sourceMessageId = ctx.wizard.state['source_message_id'] as number;

    await this.couponService.createCoupon({
      code: couponCode,
      amount: couponAmount,
      maxUses: couponMaxUses,
    });

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      sourceMessageId,
      undefined,
      `${COUPON_CREATED_SUCCESS(couponCode, couponAmount, couponMaxUses)}\n\n${ADMIN_MENU_MESSAGE}`,
      ADMIN_MENU,
    );
  }

  @Action(WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    await ctx.scene.leave();
    await ctx.editMessageText(ADMIN_MENU_MESSAGE, ADMIN_MENU);
  }
}
