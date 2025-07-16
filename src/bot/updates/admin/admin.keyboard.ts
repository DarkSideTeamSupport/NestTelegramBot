import { Markup } from 'telegraf';

const MAIN_MENU_ACTION = 'main_menu';

export const ADMIN_MENU_ACTION = 'admin_menu';
export const PRODUCTS_MENU_ACTION = 'products_menu';
export const UPLOAD_PRODUCTS_ACTION = 'upload_products';
export const CREATE_COUPON_ACTION = 'create_coupon';

export const MANAGE_CATEGORIES_ACTION = 'manage_categories';
export const MANAGE_SUBCATEGORIES_ACTION = 'manage_subcategories';
export const MANAGE_PRODUCTS_ACTION = 'manage_products';

export const VIEW_CATEGORIES_ACTION = 'view_categories';
export const VIEW_SUBCATEGORIES_ACTION = 'view_subcategories';
export const VIEW_PRODUCTS_ACTION = 'view_products';

export const ADD_CATEGORY_ACTION = 'add_category';
export const ADD_SUBSCATEGORY_ACTION = 'add_subcategory';
export const ADD_PRODUCT_ACTION = 'add_product';

export const TO_MAIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const ADMIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('📂 Каталог товаров', PRODUCTS_MENU_ACTION)],
  [Markup.button.callback('➕ Добавить позиции', UPLOAD_PRODUCTS_ACTION)],
  [Markup.button.callback('🎟 Создать купон', CREATE_COUPON_ACTION)],
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const PRODUCTS_MANAGE_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('📁 Категории', MANAGE_CATEGORIES_ACTION)],
  [Markup.button.callback('📂 Подкатегории', MANAGE_SUBCATEGORIES_ACTION)],
  [Markup.button.callback('📦 Товары', MANAGE_PRODUCTS_ACTION)],
  [Markup.button.callback('⬅️ Назад', ADMIN_MENU_ACTION)],
]);

export const CATEGORIES_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('👁 Посмотреть существующие', VIEW_CATEGORIES_ACTION)],
  [Markup.button.callback('➕ Добавить новую', ADD_CATEGORY_ACTION)],
  [Markup.button.callback('⬅️ Назад', PRODUCTS_MENU_ACTION)],
]);

export const SUBCATEGORIES_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('👁 Посмотреть существующие', VIEW_SUBCATEGORIES_ACTION)],
  [Markup.button.callback('➕ Добавить новую', ADD_SUBSCATEGORY_ACTION)],
  [Markup.button.callback('⬅️ Назад', PRODUCTS_MENU_ACTION)],
]);

export const PRODUCTS_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('👁 Посмотреть существующие', VIEW_PRODUCTS_ACTION)],
  [Markup.button.callback('➕ Добавить новый', ADD_PRODUCT_ACTION)],
  [Markup.button.callback('⬅️ Назад', PRODUCTS_MENU_ACTION)],
]);
