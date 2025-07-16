import { Markup } from 'telegraf';

const MAIN_MENU_ACTION = 'main_menu';

export const ADMIN_MENU_ACTION = 'admin_menu';
export const PRODUCTS_MENU_ACTION = 'products_menu';
export const UPLOAD_PRODUCTS_ACTION = 'upload_products';
export const CREATE_COUPON_ACTION = 'create_coupon';

export const VIEW_CATEGORY_ACTION = 'view_category';
export const VIEW_SUBCATEGORY_ACTION = 'view_subcategory';
export const VIEW_PRODUCT_ACTION = 'view_product';

export const ADD_CATEGORY_ACTION = 'add_category';
export const ADD_SUBSCATEGORY_ACTION = 'add_subcategory';
export const ADD_PRODUCT_ACTION = 'add_product';

export const DELETE_CATEGORY_ACTION = 'delete_category';
export const DELETE_SUBCATEGORY_ACTION = 'delete_subcategory';
export const DELETE_PRODUCT_ACTION = 'delete_product';

export const TO_MAIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const ADMIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('📂 Изменение каталога', PRODUCTS_MENU_ACTION)],
  [Markup.button.callback('➕ Добавить позиции', UPLOAD_PRODUCTS_ACTION)],
  [Markup.button.callback('🎟 Создать купон', CREATE_COUPON_ACTION)],
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const CATEGORIES_MENU = (categories: { id: number; name: string }[]) => {
  const categoriesButtons = categories.map((category) => [
    Markup.button.callback(category.name, `${VIEW_CATEGORY_ACTION} ${category.id}`),
  ]);

  return Markup.inlineKeyboard([
    ...categoriesButtons,
    [Markup.button.callback('➕ Добавить категорию', ADD_CATEGORY_ACTION)],
    [Markup.button.callback('⬅️ Назад', ADMIN_MENU_ACTION)],
  ]);
};

export const SUBCATEGORIES_MENU = (
  subcategories: { id: number; name: string }[],
  categoryId: number,
) => {
  const subcategoriesButtons = subcategories.map((subcategory) => [
    Markup.button.callback(subcategory.name, `${VIEW_SUBCATEGORY_ACTION} ${subcategory.id} 1`),
  ]);

  return Markup.inlineKeyboard([
    ...subcategoriesButtons,
    [
      Markup.button.callback(
        '➕ Добавить подкатегорию',
        `${ADD_SUBSCATEGORY_ACTION} ${categoryId}`,
      ),
    ],
    [Markup.button.callback('🗑 Удалить категорию', `${DELETE_CATEGORY_ACTION} ${categoryId}`)],
    [Markup.button.callback('⬅️ Назад', PRODUCTS_MENU_ACTION)],
  ]);
};

export const PRODUCTS_MENU = (
  products: { id: number; name: string }[],
  categoryId: number,
  subcategoryId: number,
  page: number,
  hasMore: boolean,
) => {
  const productsButtons = products.map((product) => [
    Markup.button.callback(product.name, `${VIEW_PRODUCT_ACTION} ${product.id}`),
  ]);

  return Markup.inlineKeyboard([
    ...productsButtons,
    [Markup.button.callback('➕ Добавить продукт', `${ADD_PRODUCT_ACTION} ${subcategoryId}`)],
    [
      ...(page > 1
        ? [
            Markup.button.callback(
              '⏪ Назад',
              `${VIEW_SUBCATEGORY_ACTION} ${subcategoryId} ${page - 1}`,
            ),
          ]
        : []),
      ...(hasMore
        ? [
            Markup.button.callback(
              '⏩ Далее',
              `${VIEW_SUBCATEGORY_ACTION} ${subcategoryId} ${page + 1}`,
            ),
          ]
        : []),
    ],
    [
      Markup.button.callback(
        '🗑 Удалить подкатегорию',
        `${DELETE_SUBCATEGORY_ACTION} ${subcategoryId}`,
      ),
    ],
    [Markup.button.callback('⬅️ Назад', `${VIEW_CATEGORY_ACTION} ${categoryId}`)],
  ]);
};

export const PRODUCT_MENU = (productId: number, subcategoryId: number) => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🗑 Удалить продукт', `${DELETE_PRODUCT_ACTION} ${productId}`)],
    [Markup.button.callback('⬅️ Назад', `${VIEW_SUBCATEGORY_ACTION} ${subcategoryId} 1`)],
  ]);
};
