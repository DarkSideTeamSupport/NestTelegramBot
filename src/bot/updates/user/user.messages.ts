import { dedent } from 'ts-dedent';

export const MAIN_MENU_MESSAGE = '📥 Добро пожаловать!';

export const PROFILE_MESSAGE = (id: number, balance: number, createdDate: Date) => {
  return dedent`
    👤 Профиль:

    🆔 ID: ${id}

    💎 Баланс: ${balance}

    📅 Дата регистрации: ${createdDate.toLocaleDateString()}
  `;
};

export const SELECT_CATEGORY_MESSAGE = 'Выберите категорию:';
export const NO_CATEGORIES_ALERT = 'Нет категорий для выбора';
export const SELECT_SUBCATEGORY_MESSAGE = 'Выберите подкатегорию:';
export const NO_SUBCATEGORIES_ALERT = 'Нет подкатегорий для выбора';
export const SELECT_PRODUCT_MESSAGE = 'Выберите товар:';
export const NO_PRODUCTS_ALERT = 'Нет товаров для выбора';

export const PRODUCT_MESSAGE = (
  product: { name: string; description: string; price: number },
  quantity: number,
) => {
  return dedent`
    🛍 ${product.name}

    📝 ${product.description}

    💰 Цена: ${product.price} ₽

    🔢 Количество: ${quantity} шт.
  `;
};
