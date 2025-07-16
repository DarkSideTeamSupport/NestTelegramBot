import { UseFilters, UseInterceptors } from '@nestjs/common';

import { Action, Ctx, Start, Update } from 'nestjs-telegraf';

import { ProductService } from '@product/product.service';

import { OrderService } from '@order/order.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';
import { PrivateContext } from '@bot/common/interfaces';

import {
  ACTIVATE_COUPON_ACTION,
  BUY_ACTION,
  BUY_CATEGORY_SELECT_MENU,
  BUY_PRODUCT_ACTION,
  BUY_PRODUCT_MENU,
  BUY_PRODUCT_SELECT_MENU,
  BUY_SUBCATEGORY_SELECT_MENU,
  MAIN_MENU,
  MAIN_MENU_ACTION,
  ORDER_HISTORY_ACTION,
  ORDER_HISTORY_MENU,
  ORDER_MENU,
  PROFILE_ACTION,
  PROFILE_MENU,
  SELECT_BUY_CATEGORY_ACTION,
  SELECT_BUY_PRODUCT_ACTION,
  SELECT_BUY_SUBCATEGORY_ACTION,
  TO_BUY_MENU,
  TO_MAIN_MENU,
  VIEW_ORDER_ACTION,
} from './user.keyboard';
import {
  MAIN_MENU_MESSAGE,
  NO_CATEGORIES_ALERT,
  NO_PRODUCTS_ALERT,
  NO_SUBCATEGORIES_ALERT,
  ORDER_HISTORY_MESSAGE,
  ORDER_MESSAGE,
  PRODUCT_MESSAGE,
  PROFILE_MESSAGE,
  SELECT_CATEGORY_MESSAGE,
  SELECT_PRODUCT_MESSAGE,
  SELECT_SUBCATEGORY_MESSAGE,
} from './user.messages';
import { COUPON_ACTIVATE_WIZARD } from './wizard';
import { PRODUCT_ORDER_WIZARD } from './wizard/product-order.wizard';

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
    await ctx.reply(MAIN_MENU_MESSAGE, MAIN_MENU(ctx.user.isAdmin));
  }

  @Action(MAIN_MENU_ACTION)
  async onMainMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(MAIN_MENU_MESSAGE, MAIN_MENU(ctx.user.isAdmin));
  }

  @Action(PROFILE_ACTION)
  async onProfile(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(
      PROFILE_MESSAGE(ctx.from.id, ctx.user.balance, ctx.user.createdDate),
      PROFILE_MENU,
    );
  }

  @Action(BUY_ACTION)
  async onBuy(@Ctx() ctx: PrivateContext): Promise<void> {
    const categories = await this.productService.getAllCategories();

    if (categories.length === 0) {
      await ctx.editMessageText(NO_CATEGORIES_ALERT, TO_MAIN_MENU);
      return;
    }

    await ctx.editMessageText(SELECT_CATEGORY_MESSAGE, BUY_CATEGORY_SELECT_MENU(categories));
  }

  @Action(new RegExp(`^${SELECT_BUY_CATEGORY_ACTION} (\\d+)$`))
  async onSelectBuyCategory(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const categoryId = parseInt(args[0]);

    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    if (subcategories.length === 0) {
      await ctx.editMessageText(NO_SUBCATEGORIES_ALERT, TO_MAIN_MENU);
      return;
    }

    await ctx.editMessageText(
      SELECT_SUBCATEGORY_MESSAGE,
      BUY_SUBCATEGORY_SELECT_MENU(subcategories, 1),
    );
  }

  @Action(new RegExp(`^${SELECT_BUY_SUBCATEGORY_ACTION} (\\d+) (\\d+)$`))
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
      await ctx.editMessageText(NO_PRODUCTS_ALERT, TO_BUY_MENU);
      return;
    }

    await ctx.editMessageText(
      SELECT_PRODUCT_MESSAGE,
      BUY_PRODUCT_SELECT_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategory.id,
        page,
        productsPagination.hasMore,
      ),
    );
  }

  @Action(new RegExp(`^${SELECT_BUY_PRODUCT_ACTION} (\\d+)$`))
  async onSelectBuyProduct(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    const product = await this.productService.getProductById(productId);
    const availableItemsCount = await this.productService.getAvailableItemsCount(productId);

    await ctx.editMessageText(
      PRODUCT_MESSAGE(product, availableItemsCount),
      BUY_PRODUCT_MENU(productId, product.subcategoryId, 1),
    );
  }

  @Action(new RegExp(`^${BUY_PRODUCT_ACTION} (\\d+)$`))
  async onBuyProduct(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    await ctx.scene.enter(PRODUCT_ORDER_WIZARD, {
      productId,
    });
  }

  @Action(ACTIVATE_COUPON_ACTION)
  async onActivateCoupon(@Ctx() ctx: PrivateContext) {
    await ctx.scene.enter(COUPON_ACTIVATE_WIZARD);
  }

  @Action(new RegExp(`^${ORDER_HISTORY_ACTION} (\\d+)$`))
  async onOrderHistory(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const page = parseInt(args[0]);

    const orders = await this.orderService.getUserOrders(ctx.from.id, 1, 10);
    const orderStats = await this.orderService.getUserOrderStats(ctx.from.id);

    await ctx.editMessageText(
      ORDER_HISTORY_MESSAGE(orderStats.totalOrders, orderStats.totalSpent),
      ORDER_HISTORY_MENU(orders.orders, page, orders.hasMore),
    );
  }

  @Action(new RegExp(`^${VIEW_ORDER_ACTION} (\\d+)$`))
  async onViewOrder(@Ctx() ctx: PrivateContext) {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const orderId = parseInt(args[0]);

    const order = await this.orderService.getOrderById(orderId);
    await ctx.editMessageText(ORDER_MESSAGE(order), ORDER_MENU);
  }
}
