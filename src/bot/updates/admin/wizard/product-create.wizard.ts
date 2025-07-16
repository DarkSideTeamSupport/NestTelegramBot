import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { PRODUCTS_MENU } from '../admin.keyboard';
import { PRODUCTS_MENU_MESSAGE } from '../admin.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const PRODUCT_CREATE_WIZARD = 'product_create_wizard';

@Wizard(PRODUCT_CREATE_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class ProductCreateWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.PRODUCT_NAME_INPUT_MESSAGE, keyboard.CANCEL_KEYBOARD);
  }

  @WizardStep(2)
  async onProductName(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    ctx.wizard.state['product_name'] = text;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      messages.PRODUCT_DESCRIPTION_INPUT_MESSAGE,
      keyboard.CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(3)
  async onProductDescription(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();

    ctx.wizard.state['product_description'] = text;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      messages.PRODUCT_PRICE_INPUT_MESSAGE,
      keyboard.CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(4)
  async onProductPrice(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    const price = parseInt(text);

    if (isNaN(price)) {
      return;
    }

    const name = ctx.wizard.state['product_name'] as string;
    const description = ctx.wizard.state['product_description'] as string;
    const subcategoryId = ctx.wizard.state['subcategoryId'] as number;

    await this.productService.createProduct({
      name,
      description,
      price,
      subcategoryId,
    });

    const subcategory = await this.productService.getSubcategoryById(subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(subcategoryId, 1);

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${messages.PRODUCT_CREATED_SUCCESS(name)}\n\n${PRODUCTS_MENU_MESSAGE(subcategory.name)}`,
      PRODUCTS_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategoryId,
        1,
        productsPagination.hasMore,
      ),
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const subcategoryId = ctx.wizard.state['subcategoryId'] as number;

    const subcategory = await this.productService.getSubcategoryById(subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(subcategoryId, 1);

    await ctx.scene.leave();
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
