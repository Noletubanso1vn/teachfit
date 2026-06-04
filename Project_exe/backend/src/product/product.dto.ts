import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  IsUrl,
  Min,
} from 'class-validator';

/**
 * Data Transfer Object for creating a new product
 */
export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  useCases?: string[];

  @IsNotEmpty()
  @IsString()
  @IsUrl()
  tiktokVideoUrl: string;

  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @IsOptional()
  @IsString()
  specs?: string;
}

/**
 * Data Transfer Object for product response
 */
export class ProductResponseDto {
  _id: string;
  name: string;
  price: number;
  category?: string;
  description?: string;
  hashtags?: string[];
  useCases?: string[];
  specs?: string;
  tiktokVideoUrl: string;
  thumbnailUrl?: string;
  tiktokClickCount: number;
  createdAt: Date;
}
