import { Markup } from 'telegraf';

const AdminMenuAction = 'admin_menu';

export const BUY_ACTION = 'buy';
export const PROFILE_ACTION = 'profile';
export const DEPOSIT_ACTION = 'deposit';
export const MAIN_MENU_ACTION = 'main_menu';
export const ORDER_HISTORY_ACTION = 'order_history';
export const VIEW_ORDER_ACTION = 'view_order';
export const SELECT_BUY_CATEGORY_ACTION = 'select_buy_category';
export const SELECT_BUY_SUBCATEGORY_ACTION = 'select_buy_subcategory';
export const SELECT_BUY_PRODUCT_ACTION = 'select_buy_product';
export const BUY_PRODUCT_ACTION = 'buy_product';
export const ACTIVATE_COUPON_ACTION = 'activate_coupon';

export const MAIN_MENU = (isAdmin: boolean) => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🛍 Купить', BUY_ACTION)],
    [Markup.button.callback('👤 Профиль', PROFILE_ACTION)],
    [Markup.button.callback('🎟 Актировать купон', ACTIVATE_COUPON_ACTION)],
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
  [Markup.button.callback('📦 История заказов', `${ORDER_HISTORY_ACTION} 1`)],
  [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
]);

export const BUY_CATEGORY_SELECT_MENU = (categories: { name: string; id: number }[]) => {
  const categoryButtons = categories.map((category) => [
    Markup.button.callback(category.name, `${SELECT_BUY_CATEGORY_ACTION} ${category.id}`),
  ]);

  return Markup.inlineKeyboard([
    ...categoryButtons,
    [Markup.button.callback('⬅️ Назад', MAIN_MENU_ACTION)],
  ]);
};

export const BUY_SUBCATEGORY_SELECT_MENU = (
  subcategories: { name: string; id: number }[],
  page: number,
) => {
  const subcategoryButtons = subcategories.map((subcategory) => [
    Markup.button.callback(
      subcategory.name,
      `${SELECT_BUY_SUBCATEGORY_ACTION} ${subcategory.id} ${page}`,
    ),
  ]);
  return Markup.inlineKeyboard([
    ...subcategoryButtons,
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
  const productsButtons = products.map((product) => [
    Markup.button.callback(product.name, `${SELECT_BUY_PRODUCT_ACTION} ${product.id}`),
  ]);

  return Markup.inlineKeyboard([
    ...productsButtons,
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

export const ORDER_HISTORY_MENU = (
  orders: { id: number; productName: string; total: number }[],
  page: number,
  hasMore: boolean,
) => {
  const ordersButtons = orders.map((order) => [
    Markup.button.callback(
      `${order.productName} - ${order.total} ₽`,
      `${VIEW_ORDER_ACTION} ${order.id}`,
    ),
  ]);

  return Markup.inlineKeyboard([
    ...ordersButtons,
    [
      ...(page > 1
        ? [Markup.button.callback('⏪ Назад', `${ORDER_HISTORY_ACTION} ${page - 1}`)]
        : []),
      ...(hasMore
        ? [Markup.button.callback('⏩ Далее', `${ORDER_HISTORY_ACTION} ${page + 1}`)]
        : []),
    ],
    [Markup.button.callback('⬅️ Назад', PROFILE_ACTION)],
  ]);
};

export const ORDER_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('⬅️ Назад', `${ORDER_HISTORY_ACTION} 1`)],
]);
