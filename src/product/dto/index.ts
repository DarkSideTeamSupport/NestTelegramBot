export interface CreateCategoryDto {
  name: string;
}

export interface CreateSubcategoryDto {
  name: string;
  categoryId: number;
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  subcategoryId: number;
}

export interface AddProductItemDto {
  productId: number;
  content: string;
}

export type AddProductItemsDto = AddProductItemDto[];

export interface PurchaseItemsDto {
  productId: number;
  quantity: number;
}
