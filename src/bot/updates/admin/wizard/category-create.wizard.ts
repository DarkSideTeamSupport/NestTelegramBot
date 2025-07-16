import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { CATEGORIES_MENU } from '../admin.keyboard';
import { CATEGORIES_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const CATEGORY_CREATE_WIZARD = 'category_create_wizard';

@Wizard(CATEGORY_CREATE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class CategoryCreateWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.CATEGORY_NAME_INPUT_MESSAGE, keyboard.CANCEL_KEYBOARD);
  }

  @On('text')
  @WizardStep(2)
  async onCategoryName(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    await this.productService.createCategory({
      name: text,
    });

    const categories = await this.productService.getAllCategories();

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${messages.CATEGORY_CREATED_SUCCESS(text)} \n\n ${CATEGORIES_MENU_MESSAGE}`,
      CATEGORIES_MENU(categories),
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const categories = await this.productService.getAllCategories();

    await ctx.scene.leave();
    await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU(categories));
  }
}
