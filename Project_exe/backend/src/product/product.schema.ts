import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

/**
 * Product Schema Definition
 * Represents a product linked to a TikTok video
 */
export type ProductDocument = HydratedDocument<Product>;

@Schema()
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  price: number;

  @Prop()
  category: string;

  @Prop()
  description: string;

  @Prop({ type: [String], default: [] })
  hashtags: string[];

  /**
   * Mục đích sử dụng – dùng để advisor tìm kiếm sản phẩm phù hợp
   * Ví dụ: ['gaming', 'học tập', 'văn phòng', 'lập trình', 'thiết kế', 'đồ họa', 'mỏng nhẹ', 'pin lâu']
   */
  @Prop({ type: [String], default: [] })
  useCases: string[];

  @Prop({ required: true })
  tiktokVideoUrl: string;

  @Prop()
  thumbnailUrl: string;

  @Prop()
  specs: string;

  @Prop({ default: 0 })
  tiktokClickCount: number;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
