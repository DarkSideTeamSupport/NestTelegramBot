import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { SUBCATEGORIES_MENU } from '../admin.keyboard';
import { SUBCATEGORIES_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const SUBCATEGORY_CREATE_WIZARD = 'subcategory_create_wizard';

@Wizard(SUBCATEGORY_CREATE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class SubcategoryCreateWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onCategorySelect(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.SUBCATEGORY_NAME_INPUT_MESSAGE, keyboard.CANCEL_KEYBOARD);
  }

  @On('text')
  @WizardStep(2)
  async onSubcategoryName(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    const categoryId = ctx.wizard.state['categoryId'] as number;
    const category = await this.productService.getCategoryById(categoryId);

    await this.productService.createSubcategory({
      name: text,
      categoryId,
    });

    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${messages.SUBCATEGORY_CREATED_SUCCESS(text)}\n\n${SUBCATEGORIES_MENU_MESSAGE(category.name)}`,
      SUBCATEGORIES_MENU(subcategories, categoryId),
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const categoryId = ctx.wizard.state['categoryId'] as number;
    const category = await this.productService.getCategoryById(categoryId);
    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    await ctx.scene.leave();
    await ctx.editMessageText(
      SUBCATEGORIES_MENU_MESSAGE(category.name),
      SUBCATEGORIES_MENU(subcategories, categoryId),
    );
  }
}
