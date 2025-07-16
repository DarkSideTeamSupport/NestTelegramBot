import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { CATEGORIES_MENU, PRODUCTS_MENU, SUBCATEGORIES_MENU } from '../admin.keyboard';
import {
  CATEGORIES_MENU_MESSAGE,
  PRODUCTS_MENU_MESSAGE,
  SUBCATEGORIES_MENU_MESSAGE,
} from '../admin.messages';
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
    const categories = await this.productService.getAllCategories();

    if (categories.length === 0) {
      await ctx.scene.leave();

      await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU);
      await ctx.answerCbQuery(messages.NO_CATEGORIES_ALERT, {
        show_alert: true,
      });

      return;
    }

    ctx.wizard.next();
    await ctx.editMessageText(
      messages.SELECT_MAIN_CATEGORY_MESSAGE,
      keyboard.CATEGORY_SELECT_MENU(categories),
    );
  }

  @Action(new RegExp(`^${keyboard.SELECT_CATEGORY_ACTION} (\\d+)$`))
  @WizardStep(2)
  async onCategorySelect(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const categoryId = parseInt(ctx.callbackQuery.data.split(' ')[1]);
    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    if (subcategories.length === 0) {
      await ctx.scene.leave();

      await ctx.editMessageText(SUBCATEGORIES_MENU_MESSAGE, SUBCATEGORIES_MENU);
      await ctx.answerCbQuery(messages.NO_SUBCATEGORIES_ALERT, {
        show_alert: true,
      });
    }

    ctx.wizard.state['source_message_id'] = ctx.callbackQuery.message?.message_id;
    ctx.wizard.state['selected_category_id'] = categoryId;
    ctx.wizard.next();

    await ctx.editMessageText(
      messages.SELECT_SUBCATEGORY_MESSAGE,
      keyboard.SUBCATEGORY_SELECY_MENU(subcategories),
    );
  }

  @Action(new RegExp(`^${keyboard.SELECT_SUBCATEGORY_ACTION} (\\d+)$`))
  @WizardStep(3)
  async onSubcategorySelect(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const subcategoryId = parseInt(ctx.callbackQuery.data.split(' ')[1]);

    ctx.wizard.state['selected_subcategory_id'] = subcategoryId;
    ctx.wizard.next();

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      messages.PRODUCT_NAME_INPUT_MESSAGE,
      keyboard.CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(4)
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
  @WizardStep(5)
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
  @WizardStep(6)
  async onProductPrice(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    const productPrice = parseInt(text);
    const productName = ctx.wizard.state['product_name'] as string;

    if (isNaN(productPrice)) {
      return;
    }

    await this.productService.createProduct({
      name: productName,
      description: ctx.wizard.state['product_description'] as string,
      price: productPrice,
      subcategoryId: ctx.wizard.state['selected_subcategory_id'] as number,
    });

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${messages.PRODUCT_CREATED_SUCCESS(productName)}\n\n${PRODUCTS_MENU_MESSAGE}`,
      PRODUCTS_MENU,
    );
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    await ctx.scene.leave();
    await ctx.editMessageText(PRODUCTS_MENU_MESSAGE, PRODUCTS_MENU);
  }
}
