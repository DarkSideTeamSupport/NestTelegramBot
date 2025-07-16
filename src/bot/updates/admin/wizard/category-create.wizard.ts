import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductService } from '@product/product.service';

import { CATEGORIES_MENU } from '../admin.keyboard';
import { CATEGORIES_MENU_MESSAGE } from '../admin.messages';
import { CANCEL_KEYBOARD, WIZARD_CANCEL_ACTION } from './wizard.keyboard';
import { CATEGORY_CREATED_SUCCESS, CATEGORY_NAME_INPUT_MESSAGE } from './wizard.messages';

export const CATEGORY_CREATE_WIZARD = 'category_create_wizard';

@Wizard(CATEGORY_CREATE_WIZARD)
export class CategoryCreateWizard {
  constructor(private readonly productService: ProductService) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(CATEGORY_NAME_INPUT_MESSAGE, CANCEL_KEYBOARD);
  }

  @On('text')
  @WizardStep(2)
  async onCategoryName(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    await this.productService.createCategory({
      name: text,
    });

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${CATEGORY_CREATED_SUCCESS(text)} \n\n ${CATEGORIES_MENU_MESSAGE}`,
      CATEGORIES_MENU,
    );
  }

  @Action(WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    await ctx.scene.leave();
    await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU);
  }
}
