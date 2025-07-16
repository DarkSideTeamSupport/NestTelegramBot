import { Logger, UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Message, On, Wizard, WizardStep } from 'nestjs-telegraf';
import { WizardContext } from 'telegraf/typings/scenes';

import { InsufficientBalanceException } from '@user/exceptions';

import { InsufficientStockException } from '@product/exceptions';
import { ProductService } from '@product/product.service';

import { OrderService } from '@order/order.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';

import { BUY_PRODUCT_MENU } from '../user.keyboard';
import { PRODUCT_MESSAGE } from '../user.messages';
import * as keyboard from './wizard.keyboard';
import * as messages from './wizard.messages';

export const PRODUCT_ORDER_WIZARD = 'product_order_wizard';

@Wizard(PRODUCT_ORDER_WIZARD)
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class ProductOrderWizard {
  private readonly logger = new Logger(ProductOrderWizard.name);

  constructor(
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  @WizardStep(1)
  async onSceneEnter(@Ctx() ctx: WizardContext) {
    ctx.wizard.state['source_message_id'] = ctx.callbackQuery!.message!.message_id;
    ctx.wizard.next();

    await ctx.editMessageText(messages.ENTER_PRODUCT_QUANTITY_MESSAGE, keyboard.CANCEL_KEYBOARD);
  }

  @On('text')
  @WizardStep(2)
  async onProductQuantity(@Ctx() ctx: WizardContext, @Message('text') text: string) {
    await ctx.deleteMessage();
    const quantity = parseInt(text);

    if (isNaN(quantity) || quantity <= 0) {
      return;
    }

    ctx.wizard.state['quantity'] = quantity;
    ctx.wizard.next();

    const productId = ctx.wizard.state['productId'] as number;
    const sourceMessageId = ctx.wizard.state['source_message_id'] as number;

    const product = await this.productService.getProductById(productId);

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      sourceMessageId,
      undefined,
      messages.CONFIRM_PRODUCT_ORDER_MESSAGE(product.name, quantity, product.price),
      keyboard.CONFIRM_KEYBOARD,
    );
  }

  @Action(keyboard.WIZARD_CONFIRM_ACTION)
  @WizardStep(3)
  async onProductPrice(@Ctx() ctx: WizardContext) {
    const quantity = ctx.wizard.state['quantity'] as number;
    const productId = ctx.wizard.state['productId'] as number;
    const sourceMessageId = ctx.wizard.state['source_message_id'] as number;

    try {
      const order = await this.orderService.createOrder({
        userId: ctx.from!.id,
        productId: productId,
        quantity,
      });

      await ctx.scene.leave();
      await ctx.telegram.deleteMessage(ctx.chat!.id, sourceMessageId);
      await ctx.telegram.sendMessage(
        ctx.chat!.id,
        messages.ORDER_CREATED_MESSAGE(order.productName, order.total, order.productContent),
        keyboard.TO_MAIN_MENU,
      );
    } catch (error) {
      if (error instanceof InsufficientBalanceException) {
        await ctx.scene.leave();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          sourceMessageId,
          undefined,
          messages.INSUFFICIENT_BALANCE_MESSAGE,
          keyboard.TO_PROFILE_MENU,
        );

        return;
      }

      if (error instanceof InsufficientStockException) {
        const productId = ctx.wizard.state['productId'] as number;
        const availableItemsCount = await this.productService.getAvailableItemsCount(productId);

        ctx.wizard.back();
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          sourceMessageId,
          undefined,
          `${messages.INSUFFICIENT_STOCK_MESSAGE(availableItemsCount)}\n\n${messages.ENTER_PRODUCT_QUANTITY_MESSAGE}`,
          keyboard.CANCEL_KEYBOARD,
        );

        return;
      }

      this.logger.error(error);
    }
  }

  @Action(keyboard.WIZARD_CANCEL_ACTION)
  async onCancel(@Ctx() ctx: WizardContext) {
    const productId = ctx.wizard.state['productId'] as number;

    const product = await this.productService.getProductById(productId);
    const availableItemsCount = await this.productService.getAvailableItemsCount(productId);

    await ctx.scene.leave();
    await ctx.editMessageText(
      PRODUCT_MESSAGE(product, availableItemsCount),
      BUY_PRODUCT_MENU(productId, product.subcategoryId, 1),
    );
  }
}
