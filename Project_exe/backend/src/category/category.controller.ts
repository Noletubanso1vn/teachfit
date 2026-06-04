import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  /** GET /api/categories — public, used by product form */
  @Get()
  async findAll() {
    const data = await this.categoryService.findAll();
    return { success: true, data };
  }

  /** POST /api/categories — admin only */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(@Body() dto: CreateCategoryDto) {
    try {
      const data = await this.categoryService.create(dto);
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message: error?.message || 'Failed to create category',
      };
    }
  }

  /** PUT /api/categories/:id — admin only */
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    try {
      const data = await this.categoryService.update(id, dto);
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message: error?.message || 'Failed to update category',
      };
    }
  }

  /** DELETE /api/categories/:id — admin only */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    try {
      await this.categoryService.remove(id);
      return { success: true, message: 'Category deleted' };
    } catch (error: any) {
      return {
        success: false,
        message: error?.message || 'Failed to delete category',
      };
    }
  }
}
