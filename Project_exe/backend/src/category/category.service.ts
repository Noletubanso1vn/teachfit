import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}

  async findAll(): Promise<Category[]> {
    return this.categoryModel.find().sort({ name: 1 }).exec();
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoryModel.findOne({
      name: { $regex: new RegExp(`^${dto.name.trim()}$`, 'i') },
    });
    if (existing) {
      throw new ConflictException(`Category "${dto.name}" already exists`);
    }
    const created = new this.categoryModel({ name: dto.name.trim() });
    return created.save();
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const duplicate = await this.categoryModel.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${dto.name.trim()}$`, 'i') },
    });
    if (duplicate) {
      throw new ConflictException(`Category "${dto.name}" already exists`);
    }
    const updated = await this.categoryModel.findByIdAndUpdate(
      id,
      { name: dto.name.trim() },
      { new: true },
    );
    if (!updated) throw new NotFoundException('Category not found');
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.categoryModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Category not found');
  }
}
