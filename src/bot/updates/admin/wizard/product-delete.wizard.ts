import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { PRODUCTS_MENU, PRODUCT_MENU } from '../admin.keyboard';
import { PRODUCTS_MENU_MESSAGE, PRODUCT_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const PRODUCT_DELETE_WIZARD = 'product_delete_wizard';

@Wizard(PRODUCT_DELETE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class ProductDeleteWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.PRODUCT_DELETE_MESSAGE, keyboard.CONRIFM_MENU);
  }

  @Action('Confirm')
  @WizardStep(2)
  async onConfirm(@Ctx() ctx: WizardContext) {
    const productId = ctx.wizard.state['productId'] as number;
    const product = await this.productService.getProductById(productId);

    await this.productService.deleteProduct(productId);

    const subcategory = await this.productService.getSubcategoryById(product.subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(
      subcategory.id,
      1,
    );

    await ctx.editMessageText(
      PRODUCTS_MENU_MESSAGE(subcategory.name),
      PRODUCTS_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategory.id,
        1,
        productsPagination.hasMore,
      ),
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const productId = ctx.wizard.state['productId'] as number;

    const product = await this.productService.getProductById(productId);
    const quantity = await this.productService.getAvailableItemsCount(productId);

    await ctx.editMessageText(
      PRODUCT_MENU_MESSAGE(product, quantity),
      PRODUCT_MENU(productId, product.subcategoryId),
    );
  }
}
