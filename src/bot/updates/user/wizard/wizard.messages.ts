import { dedent } from 'ts-dedent';

export const ENTER_PRODUCT_QUANTITY_MESSAGE = 'Введите количество товара:';

export const CONFIRM_PRODUCT_ORDER_MESSAGE = (
  productName: string,
  quantity: number,
  price: number,
) => {
  return dedent`
  🛒 Товар "${productName}"
  🔢 Количество: ${quantity} шт.
  💰 Сумма: ${price * quantity} ₽
  `;
};

export const INSUFFICIENT_STOCK_MESSAGE = (availableItemsCount: number) => {
  return dedent`
  🚨 Недостаточно товара на складе.
  💰 Доступное количество: ${availableItemsCount}
  `;
};

export const INSUFFICIENT_BALANCE_MESSAGE = 'Недостаточно средств на балансе';

export const ORDER_CREATED_MESSAGE = (
  productName: string,
  total: number,
  productContent: string,
) => {
  return dedent`
  🛒 Товар "${productName}" успешно куплен!
  💰 Сумма: ${total} ₽
  📝 Содержимое: 
  ${productContent}
  `;
};

export const DEPOSIT_MESSAGE = dedent`
  Выберите сумму для пополнения:
  Или введите сумму вручную:
`;

export const DEPOSIT_CUSTOM_MESSAGE = 'Введите сумму для пополнения:';
export const DEPOSIT_SELECT_METHOD_MESSAGE = 'Выберите метод пополнения:';

export const DEPOSIT_NOT_FOUND_MESSAGE = 'Пополнение не найдено!';
export const DEPOSIT_ALREADY_CONFIRMED_MESSAGE = 'Пополнение уже подтверждено!';

export const DEPOSIT_CHECK_MESSAGE = (depositId: number, service: string, amount: number) => {
  return dedent`
  💰 Пополнение успешно создано!
  🔢 ID: ${depositId}
  💰 Сумма: ${amount} ₽
  📝 Сервис: ${service.toUpperCase()}
  `;
};

export const DEPOSIT_SUCCESS_MESSAGE = (amount: number) => {
  return dedent`
  💰 Пополнение успешно подтверждено!
  💰 Сумма: ${amount} ₽
  `;
};

export const COUPON_CODE_INPUT_MESSAGE = 'Введите код купона:';
export const COUPON_NOT_FOUND_MESSAGE = 'Купон не найден!';
export const COUPON_ALREADY_USED_MESSAGE = 'Купон уже использован!';
export const COUPON_LIMIT_EXCEEDED_MESSAGE = 'Купон достиг максимального количества использований!';
export const COUPON_ACTIVATED_SUCCESS = (amount: number) => {
  return dedent`
  🎟 Купон на сумму "${amount}" успешно активирован!
  `;
};
