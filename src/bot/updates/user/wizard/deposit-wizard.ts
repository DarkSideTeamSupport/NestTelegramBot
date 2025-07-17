import { Logger, UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { UserService } from '@user/user.service';

import { DepositMethod } from '@deposit/deposit.entity';
import { DepositService } from '@deposit/deposit.service';
import * as paymentExceptions from '@deposit/exceptions';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { PROFILE_MENU } from '../user.keyboard';
import { PROFILE_MESSAGE } from '../user.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const DEPOSIT_WIZARD = 'deposit_wizard';

function isDepositMethod(val: string): val is DepositMethod {
  return Object.values(DepositMethod).includes(val as DepositMethod);
}

@Wizard(DEPOSIT_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class DepositWizard {
  private readonly logger = new Logger(DepositWizard.name);

  constructor(
    private readonly userService: UserService,
    private readonly depositService: DepositService,
  ) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.DEPOSIT_MESSAGE, keyboard.DEPOSIT_KEYBOARD);
  }

  @Action(new RegExp(`^${keyboard.DEPOSIT_AMOUNT_ACTION} .*$`))
  @WizardStep(2)
  async onCustomDeposit(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);

    const amountStr = args[0];
    const amount = parseInt(amountStr);

    ctx.wizard.state['amount'] = amount;
    ctx.wizard.next();

    await ctx.editMessageText(
      messages.DEPOSIT_SELECT_METHOD_MESSAGE,
      keyboard.DEPOSIT_METHOD_KEYBOARD(Object.values(DepositMethod)),
    );
  }

  @On('text')
  @WizardStep(2)
  async onCustomDepositAmount(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    const amount = parseInt(text);

    if (isNaN(amount) || amount <= 0) {
      return;
    }

    const sourceMessageId = ctx.wizard.state['source_message_id'] as number;

    ctx.wizard.state['amount'] = amount;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      sourceMessageId,
      undefined,
      messages.DEPOSIT_SELECT_METHOD_MESSAGE,
      keyboard.DEPOSIT_METHOD_KEYBOARD(Object.values(DepositMethod)),
    );
  }

  @Action(new RegExp(`^${keyboard.DEPOSIT_METHOD_ACTION} .*$`))
  @WizardStep(4)
  async onDepositMethod(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const method = args[0];

    if (!isDepositMethod(method)) {
      return;
    }

    const amount = ctx.wizard.state['amount'] as number;

    const deposit = await this.depositService.createDeposit({
      userId: ctx.from!.id,
      amount: amount,
      method,
    });

    ctx.wizard.next();
    await ctx.editMessageText(
      messages.DEPOSIT_CHECK_MESSAGE(deposit.id, deposit.method, deposit.amount),
      keyboard.DEPOSIT_CHECK_KEYBOARD(deposit.id, deposit.paymentUrl),
    );
  }

  @Action(new RegExp(`^${keyboard.DEPOSIT_CHECK_ACTION} .*$`))
  @WizardStep(5)
  async onDepositCheck(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const depositId = parseInt(args[0]);

    try {
      const deposit = await this.depositService.confirmDeposit(depositId);

      await ctx.scene.leave();
      await ctx.editMessageText(
        messages.DEPOSIT_SUCCESS_MESSAGE(deposit.amount),
        keyboard.TO_PROFILE_MENU,
      );
    } catch (error) {
      if (error instanceof paymentExceptions.NotFoundException) {
        await ctx.scene.leave();
        await ctx.editMessageText(messages.DEPOSIT_NOT_FOUND_MESSAGE, keyboard.TO_PROFILE_MENU);
        return;
      }

      if (error instanceof paymentExceptions.AlreadyConfirmedException) {
        await ctx.scene.leave();
        await ctx.editMessageText(
          messages.DEPOSIT_ALREADY_CONFIRMED_MESSAGE,
          keyboard.TO_PROFILE_MENU,
        );
        return;
      }

      if (error instanceof paymentExceptions.NotPaidException) {
        await ctx.answerCbQuery();
        return;
      }

      this.logger.error(error);
    }
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const user = await this.userService.findByChatId(ctx.from!.id);

    await ctx.scene.leave();
    await ctx.editMessageText(
      PROFILE_MESSAGE(ctx.from!.id, user!.balance, user!.createdDate),
      PROFILE_MENU,
    );
  }
}
