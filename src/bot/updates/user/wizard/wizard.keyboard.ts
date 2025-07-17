import { Markup } from 'telegraf';

import { MAIN_MENU_ACTION, PROFILE_ACTION } from '../user.keyboard';

export const WIZARD_CANCEL_ACTION = 'cancel';
export const WIZARD_CONFIRM_ACTION = 'confirm';

export const DEPOSIT_AMOUNT_ACTION = 'deposit_amount';
export const DEPOSIT_METHOD_ACTION = 'deposit_method';
export const DEPOSIT_CHECK_ACTION = 'deposit_check';

export const CONFIRM_BUTTON = Markup.button.callback('✅ Подтвердить', WIZARD_CONFIRM_ACTION);
export const CANCEL_BUTTON = Markup.button.callback('❌ Отмена', WIZARD_CANCEL_ACTION);

export const CANCEL_KEYBOARD = Markup.inlineKeyboard([[CANCEL_BUTTON]]);
export const CONFIRM_KEYBOARD = Markup.inlineKeyboard([[CANCEL_BUTTON, CONFIRM_BUTTON]]);

export const TO_PROFILE_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('👤 Профиль', PROFILE_ACTION)],
]);

export const TO_MAIN_MENU = Markup.inlineKeyboard([
  [Markup.button.callback('🏠 Главное меню', MAIN_MENU_ACTION)],
]);

export const DEPOSIT_KEYBOARD = Markup.inlineKeyboard([
  [Markup.button.callback('300 ₽', `${DEPOSIT_AMOUNT_ACTION} 300`)],
  [Markup.button.callback('500 ₽', `${DEPOSIT_AMOUNT_ACTION} 500`)],
  [Markup.button.callback('1000 ₽', `${DEPOSIT_AMOUNT_ACTION} 1000`)],
  [CANCEL_BUTTON],
]);

export const DEPOSIT_METHOD_KEYBOARD = (methods: string[]) => {
  const methodButtons = methods.map((method) => [
    Markup.button.callback(method.toUpperCase(), `${DEPOSIT_METHOD_ACTION} ${method}`),
  ]);

  return Markup.inlineKeyboard([...methodButtons, [CANCEL_BUTTON]]);
};

export const DEPOSIT_CHECK_KEYBOARD = (depositId: number, paymentUrl: string) => {
  return Markup.inlineKeyboard([
    [Markup.button.url('💰 Оплатить', paymentUrl)],
    [Markup.button.callback('🔍 Проверить', `${DEPOSIT_CHECK_ACTION} ${depositId}`)],
    [Markup.button.url('📞 Поддержка', 'https://t.me/111')],
  ]);
};
