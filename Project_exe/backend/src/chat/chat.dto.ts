import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
} from 'class-validator';

/**
 * Data Transfer Object for chat requests
 */
export class ChatRequestDto {
  @IsString()
  @IsNotEmpty()
  message: string;
}

/**
 * Structured answers from the laptop advisor survey
 */
export class AdvisorRequestDto {
  /** Câu 1: mục đích sử dụng (1–5) */
  @IsNumber()
  useCase: number;

  /** Câu 2: ngân sách (1–5) */
  @IsNumber()
  budget: number;

  /** Câu 3: thời gian sử dụng (1–3) */
  @IsNumber()
  duration: number;

  /** Câu 4: ưu tiên (mảng 1–5, tối đa 2 lựa chọn) */
  @IsArray()
  priorities: number[];
}

/**
 * Follow-up action after advisor recommendations
 */
export class AdvisorActionDto {
  /** 1=so sánh, 2=phù hợp nhất, 3=rẻ nhất, 4=làm lại */
  @IsNumber()
  action: number;

  /** Danh sách sản phẩm đã gợi ý (để lọc lại) */
  @IsOptional()
  @IsArray()
  previousProducts?: ProductRecommendation[];
}

/**
 * Compare exactly 2 products against user needs
 */
export class CompareNeedsDto {
  @IsString()
  @IsNotEmpty()
  needs: string;

  @IsArray()
  productIds: string[];
}

/**
 * Data Transfer Object for chat response
 */
export class ChatResponseDto {
  botMessage: string;
  products: ProductRecommendation[];
}

/**
 * Product recommendation structure
 */
export class ProductRecommendation {
  _id: string;
  name: string;
  price: number;
  description: string;
  tiktokVideoUrl: string;
  thumbnailUrl: string;
  category: string;
  reason: string;
  specs: string;
}
