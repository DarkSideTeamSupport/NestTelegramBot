import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Start, Update } from 'nestjs-telegraf';

import { ProductService } from '@product/product.service';

import { OrderService } from '@order/order.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';
import { PrivateContext } from '@bot/common/interfaces';

import * as keyboard from './user.keyboard';
import * as message from './user.messages';
import { COUPON_ACTIVATE_WIZARD, DEPOSIT_WIZARD, PRODUCT_ORDER_WIZARD } from './wizard';

@Update()
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class UserUpdate {
  constructor(
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  @Start()
  async onStart(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.reply(message.MAIN_MENU_MESSAGE, keyboard.MAIN_MENU(ctx.user.isAdmin));
  }

  @Action(keyboard.MAIN_MENU_ACTION)
  async onMainMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(message.MAIN_MENU_MESSAGE, keyboard.MAIN_MENU(ctx.user.isAdmin));
  }

  @Action(keyboard.PROFILE_ACTION)
  async onProfile(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(
      message.PROFILE_MESSAGE(ctx.from.id, ctx.user.balance, ctx.user.createdDate),
      keyboard.PROFILE_MENU,
    );
  }

  @Action(keyboard.BUY_ACTION)
  async onBuy(@Ctx() ctx: PrivateContext): Promise<void> {
    const categories = await this.productService.getAllCategories();

    if (categories.length === 0) {
      await ctx.editMessageText(message.NO_CATEGORIES_ALERT, keyboard.TO_MAIN_MENU);
      return;
    }

    await ctx.editMessageText(
      message.SELECT_CATEGORY_MESSAGE,
      keyboard.BUY_CATEGORY_SELECT_MENU(categories),
    );
  }

  @Action(new RegExp(`^${keyboard.SELECT_BUY_CATEGORY_ACTION} (\\d+)$`))
  async onSelectBuyCategory(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const categoryId = parseInt(args[0]);

    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    if (subcategories.length === 0) {
      await ctx.editMessageText(message.NO_SUBCATEGORIES_ALERT, keyboard.TO_MAIN_MENU);
      return;
    }

    await ctx.editMessageText(
      message.SELECT_SUBCATEGORY_MESSAGE,
      keyboard.BUY_SUBCATEGORY_SELECT_MENU(subcategories, 1),
    );
  }

  @Action(new RegExp(`^${keyboard.SELECT_BUY_SUBCATEGORY_ACTION} (\\d+) (\\d+)$`))
  async onSelectBuySubcategory(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const subcategoryId = parseInt(args[0]);
    const page = parseInt(args[1]);

    const subcategory = await this.productService.getSubcategoryById(subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(
      subcategoryId,
      page,
    );

    if (productsPagination.products.length === 0) {
      await ctx.editMessageText(message.NO_PRODUCTS_ALERT, keyboard.TO_BUY_MENU);
      return;
    }

    await ctx.editMessageText(
      message.SELECT_PRODUCT_MESSAGE,
      keyboard.BUY_PRODUCT_SELECT_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategory.id,
        page,
        productsPagination.hasMore,
      ),
    );
  }

  @Action(new RegExp(`^${keyboard.SELECT_BUY_PRODUCT_ACTION} (\\d+)$`))
  async onSelectBuyProduct(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    const product = await this.productService.getProductById(productId);
    const availableItemsCount = await this.productService.getAvailableItemsCount(productId);

    await ctx.editMessageText(
      message.PRODUCT_MESSAGE(product, availableItemsCount),
      keyboard.BUY_PRODUCT_MENU(productId, product.subcategoryId, 1),
    );
  }

  @Action(new RegExp(`^${keyboard.BUY_PRODUCT_ACTION} (\\d+)$`))
  async onBuyProduct(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    await ctx.scene.enter(PRODUCT_ORDER_WIZARD, {
      productId,
    });
  }

  @Action(keyboard.ACTIVATE_COUPON_ACTION)
  async onActivateCoupon(@Ctx() ctx: PrivateContext) {
    await ctx.scene.enter(COUPON_ACTIVATE_WIZARD);
  }

  @Action(new RegExp(`^${keyboard.ORDER_HISTORY_ACTION} (\\d+)$`))
  async onOrderHistory(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const page = parseInt(args[0]);

    const orders = await this.orderService.getUserOrders(ctx.from.id, 1, 10);
    const orderStats = await this.orderService.getUserOrderStats(ctx.from.id);

    await ctx.editMessageText(
      message.ORDER_HISTORY_MESSAGE(orderStats.totalOrders, orderStats.totalSpent),
      keyboard.ORDER_HISTORY_MENU(orders.orders, page, orders.hasMore),
    );
  }

  @Action(new RegExp(`^${keyboard.VIEW_ORDER_ACTION} (\\d+)$`))
  async onViewOrder(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const orderId = parseInt(args[0]);

    const order = await this.orderService.getOrderById(orderId);
    await ctx.editMessageText(message.ORDER_MESSAGE(order), keyboard.ORDER_MENU);
  }

  @Action(keyboard.DEPOSIT_ACTION)
  async onDeposit(@Ctx() ctx: PrivateContext) {
    await ctx.scene.enter(DEPOSIT_WIZARD);
  }
}
