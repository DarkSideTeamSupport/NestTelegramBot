import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { CATEGORIES_MENU, PRODUCTS_MENU, SUBCATEGORIES_MENU } from '../admin.keyboard';
import {
  CATEGORIES_MENU_MESSAGE,
  PRODUCTS_MENU_MESSAGE,
  SUBCATEGORIES_MENU_MESSAGE,
} from '../admin.messages';
import {
  CANCEL_KEYBOARD,
  WIZARD_CANCEL_ACTION,
  SELECT_CATEGORY_ACTION,
  SELECT_SUBCATEGORY_ACTION,
  createCategorySelectionKeyboard,
  createSubcategorySelectionKeyboard,
} from './wizard.keyboard';
import {
  NO_CATEGORIES_ALERT,
  NO_SUBCATEGORIES_ALERT,
  PRODUCT_CREATED_SUCCESS,
  PRODUCT_DESCRIPTION_INPUT_MESSAGE,
  PRODUCT_NAME_INPUT_MESSAGE,
  PRODUCT_PRICE_INPUT_MESSAGE,
  SELECT_MAIN_CATEGORY_MESSAGE,
  SELECT_SUBCATEGORY_MESSAGE,
} from './wizard.messages';

export const PRODUCT_CREATE_WIZARD = 'product_create_wizard';

@Wizard(PRODUCT_CREATE_WIZARD)
export class ProductCreateWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    const categories = await this.productService.getAllCategories();

    if (categories.length === 0) {
      await ctx.scene.leave();

      await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU);
      await ctx.answerCbQuery(NO_CATEGORIES_ALERT, {
        show_alert: true,
      });

      return;
    }

    ctx.wizard.next();
    await ctx.editMessageText(
      SELECT_MAIN_CATEGORY_MESSAGE,
      createCategorySelectionKeyboard(categories),
    );
  }

  @Action(new RegExp(`^${SELECT_CATEGORY_ACTION} (\\d+)$`))
  @WizardStep(2)
  async onCategorySelect(@Ctx() ctx: WizardContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const categoryId = parseInt(ctx.callbackQuery.data.split(' ')[1]);
    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    if (subcategories.length === 0) {
      await ctx.scene.leave();

      await ctx.editMessageText(SUBCATEGORIES_MENU_MESSAGE, SUBCATEGORIES_MENU);
      await ctx.answerCbQuery(NO_SUBCATEGORIES_ALERT, {
        show_alert: true,
      });
    }

    ctx.wizard.state['source_message_id'] = ctx.callbackQuery.message?.message_id;
    ctx.wizard.state['selected_category_id'] = categoryId;
    ctx.wizard.next();

    await ctx.editMessageText(
      SELECT_SUBCATEGORY_MESSAGE,
      createSubcategorySelectionKeyboard(subcategories),
    );
  }

  @Action(new RegExp(`^${SELECT_SUBCATEGORY_ACTION} (\\d+)$`))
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
      PRODUCT_NAME_INPUT_MESSAGE,
      CANCEL_KEYBOARD,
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
      PRODUCT_DESCRIPTION_INPUT_MESSAGE,
      CANCEL_KEYBOARD,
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
      PRODUCT_PRICE_INPUT_MESSAGE,
      CANCEL_KEYBOARD,
    );
  }

  @On('text')
  @WizardStep(6)
  async onProductPrice(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    const productPrice = parseInt(text);

    if (isNaN(productPrice)) {
      return;
    }

    await this.productService.createProduct({
      name: ctx.wizard.state['product_name'] as string,
      description: ctx.wizard.state['product_description'] as string,
      price: productPrice,
      subcategoryId: ctx.wizard.state['selected_subcategory_id'] as number,
    });

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${PRODUCT_CREATED_SUCCESS(ctx.wizard.state['product_name'] as string)} \n\n ${PRODUCTS_MENU_MESSAGE}`,
      PRODUCTS_MENU,
    );
  }

  @Action(WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    await ctx.scene.leave();
    await ctx.editMessageText(PRODUCTS_MENU_MESSAGE, PRODUCTS_MENU);
  }
}
