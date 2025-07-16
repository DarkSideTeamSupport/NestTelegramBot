import { Markup } from 'telegraf';

const AdminMenuAction = 'admin_menu';

export const BUY_ACTION = 'buy';
export const PROFILE_ACTION = 'profile';
export const DEPOSIT_ACTION = 'deposit';
export const MAIN_MENU_ACTION = 'main_menu';
export const ORDER_HISTORY_ACTION = 'order_history';
export const SELECT_BUY_CATEGORY_ACTION = 'select_buy_category';
export const SELECT_BUY_SUBCATEGORY_ACTION = 'select_buy_subcategory';
export const SELECT_BUY_PRODUCT_ACTION = 'select_buy_product';
export const BUY_PRODUCT_ACTION = 'buy_product';

export const MAIN_MENU = (isAdmin: boolean) => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🛍 Купить', BUY_ACTION)],
    [Markup.button.callback('👤 Профиль', PROFILE_ACTION)],
    [
      Markup.button.url('📰 Новости', 'https://t.me/111'),
      Markup.button.url('📞 Поддержка', 'https://t.me/111'),
    ],
    ...(isAdmin ? [[Markup.button.callback('👤 Админ меню', AdminMenuAction)]] : []),
  ]);
};

export const TO_BUY_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('⬅️ Назад', BUY_ACTION)],
]);

export const TO_MAIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const PROFILE_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('💳 Пополнить', DEPOSIT_ACTION)],
  [Markup.button.callback('📦 История заказов', ORDER_HISTORY_ACTION)],
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const BUY_CATEGORY_SELECT_MENU = (categories: { name: string; id: number }[]) => {
  return Markup.inlineKeyboard([
    ...categories.map((category) => [
      Markup.button.callback(category.name, `${SELECT_BUY_CATEGORY_ACTION} ${category.id}`),
    ]),
    [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
  ]);
};

export const BUY_SUBCATEGORY_SELECT_MENU = (
  subcategories: { name: string; id: number }[],
  page: number,
) => {
  return Markup.inlineKeyboard([
    ...subcategories.map((subcategory) => [
      Markup.button.callback(
        subcategory.name,
        `${SELECT_BUY_SUBCATEGORY_ACTION} ${subcategory.id} ${page}`,
      ),
    ]),
    [Markup.button.callback('⬅️ Назад', BUY_ACTION)],
  ]);
};

export const BUY_PRODUCT_SELECT_MENU = (
  products: { name: string; id: number }[],
  categoryId: number,
  subcategoryId: number,
  page: number,
  hasMore: boolean,
) => {
  return Markup.inlineKeyboard([
    ...products.map((product) => [
      Markup.button.callback(product.name, `${SELECT_BUY_PRODUCT_ACTION} ${product.id}`),
    ]),
    [
      ...(page > 1
        ? [
            Markup.button.callback(
              '⏪ Назад',
              `${SELECT_BUY_SUBCATEGORY_ACTION} ${subcategoryId} ${page - 1}`,
            ),
          ]
        : []),
      ...(hasMore
        ? [
            Markup.button.callback(
              '⏩ Далее',
              `${SELECT_BUY_SUBCATEGORY_ACTION} ${subcategoryId} ${page + 1}`,
            ),
          ]
        : []),
    ],
    [Markup.button.callback('⬅️ Назад', `${SELECT_BUY_CATEGORY_ACTION} ${categoryId}`)],
  ]);
};

export const BUY_PRODUCT_MENU = (productId: number, subcategoryId: number, page: number) => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🛒 Купить', `${BUY_PRODUCT_ACTION} ${productId}`)],
    [
      Markup.button.callback(
        '⬅️ Назад',
        `${SELECT_BUY_SUBCATEGORY_ACTION} ${subcategoryId} ${page}`,
      ),
    ],
  ]);
};
