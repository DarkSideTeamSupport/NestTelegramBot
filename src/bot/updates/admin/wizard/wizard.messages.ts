import { dedent } from 'ts-dedent';

export const CATEGORY_NAME_INPUT_MESSAGE = 'Введите название категории:';
export const SUBCATEGORY_NAME_INPUT_MESSAGE = 'Введите название подкатегории:';
export const PRODUCT_NAME_INPUT_MESSAGE = 'Введите название продукта:';
export const PRODUCT_DESCRIPTION_INPUT_MESSAGE = 'Введите описание продукта:';
export const PRODUCT_PRICE_INPUT_MESSAGE = 'Введите цену продукта:';

export const CATEGORY_DELETE_MESSAGE = dedent`
  Вы уверены, что хотите удалить категорию?
  Все подкатегории и продукты, связанные с этой категорией, также будут удалены.
`;

export const SUBCATEGORY_DELETE_MESSAGE = dedent`
  Вы уверены, что хотите удалить подкатегорию?
  Все продукты, связанные с этой подкатегорией, также будут удалены.
`;

export const PRODUCT_DELETE_MESSAGE = dedent`
  Вы уверены, что хотите удалить продукт?
  Все позиции товара, связанные с этим продуктом, также будут удалены.
`;

export const UPLOAD_PRODUCTS_FILE_MESSAGE = dedent`
  Пришлите файл с позициями товара
  Формат: id;позиция
`;

export const NO_CATEGORIES_ALERT = 'Нет категорий для выбора';
export const NO_SUBCATEGORIES_ALERT = 'Нет подкатегорий для выбора';

export const PRODUCTS_NOT_FOUND_ERROR = dedent`
  Некоторые продукты не найдены

  Проверьте файл и попробуйте снова
`;

export const CATEGORY_CREATED_SUCCESS = (categoryName: string) =>
  `Категория "${categoryName}" успешно создана!`;

export const SUBCATEGORY_CREATED_SUCCESS = (subcategoryName: string) =>
  `Подкатегория "${subcategoryName}" успешно создана!`;

export const PRODUCT_CREATED_SUCCESS = (productName: string) =>
  `Продукт "${productName}" успешно создан!`;

export const PRODUCT_ITEMS_UPLOADED_SUCCESS = 'Позиции товара успешно добавлены!';
export const COUPON_CODE_INPUT_MESSAGE = 'Введите код купона:';
export const COUPON_ALREADY_EXISTS_MESSAGE = 'Купон с таким кодом уже существует!';
export const COUPON_AMOUNT_INPUT_MESSAGE = 'Введите сумму купона:';
export const COUPON_MAX_USES_INPUT_MESSAGE = 'Введите максимальное количество использований:';
export const COUPON_CREATED_SUCCESS = (couponCode: string, amount: number, maxUses: number) => {
  return dedent`
    Купон "${couponCode}" успешно создан!

    Сумма: ${amount}
    Максимальное количество использований: ${maxUses}
  `;
};
