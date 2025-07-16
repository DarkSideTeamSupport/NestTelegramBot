import { dedent } from 'ts-dedent';

export const ADMIN_MENU_MESSAGE = '👤 Админ меню:';
export const BECOME_ADMIN_MESSAGE = '🛡 Вы стали администратором';

export const CATEGORIES_MENU_MESSAGE = '📁 Управление категориями:';

export const SUBCATEGORIES_MENU_MESSAGE = (categoryName: string) => {
  return dedent`
  📂 ${categoryName}
  
  Управление подкатегориями:`;
};

export const PRODUCTS_MENU_MESSAGE = (subcategoryName: string) => {
  return dedent`
  📦 ${subcategoryName}
  
  Управление товарами:`;
};

export const PRODUCT_MENU_MESSAGE = (
  product: {
    id: number;
    name: string;
    description: string;
    price: number;
  },
  quantity: number,
) => {
  return dedent`
  🔢 ID: ${product.id}
  
  🛍 ${product.name}

  📝 ${product.description}

  🔢 Количество: ${quantity} шт.

  💰 Цена: ${product.price} ₽
  
  Управление товаром:`;
};
