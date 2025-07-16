import { UseFilters, UseInterceptors } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Action, Command, Ctx, Message, Update } from 'nestjs-telegraf';

import { UserService } from '@user/user.service';

import { ProductService } from '@product/product.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';
import { PrivateContext } from '@bot/common/interfaces';

import * as keyboard from './admin.keyboard';
import * as messages from './admin.messages';
import {
  CATEGORY_CREATE_WIZARD,
  CATEGORY_DELETE_WIZARD,
  PRODUCT_CREATE_WIZARD,
  PRODUCT_UPLOAD_WIZARD,
  SUBCATEGORY_CREATE_WIZARD,
  SUBCATEGORY_DELETE_WIZARD,
} from './wizard';
import { PRODUCT_DELETE_WIZARD } from './wizard/product-delete.wizard';

@Update()
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class AdminUpdate {
  constructor(
    private configService: ConfigService,
    private readonly userService: UserService,
    private readonly productService: ProductService,
  ) {}

  @Command('get_admin')
  async onGetAdmin(@Ctx() ctx: PrivateContext, @Message('text') text: string): Promise<void> {
    if (ctx.user.isAdmin) return;

    const adminKey = text.split(' ')[1];

    if (adminKey !== this.configService.get('BOT_ADMIN_KEY')) return;

    await this.userService.makeAdmin(ctx.user.chatId);
    await ctx.reply(messages.BECOME_ADMIN_MESSAGE, keyboard.TO_MAIN_MENU);
  }

  @Action(keyboard.ADMIN_MENU_ACTION)
  async onAdminMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(messages.ADMIN_MENU_MESSAGE, keyboard.ADMIN_MENU);
  }

  @Action(keyboard.PRODUCTS_MENU_ACTION)
  async onProductsMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    const categories = await this.productService.getAllCategories();

    await ctx.editMessageText(
      messages.CATEGORIES_MENU_MESSAGE,
      keyboard.CATEGORIES_MENU(categories),
    );
  }

  @Action(keyboard.ADD_CATEGORY_ACTION)
  async onAddCategory(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(CATEGORY_CREATE_WIZARD);
  }

  @Action(new RegExp(`^${keyboard.VIEW_CATEGORY_ACTION} (\\d+)$`))
  async onViewCategory(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const categoryId = parseInt(args[0]);

    const category = await this.productService.getCategoryById(categoryId);
    const subcategories = await this.productService.getSubcategoriesByCategory(categoryId);

    await ctx.editMessageText(
      messages.SUBCATEGORIES_MENU_MESSAGE(category.name),
      keyboard.SUBCATEGORIES_MENU(subcategories, categoryId),
    );
  }

  @Action(new RegExp(`^${keyboard.ADD_SUBSCATEGORY_ACTION} (\\d+)$`))
  async onAddSubcategory(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const categoryId = parseInt(args[0]);

    await ctx.scene.enter(SUBCATEGORY_CREATE_WIZARD, { categoryId });
  }

  @Action(new RegExp(`^${keyboard.DELETE_CATEGORY_ACTION} (\\d+)$`))
  async onDeleteCategory(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const categoryId = parseInt(args[0]);

    await ctx.scene.enter(CATEGORY_DELETE_WIZARD, { categoryId });
  }

  @Action(new RegExp(`^${keyboard.VIEW_SUBCATEGORY_ACTION} (\\d+) (\\d+)$`))
  async onViewSubcategory(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const subcategoryId = parseInt(args[0]);
    const page = parseInt(args[1]);

    const subcategory = await this.productService.getSubcategoryById(subcategoryId);
    const productsPagination = await this.productService.getProductsBySubcategory(
      subcategoryId,
      page,
    );

    await ctx.editMessageText(
      messages.PRODUCTS_MENU_MESSAGE(subcategory.name),
      keyboard.PRODUCTS_MENU(
        productsPagination.products,
        subcategory.categoryId,
        subcategoryId,
        page,
        productsPagination.hasMore,
      ),
    );
  }

  @Action(new RegExp(`^${keyboard.ADD_PRODUCT_ACTION} (\\d+)$`))
  async onAddProduct(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const subcategoryId = parseInt(args[0]);

    await ctx.scene.enter(PRODUCT_CREATE_WIZARD, { subcategoryId });
  }

  @Action(new RegExp(`^${keyboard.DELETE_SUBCATEGORY_ACTION} (\\d+)$`))
  async onDeleteSubcategory(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const subcategoryId = parseInt(args[0]);

    await ctx.scene.enter(SUBCATEGORY_DELETE_WIZARD, { subcategoryId });
  }

  @Action(new RegExp(`^${keyboard.VIEW_PRODUCT_ACTION} (\\d+)$`))
  async onViewProduct(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    const product = await this.productService.getProductById(productId);
    const quantity = await this.productService.getAvailableItemsCount(productId);

    await ctx.editMessageText(
      messages.PRODUCT_MENU_MESSAGE(product, quantity),
      keyboard.PRODUCT_MENU(productId, product.subcategoryId),
    );
  }

  @Action(new RegExp(`^${keyboard.DELETE_PRODUCT_ACTION} (\\d+)$`))
  async onDeleteProduct(@Ctx() ctx: PrivateContext): Promise<void> {
    if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;

    const args = ctx.callbackQuery.data.split(' ').slice(1);
    const productId = parseInt(args[0]);

    await ctx.scene.enter(PRODUCT_DELETE_WIZARD, { productId });
  }

  @Action(keyboard.UPLOAD_PRODUCTS_ACTION)
  async onUploadProducts(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(PRODUCT_UPLOAD_WIZARD);
  }
}
