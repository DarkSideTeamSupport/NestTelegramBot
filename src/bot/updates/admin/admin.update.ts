import { UseFilters, UseInterceptors } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Action, Command, Ctx, Message, Update } from 'nestjs-telegraf';

import { UserService } from '@user/user.service';

import { TelegrafExceptionFilter } from '@bot/common/filters';
import { ResponseTimeInterceptor } from '@bot/common/interceptors';
import { PrivateContext } from '@bot/common/interfaces';

import {
  ADD_CATEGORY_ACTION,
  ADD_PRODUCT_ACTION,
  ADD_SUBSCATEGORY_ACTION,
  ADMIN_MENU,
  ADMIN_MENU_ACTION,
  CATEGORIES_MENU,
  CREATE_COUPON_ACTION,
  MANAGE_CATEGORIES_ACTION,
  MANAGE_PRODUCTS_ACTION,
  MANAGE_SUBCATEGORIES_ACTION,
  PRODUCTS_MANAGE_MENU,
  PRODUCTS_MENU,
  PRODUCTS_MENU_ACTION,
  SUBCATEGORIES_MENU,
  TO_MAIN_MENU,
  UPLOAD_PRODUCTS_ACTION,
} from './admin.keyboard';
import {
  ADMIN_MENU_MESSAGE,
  BECOME_ADMIN_MESSAGE,
  CATEGORIES_MENU_MESSAGE,
  PRODUCTS_MANAGE_MESSAGE,
  PRODUCTS_MENU_MESSAGE,
  SUBCATEGORIES_MENU_MESSAGE,
} from './admin.messages';
import {
  CATEGORY_CREATE_WIZARD,
  COUPON_CREATE_WIZARD,
  PRODUCT_CREATE_WIZARD,
  PRODUCT_UPLOAD_WIZARD,
  SUBCATEGORY_CREATE_WIZARD,
} from './wizard';

@Update()
@UseFilters(TelegrafExceptionFilter)
@UseInterceptors(ResponseTimeInterceptor)
export class AdminUpdate {
  constructor(
    private configService: ConfigService,
    private readonly userService: UserService,
  ) {}

  @Command('get_admin')
  async onGetAdmin(@Ctx() ctx: PrivateContext, @Message('text') text: string): Promise<void> {
    if (ctx.user.isAdmin) return;

    const adminKey = text.split(' ')[1];

    if (adminKey !== this.configService.get('BOT_ADMIN_KEY')) return;

    await this.userService.makeAdmin(ctx.user.chatId);
    await ctx.reply(BECOME_ADMIN_MESSAGE, TO_MAIN_MENU);
  }

  @Action(ADMIN_MENU_ACTION)
  async onAdminMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(ADMIN_MENU_MESSAGE, ADMIN_MENU);
  }

  @Action(PRODUCTS_MENU_ACTION)
  async onProductsMenu(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(PRODUCTS_MANAGE_MESSAGE, PRODUCTS_MANAGE_MENU);
  }

  @Action(MANAGE_CATEGORIES_ACTION)
  async onManageCategories(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(CATEGORIES_MENU_MESSAGE, CATEGORIES_MENU);
  }

  @Action(ADD_CATEGORY_ACTION)
  async onAddCategory(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(CATEGORY_CREATE_WIZARD);
  }

  @Action(MANAGE_SUBCATEGORIES_ACTION)
  async onManageSubcategories(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(SUBCATEGORIES_MENU_MESSAGE, SUBCATEGORIES_MENU);
  }

  @Action(ADD_SUBSCATEGORY_ACTION)
  async onAddSubcategory(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(SUBCATEGORY_CREATE_WIZARD);
  }

  @Action(MANAGE_PRODUCTS_ACTION)
  async onManageProducts(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.editMessageText(PRODUCTS_MENU_MESSAGE, PRODUCTS_MENU);
  }

  @Action(ADD_PRODUCT_ACTION)
  async onAddProduct(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(PRODUCT_CREATE_WIZARD);
  }

  @Action(UPLOAD_PRODUCTS_ACTION)
  async onUploadProducts(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(PRODUCT_UPLOAD_WIZARD);
  }

  @Action(CREATE_COUPON_ACTION)
  async onCreateCoupon(@Ctx() ctx: PrivateContext): Promise<void> {
    await ctx.scene.enter(COUPON_CREATE_WIZARD);
  }
}
