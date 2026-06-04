import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema';
import { CreateProductDto } from './product.dto';

/**
 * Product Service
 * Handles all business logic related to products
 */
@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  /**
   * Create a new product
   * Used by Admin Dashboard to manually add products
   */
  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    const createdProduct = new this.productModel(createProductDto);
    return await createdProduct.save();
  }

  /**
   * Get all products
   * Returns all products for admin view
   */
  async findAll(): Promise<ProductDocument[]> {
    return await this.productModel.find().sort({ createdAt: -1 }).exec();
  }

  /**
   * Get a single product by ID
   */
  async findOne(id: string): Promise<ProductDocument | null> {
    return await this.productModel.findById(id).exec();
  }

  /**
   * Find products by query
   * Used by chat service to search products based on user requirements
   * @param query - MongoDB query object
   * @param limit - Maximum number of results to return (default: 3)
   */
  /**
   * Increment tiktokClickCount for a product
   */
  async incrementTiktokClick(id: string): Promise<ProductDocument | null> {
    return await this.productModel
      .findByIdAndUpdate(id, { $inc: { tiktokClickCount: 1 } }, { new: true })
      .exec();
  }

  /**
   * Get top products by tiktok click count
   */
  async findTopByTiktokClicks(limit = 4): Promise<ProductDocument[]> {
    return await this.productModel
      .find()
      .sort({ tiktokClickCount: -1 })
      .limit(limit)
      .exec();
  }

  async findByQuery(
    query: FilterQuery<ProductDocument>,
    limit: number = 3,
  ): Promise<ProductDocument[]> {
    return await this.productModel.find(query).limit(limit).exec();
  }

  /**
   * Find products by category and price range
   * Also searches name/description/hashtags when no category-exact match found
   * @param category - Product category keyword
   * @param maxPrice - Maximum price (optional)
   * @param minPrice - Minimum price (optional)
   * @param extraKeywords - Additional keywords to filter within results
   */
  async findByCategoryAndPrice(
    category?: string,
    maxPrice?: number,
    minPrice?: number,
    extraKeywords?: string[],
  ): Promise<ProductDocument[]> {
    const priceFilter: FilterQuery<ProductDocument> = {};
    if (maxPrice !== undefined || minPrice !== undefined) {
      const priceCondition: Record<string, number> = {};
      if (maxPrice !== undefined) priceCondition.$lte = maxPrice;
      if (minPrice !== undefined) priceCondition.$gte = minPrice;
      priceFilter.price = priceCondition;
    }

    const makeRegex = (val: string) => ({ $regex: val, $options: 'i' });

    // Build category condition: search in category field AND name/description
    const categoryConditions: FilterQuery<ProductDocument>[] = [];
    if (category) {
      categoryConditions.push(
        { category: makeRegex(category) },
        { name: makeRegex(category) },
        { description: makeRegex(category) },
        { hashtags: makeRegex(category) },
        { useCases: makeRegex(category) },
      );
    }

    // Build extra keyword conditions
    const extraConditions: FilterQuery<ProductDocument>[] = [];
    if (extraKeywords && extraKeywords.length > 0) {
      for (const kw of extraKeywords) {
        extraConditions.push(
          { name: makeRegex(kw) },
          { description: makeRegex(kw) },
          { hashtags: makeRegex(kw) },
          { category: makeRegex(kw) },
        );
      }
    }

    const hasPriceFilter = Object.keys(priceFilter).length > 0;
    let query: FilterQuery<ProductDocument>;

    if (categoryConditions.length > 0 && extraConditions.length > 0) {
      const andClauses: FilterQuery<ProductDocument>[] = [
        { $or: categoryConditions },
        { $or: extraConditions },
      ];
      if (hasPriceFilter) andClauses.push(priceFilter);
      query = { $and: andClauses };
    } else if (categoryConditions.length > 0) {
      query = { $or: categoryConditions, ...priceFilter };
    } else if (extraConditions.length > 0) {
      query = { $or: extraConditions, ...priceFilter };
    } else {
      query = priceFilter;
    }

    return await this.productModel
      .find(query)
      .sort({ price: 1 })
      .limit(5)
      .exec();
  }

  /**
   * Search products by multiple category terms (OR logic) + price filter
   * Searches in category, name, description, hashtags fields
   */
  async searchByCategories(
    categories: string[],
    maxPrice?: number,
    minPrice?: number,
    limit: number = 5,
  ): Promise<ProductDocument[]> {
    const makeRegex = (val: string) => ({ $regex: val, $options: 'i' });

    const categoryConditions: FilterQuery<ProductDocument>[] = [];
    for (const cat of categories) {
      categoryConditions.push(
        { category: makeRegex(cat) },
        { name: makeRegex(cat) },
        { description: makeRegex(cat) },
        { hashtags: makeRegex(cat) },
        { useCases: makeRegex(cat) },
      );
    }

    const priceCondition: Record<string, number> = {};
    if (maxPrice !== undefined) priceCondition.$lte = maxPrice;
    if (minPrice !== undefined) priceCondition.$gte = minPrice;

    const query: FilterQuery<ProductDocument> =
      categoryConditions.length > 0
        ? {
            $or: categoryConditions,
            ...(Object.keys(priceCondition).length > 0
              ? { price: priceCondition }
              : {}),
          }
        : Object.keys(priceCondition).length > 0
          ? { price: priceCondition }
          : {};

    return await this.productModel
      .find(query)
      .sort({ price: 1 })
      .limit(limit)
      .exec();
  }

  /**
   * Search products by keywords in name, description, hashtags and category
   * @param keywords - Array of keywords to search for
   * @param limit - Maximum number of results (default: 5)
   */
  async searchByKeywords(
    keywords: string[],
    limit: number = 5,
    maxPrice?: number,
    minPrice?: number,
  ): Promise<ProductDocument[]> {
    const regexQueries = keywords.map((keyword) => ({
      $or: [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { hashtags: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } },
      ],
    }));

    const priceCondition: Record<string, number> = {};
    if (maxPrice !== undefined) priceCondition.$lte = maxPrice;
    if (minPrice !== undefined) priceCondition.$gte = minPrice;

    const query: FilterQuery<ProductDocument> = {
      $or: regexQueries,
      ...(Object.keys(priceCondition).length > 0
        ? { price: priceCondition }
        : {}),
    };

    return await this.productModel
      .find(query)
      .sort({ price: 1 })
      .limit(limit)
      .exec();
  }

  /**
   * Update a product
   * @param id - Product ID
   * @param updateProductDto - Updated product data
   */
  async update(
    id: string,
    updateProductDto: CreateProductDto,
  ): Promise<ProductDocument | null> {
    return await this.productModel
      .findByIdAndUpdate(id, updateProductDto, { new: true })
      .exec();
  }

  /**
   * Delete a product
   * @param id - Product ID
   */
  async delete(id: string): Promise<ProductDocument | null> {
    return await this.productModel.findByIdAndDelete(id).exec();
  }
}
