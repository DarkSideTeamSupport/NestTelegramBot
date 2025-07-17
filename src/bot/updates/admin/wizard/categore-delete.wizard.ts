import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { CATEGORIES_MENU, SUBCATEGORIES_MENU } from '../admin.keyboard';
import { CATEGORIES_MENU_MESSAGE, SUBCATEGORIES_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const CATEGORY_DELETE_WIZARD = 'category_delete_wizard';

@Wizard(CATEGORY_DELETE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class CategoryDeleteWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.CATEGORY_DELETE_MESSAGE, keyboard.CONRIFM_MENU);
  }

  @Action('Confirm')
  @WizardStep(2)
  async onConfirm(@Ctx() ctx: WizardContext) {
    const categoryId = ctx.wizard.state['categoryId'] as number;
    await this.productService.deleteCategory(categoryId);

    const categories = await this.productService.getAllCategories();

    await ctx.scene.leave();
    await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU(categories));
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
