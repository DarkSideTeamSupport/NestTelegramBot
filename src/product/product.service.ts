import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { DataSource, In, Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';

import {
  AddProductItemsDto,
  CreateCategoryDto,
  CreateProductDto,
  CreateSubcategoryDto,
  PurchaseItemsDto,
} from './dto';
import {
  CategoryNotFoundException,
  InsufficientStockException,
  ProductNotFoundException,
  SubcategoryNotFoundException,
} from './exceptions';
import {
  CategoryEntity,
  ProductEntity,
  ProductItemEntity,
  SubcategoryEntity,
} from './product.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
    @InjectRepository(SubcategoryEntity)
    private readonly subcategoryRepository: Repository<SubcategoryEntity>,
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
    @InjectRepository(ProductItemEntity)
    private readonly productItemRepository: Repository<ProductItemEntity>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Retrieves all categories with their associated subcategories
   * @returns Promise resolving to array of category entities with subcategories
   */
  async getAllCategories(): Promise<CategoryEntity[]> {
    return this.categoryRepository.find({});
  }

  /**
   * Creates a new product category
   * @param createCategoryDto - Data transfer object containing category information
   * @returns Promise resolving to the created category entity
   */
  async createCategory(createCategoryDto: CreateCategoryDto): Promise<void> {
    const category = this.categoryRepository.create(createCategoryDto);
    await this.categoryRepository.insert(category);
  }

  /**
   * Retrieves a category by its ID
   * @param id - Unique identifier of the category
   * @returns Promise resolving to the category entity
   * @throws {CategoryNotFoundException} When no category is found with the specified ID
   */
  async getCategoryById(id: number): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new CategoryNotFoundException();
    }

    return category;
  }

  /**
   * Retrieves all subcategories belonging to a specific category
   * @param categoryId - ID of the parent category
   * @returns Promise resolving to array of subcategory entities with their products
   */
  async getSubcategoriesByCategory(categoryId: number): Promise<SubcategoryEntity[]> {
    return this.subcategoryRepository.find({
      where: { categoryId },
    });
  }

  /**
   * Creates a new subcategory under an existing category
   * @param createSubcategoryDto - Data transfer object containing subcategory information
   * @returns Promise resolving to the created subcategory entity
   * @throws {CategoryNotFoundException} When the specified parent category does not exist
   */
  async createSubcategory(createSubcategoryDto: CreateSubcategoryDto): Promise<void> {
    const { name, categoryId } = createSubcategoryDto;

    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new CategoryNotFoundException();
    }

    const subcategory = this.subcategoryRepository.create({
      name,
      categoryId,
    });

    await this.subcategoryRepository.insert(subcategory);
  }

  /**
   * Retrieves a subcategory by its ID
   * @param id - Unique identifier of the subcategory
   * @returns Promise resolving to the subcategory entity
   * @throws {SubcategoryNotFoundException} When no subcategory is found with the specified ID
   */
  async getSubcategoryById(id: number): Promise<SubcategoryEntity> {
    const subcategory = await this.subcategoryRepository.findOne({
      where: { id },
    });

    if (!subcategory) {
      throw new SubcategoryNotFoundException();
    }

    return subcategory;
  }

  /**
   * Retrieves all products belonging to a specific subcategory
   * @param subcategoryId - ID of the subcategory
   * @returns Promise resolving to array of product entities with subcategory information
   */
  async getProductsBySubcategory(
    subcategoryId: number,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ products: ProductEntity[]; hasMore: boolean }> {
    const skip = (page - 1) * limit;

    const products = await this.productRepository.find({
      where: { subcategoryId },
      skip,
      take: limit + 1,
    });

    return {
      products: products.slice(0, limit),
      hasMore: products.length > limit,
    };
  }

  /**
   * Retrieves a product by its ID
   * @param id - Unique identifier of the product
   * @returns Promise resolving to the product entity with subcategory information
   * @throws {ProductNotFoundException} When no product is found with the specified ID
   */
  async getProductById(id: number): Promise<ProductEntity> {
    const product = await this.productRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new ProductNotFoundException();
    }

    return product;
  }

  /**
   * Creates a new product under an existing subcategory
   * @param createProductDto - Data transfer object containing product information
   * @returns Promise resolving to the created product entity
   * @throws {SubcategoryNotFoundException} When the specified subcategory does not exist
   */
  async createProduct(createProductDto: CreateProductDto): Promise<void> {
    const { subcategoryId } = createProductDto;

    const subcategory = await this.subcategoryRepository.findOne({
      where: { id: subcategoryId },
    });

    if (!subcategory) {
      throw new SubcategoryNotFoundException();
    }

    const product = this.productRepository.create(createProductDto);
    await this.productRepository.insert(product);
  }

  /**
   * Counts the number of available (unsold) items for a specific product
   * @param productId - ID of the product
   * @returns Promise resolving to the count of available items
   */
  async getAvailableItemsCount(productId: number): Promise<number> {
    return this.productItemRepository.count({
      where: { productId, isSold: false },
    });
  }

  /**
   * Adds new items to multiple products'
   * @param addProductItemsDto - Array of data transfer objects containing item information
   * @returns Promise resolving to array of created product item entities
   * @throws {ProductNotFoundException} When any specified product does not exist
   */
  @Transactional()
  async addProductItems(addProductItemsDto: AddProductItemsDto): Promise<void> {
    const productIds = [...new Set(addProductItemsDto.map((dto) => dto.productId))];

    const products = await this.productRepository.findBy({ id: In(productIds) });
    const foundIds = new Set(products.map((p) => p.id));

    const missingIds = productIds.filter((id) => !foundIds.has(id));
    if (missingIds.length > 0) {
      throw new ProductNotFoundException(`Product not found: ${missingIds.join(', ')}`);
    }

    await this.productItemRepository.insert(addProductItemsDto);
  }

  /**
   * Purchases a specified quantity of items for a product and marks them as sold
   * @param purchaseItemsDto - Data transfer object containing purchase information
   * @returns Promise resolving to array of purchased (now sold) product items
   * @throws {InsufficientStockException} When there are not enough available items in stock
   */
  async purchaseItems(purchaseItemsDto: PurchaseItemsDto): Promise<ProductItemEntity[]> {
    const { productId, quantity } = purchaseItemsDto;
    const availableItems = await this.productItemRepository.find({
      where: { productId, isSold: false },
      take: quantity,
    });

    if (availableItems.length < quantity) {
      throw new InsufficientStockException(availableItems.length);
    }

    const itemIds = availableItems.map((item) => item.id);
    const soldAt = new Date();

    await this.productItemRepository.update(itemIds, {
      isSold: true,
      soldAt,
    });

    return availableItems.map((item) => ({
      ...item,
      isSold: true,
      soldAt,
    }));
  }

  /**
   * Deletes a category from the system
   * @param id - ID of the category to delete
   * @returns Promise that resolves when deletion is complete
   * @throws {CategoryNotFoundException} When the specified category does not exist
   */
  async deleteCategory(id: number): Promise<void> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new CategoryNotFoundException();
    }

    await this.categoryRepository.remove(category);
  }

  /**
   * Deletes a subcategory from the system
   * @param id - ID of the subcategory to delete
   * @returns Promise that resolves when deletion is complete
   * @throws {SubcategoryNotFoundException} When the specified subcategory does not exist
   */
  async deleteSubcategory(id: number): Promise<void> {
    const subcategory = await this.subcategoryRepository.findOne({ where: { id } });
    if (!subcategory) {
      throw new SubcategoryNotFoundException();
    }

    await this.subcategoryRepository.remove(subcategory);
  }

  /**
   * Deletes a product from the system
   * @param id - ID of the product to delete
   * @returns Promise that resolves when deletion is complete
   * @throws {ProductNotFoundException} When the specified product does not exist
   */
  async deleteProduct(id: number): Promise<void> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new ProductNotFoundException();
    }

    await this.productRepository.remove(product);
  }
}
