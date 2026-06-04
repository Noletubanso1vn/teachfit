import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto, ProductResponseDto } from './product.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

/**
 * Product Controller
 * Handles HTTP requests related to products
 * Protected routes require authentication and specific roles
 */
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * POST /api/products
   * Create a new product (Admin Manual Sync)
   * PROTECTED: Only admins can create products
   * @param createProductDto - Product data from admin dashboard
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(@Body() createProductDto: CreateProductDto): Promise<{
    success: boolean;
    message: string;
    data: ProductResponseDto | null;
  }> {
    try {
      const product = await this.productService.create(createProductDto);
      const productObj = product.toObject();
      return {
        success: true,
        message: 'Product created successfully',
        data: {
          ...productObj,
          _id: productObj._id.toString(),
        } as ProductResponseDto,
      };
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to create product';
      return {
        success: false,
        message: errorMessage,
        data: null,
      };
    }
  }

  /**
   * GET /api/products
   * Get all products (public)
   */
  @Get()
  async findAll(): Promise<{
    success: boolean;
    data: ProductResponseDto[];
  }> {
    const products = await this.productService.findAll();
    return {
      success: true,
      data: products.map((p) => {
        const obj = p.toObject();
        return {
          ...obj,
          _id: obj._id.toString(),
        } as ProductResponseDto;
      }),
    };
  }

  /**
   * GET /api/products/top/tiktok
   * Get top products by tiktok click count (public)
   */
  @Get('top/tiktok')
  async topByTiktok(): Promise<{
    success: boolean;
    data: ProductResponseDto[];
  }> {
    const products = await this.productService.findTopByTiktokClicks(4);
    return {
      success: true,
      data: products.map((p) => {
        const obj = p.toObject();
        return { ...obj, _id: obj._id.toString() } as ProductResponseDto;
      }),
    };
  }

  /**
   * POST /api/products/:id/tiktok-click
   * Increment tiktok click count (public)
   */
  @Post(':id/tiktok-click')
  async trackTiktokClick(
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.productService.incrementTiktokClick(id).catch(() => null);
    return { success: true };
  }

  /**
   * GET /api/products/:id
   * Get a single product by ID (public)
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<{
    success: boolean;
    data: ProductResponseDto | null;
    message?: string;
  }> {
    try {
      const product = await this.productService.findOne(id);
      if (!product) {
        return { success: false, data: null, message: 'Product not found' };
      }
      const obj = product.toObject();
      return {
        success: true,
        data: { ...obj, _id: obj._id.toString() } as ProductResponseDto,
      };
    } catch {
      return { success: false, data: null, message: 'Invalid product ID' };
    }
  }

  /**
   * PUT /api/products/:id
   * Update a product
   * PROTECTED: Only admins can update products
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: CreateProductDto,
  ): Promise<{
    success: boolean;
    message: string;
    data: ProductResponseDto | null;
  }> {
    try {
      const product = await this.productService.update(id, updateProductDto);
      if (!product) {
        return {
          success: false,
          message: 'Product not found',
          data: null,
        };
      }
      const productObj = product.toObject();
      return {
        success: true,
        message: 'Product updated successfully',
        data: {
          ...productObj,
          _id: productObj._id.toString(),
        } as ProductResponseDto,
      };
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to update product';
      return {
        success: false,
        message: errorMessage,
        data: null,
      };
    }
  }

  /**
   * DELETE /api/products/:id
   * Delete a product
   * PROTECTED: Only admins can delete products
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async delete(@Param('id') id: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const result = await this.productService.delete(id);
      if (!result) {
        return {
          success: false,
          message: 'Product not found',
        };
      }
      return {
        success: true,
        message: 'Product deleted successfully',
      };
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to delete product';
      return {
        success: false,
        message: errorMessage,
      };
    }
  }
}
