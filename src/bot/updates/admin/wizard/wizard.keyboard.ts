import { Markup } from 'telegraf';

export const WIZARD_CANCEL_ACTION = 'cancel';
export const SELECT_CATEGORY_ACTION = 'select_category';
export const SELECT_SUBCATEGORY_ACTION = 'select_subcategory';

export const CANCEL_BUTTON = Markup.button.callback('❌ Отмена', WIZARD_CANCEL_ACTION);
export const CANCEL_KEYBOARD = Markup.inlineKeyboard([[CANCEL_BUTTON]]);

export const CATEGORY_SELECT_MENU = (categories: Array<{ id: number; name: string }>) => {
  const categoryButtons = categories.map((category) => [
    Markup.button.callback(category.name, `${SELECT_CATEGORY_ACTION} ${category.id}`),
  ]);

  return Markup.inlineKeyboard([...categoryButtons, [CANCEL_BUTTON]]);
};

export const SUBCATEGORY_SELECY_MENU = (subcategories: Array<{ id: number; name: string }>) => {
  const subcategoryButtons = subcategories.map((subcategory) => [
    Markup.button.callback(subcategory.name, `${SELECT_SUBCATEGORY_ACTION} ${subcategory.id}`),
  ]);

  return Markup.inlineKeyboard([...subcategoryButtons, [CANCEL_BUTTON]]);
};

export const CONRIFM_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('Да', `Confirm`)],
  [CANCEL_BUTTON],
]);
