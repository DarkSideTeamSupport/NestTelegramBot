import { dedent } from 'ts-dedent';

export const CATEGORY_NAME_INPUT_MESSAGE = 'Введите название категории:';
export const SELECT_MAIN_CATEGORY_MESSAGE = 'Выберите основную категорию:';
export const SELECT_SUBCATEGORY_MESSAGE = 'Выберите подкатегорию:';
export const SUBCATEGORY_NAME_INPUT_MESSAGE = 'Введите название подкатегории:';
export const PRODUCT_NAME_INPUT_MESSAGE = 'Введите название продукта:';
export const PRODUCT_DESCRIPTION_INPUT_MESSAGE = 'Введите описание продукта:';
export const PRODUCT_PRICE_INPUT_MESSAGE = 'Введите цену продукта:';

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
