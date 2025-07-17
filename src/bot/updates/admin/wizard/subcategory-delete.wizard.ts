import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { PRODUCTS_MENU, SUBCATEGORIES_MENU } from '../admin.keyboard';
import { PRODUCTS_MENU_MESSAGE, SUBCATEGORIES_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const SUBCATEGORY_DELETE_WIZARD = 'subcategory_delete_wizard';

@Wizard(SUBCATEGORY_DELETE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class SubcategoryDeleteWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.SUBCATEGORY_DELETE_MESSAGE, keyboard.CONRIFM_MENU);
  }

  @Action('Confirm')
  @WizardStep(2)
  async onConfirm(@Ctx() ctx: WizardContext) {
    const subcategoryId = ctx.wizard.state['subcategoryId'] as number;
    const subcategory = await this.productService.getSubcategoryById(subcategoryId);

    const categoryId = subcategory.categoryId;
    const category = await this.productService.getCategoryById(categoryId);

    await this.productService.deleteSubcategory(subcategoryId);
    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    await ctx.scene.leave();
    await ctx.editMessageText(
      SUBCATEGORIES_MENU_MESSAGE(category.name),
      SUBCATEGORIES_MENU(subcategories, categoryId),
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const subcategoryId = ctx.wizard.state['subcategoryId'] as number;

    const subcategory = await this.productService.getSubcategoryById(subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(subcategoryId, 1);

    await ctx.editMessageText(
      PRODUCTS_MENU_MESSAGE(subcategory.name),
      PRODUCTS_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategoryId,
        1,
        productsPagination.hasMore,
      ),
    );
  }
}
