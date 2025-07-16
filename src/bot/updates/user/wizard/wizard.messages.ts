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
