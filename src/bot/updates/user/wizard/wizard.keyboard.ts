import { Markup } from 'telegraf';

import { MAIN_MENU_ACTION, PROFILE_ACTION } from '../user.keyboard';

export const WIZARD_CANCEL_ACTION = 'cancel';
export const WIZARD_CONFIRM_ACTION = 'confirm';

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
