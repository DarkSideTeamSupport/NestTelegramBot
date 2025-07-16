import { HttpService } from '@nestjs/axios';
import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { firstValueFrom } from 'rxjs';
import { Document } from 'telegraf/typings/core/types/typegram';
import { WizardContext } from 'telegraf/typings/scenes';

import { ProductNotFoundException } from '@product/exceptions';
import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { ADMIN_MENU, CATEGORIES_MENU } from '../admin.keyboard';
import { ADMIN_MENU_MESSAGE, CATEGORIES_MENU_MESSAGE } from '../admin.messages';
import { CANCEL_KEYBOARD, WIZARD_CANCEL_ACTION } from './wizard.keyboard';
import {
  PRODUCTS_NOT_FOUND_ERROR,
  PRODUCT_ITEMS_UPLOADED_SUCCESS,
  UPLOAD_PRODUCTS_FILE_MESSAGE,
} from './wizard.messages';

export const PRODUCT_UPLOAD_WIZARD = 'product_upload_wizard';

@Wizard(PRODUCT_UPLOAD_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class ProductUploadWizard {
  constructor(
    private readonly productService: ProductService,
    private readonly httpService: HttpService,
  ) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(UPLOAD_PRODUCTS_FILE_MESSAGE, CANCEL_KEYBOARD);
  }

  @On('document')
  @WizardStep(2)
  async onProductsUpload(@Ctx() ctx: WizardContext, @Message('document') document: Document) {
    await ctx.deleteMessage();

    const url = await ctx.telegram.getFileLink(document.file_id);
    const response = await firstValueFrom(
      this.httpService.get<string>(url.href, { responseType: 'text' }),
    );

    const fileLines = response.data.trim().split('\n');

    const productItems = fileLines.map((line) => {
      const [id, content] = line.split(';');
      return {
        productId: parseInt(id),
        content: content,
      };
    });

    try {
      await this.productService.addProductItems(productItems);
    } catch (error) {
      if (error instanceof ProductNotFoundException) {
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          ctx.wizard.state['source_message_id'] as number,
          undefined,
          PRODUCTS_NOT_FOUND_ERROR,
          CANCEL_KEYBOARD,
        );
        return;
      }
    }

    await ctx.scene.leave();
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      ctx.wizard.state['source_message_id'] as number,
      undefined,
      `${PRODUCT_ITEMS_UPLOADED_SUCCESS} \n\n ${ADMIN_MENU_MESSAGE}`,
      ADMIN_MENU,
    );
  }

  @Action(WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    await ctx.scene.leave();
    await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU);
  }
}
