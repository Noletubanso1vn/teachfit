import { BadRequestException, Injectable } from '@nestjs/common';
import { ProductService } from '../product/product.service';
import { ProductDocument } from '../product/product.schema';
import {
  ChatResponseDto,
  CompareNeedsDto,
  ProductRecommendation,
} from './chat.dto';

/**
 * Chat Service
 * AI Laptop Advisor – chỉ tư vấn laptop, phân tích yêu cầu người dùng
 * và trả về danh sách laptop phù hợp nhất.
 */
@Injectable()
export class ChatService {
  constructor(private readonly productService: ProductService) {}

  /**
   * Xử lý tin nhắn người dùng và trả về gợi ý laptop
   * @param message - Câu hỏi của người dùng
   */
  async processMessage(message: string): Promise<ChatResponseDto> {
    const lowerMsg = message.toLowerCase();

    // Nếu hỏi về sản phẩm khác (không phải laptop), từ chối lịch sự
    if (
      !this.isLaptopRelated(lowerMsg) &&
      this.isOtherProductRelated(lowerMsg)
    ) {
      return {
        botMessage:
          'Xin lỗi, hệ thống hiện tại chỉ hỗ trợ tư vấn **laptop**. ' +
          'Bạn có muốn mình giúp tìm laptop phù hợp với nhu cầu của bạn không? 😊',
        products: [],
      };
    }

    // Trích xuất các thông tin từ tin nhắn
    const priceInfo = this.extractPriceRange(lowerMsg);
    const useCase = this.extractUseCase(lowerMsg);
    const brand = this.extractBrand(lowerMsg);
    const specs = this.extractSpecs(lowerMsg);

    // Nếu không có đủ thông tin rõ ràng → hỏi thêm
    const hasIntent =
      useCase ||
      brand ||
      specs.length > 0 ||
      priceInfo.maxPrice ||
      priceInfo.minPrice;

    if (!hasIntent) {
      return {
        botMessage: this.generateClarifyingQuestion(),
        products: [],
      };
    }

    // Xây dựng danh sách từ khoá tìm kiếm, luôn bắt đầu bằng "laptop"
    const searchTerms: string[] = ['laptop'];
    if (useCase) searchTerms.push(useCase);
    if (brand) searchTerms.push(brand);
    searchTerms.push(...specs);

    // Tìm kiếm sản phẩm
    let products: ProductDocument[] =
      await this.productService.searchByCategories(
        searchTerms,
        priceInfo.maxPrice || undefined,
        priceInfo.minPrice || undefined,
        10,
      );

    // Fallback: tìm theo từ khoá nếu không có kết quả
    if (products.length === 0) {
      products = await this.productService.searchByKeywords(
        searchTerms,
        10,
        priceInfo.maxPrice,
        priceInfo.minPrice,
      );
    }

    // Giới hạn tối đa 10 sản phẩm, gắn lý do cho từng laptop
    const recommendations: ProductRecommendation[] = products
      .slice(0, 10)
      .map((p) => ({
        _id: p._id.toString(),
        name: p.name,
        price: p.price,
        description: p.description || '',
        tiktokVideoUrl: p.tiktokVideoUrl,
        thumbnailUrl: p.thumbnailUrl || '',
        category: p.category || '',
        reason: this.generateReason(p, useCase, priceInfo, brand),
        specs: this.extractProductSpecs(p),
      }));

    const botMessage = this.generateBotMessage(
      recommendations,
      useCase,
      priceInfo,
      brand,
    );

    return { botMessage, products: recommendations };
  }

  // ─────────────────────────────────────────────
  // Intent detection
  // ─────────────────────────────────────────────

  /** Kiểm tra tin nhắn có liên quan đến laptop không */
  private isLaptopRelated(message: string): boolean {
    const keywords = [
      'laptop',
      'máy tính xách tay',
      'notebook',
      'macbook',
      'ultrabook',
      'gaming',
      'văn phòng',
      'office',
      'học tập',
      'thiết kế',
      'đồ họa',
      'graphic',
      'design',
      'lập trình',
      'coding',
      'developer',
      'asus',
      'lenovo',
      'dell',
      'hp',
      'acer',
      'msi',
      'apple',
      'gigabyte',
      'lg gram',
      'razer',
      'huawei',
      'xiaomi',
      'cpu',
      'ram',
      'ssd',
      'gpu',
      'rtx',
      'gtx',
      'i5',
      'i7',
      'i9',
      'ryzen',
      'intel',
      'amd',
      'màn hình',
      'pin',
      'battery',
    ];
    return keywords.some((k) => message.includes(k));
  }

  /** Kiểm tra tin nhắn có hỏi về sản phẩm khác không */
  private isOtherProductRelated(message: string): boolean {
    const otherKeywords = [
      'điện thoại',
      'smartphone',
      'iphone',
      'samsung galaxy',
      'oppo',
      'vivo',
      'tablet',
      'ipad',
      'máy tính bảng',
      'tai nghe',
      'headphone',
      'earphone',
      'airpods',
      'chuột',
      'mouse',
      'bàn phím',
      'keyboard',
      'tivi',
      'smart tv',
      'tủ lạnh',
      'máy giặt',
      'điều hòa',
      'son môi',
      'lipstick',
      'makeup',
      'skincare',
      'serum',
      'kem dưỡng',
      'giày',
      'shoes',
      'sneaker',
      'quần áo',
      'thời trang',
      'váy',
      'camera',
      'máy ảnh',
      'đồng hồ',
      'watch',
    ];
    return otherKeywords.some((k) => message.includes(k));
  }

  // ─────────────────────────────────────────────
  // Trích xuất thông tin từ câu hỏi
  // ─────────────────────────────────────────────

  /** Trích xuất mục đích sử dụng */
  private extractUseCase(message: string): string | undefined {
    if (/gaming|game|chơi game|esports|fps|moba|battle royale/.test(message))
      return 'gaming';
    if (/văn phòng|office|công sở|làm việc|excel|word|powerpoint/.test(message))
      return 'văn phòng';
    if (/học tập|sinh viên|student|học sinh|đại học/.test(message))
      return 'học tập';
    if (
      /thiết kế|đồ họa|graphic|design|render|3d|photoshop|illustrator|video editing|chỉnh video/.test(
        message,
      )
    )
      return 'đồ họa';
    if (/lập trình|coding|developer|dev|programming|code/.test(message))
      return 'lập trình';
    return undefined;
  }

  /** Trích xuất thương hiệu */
  private extractBrand(message: string): string | undefined {
    const brands = [
      'asus',
      'lenovo',
      'dell',
      'hp',
      'acer',
      'msi',
      'apple',
      'macbook',
      'gigabyte',
      'lg gram',
      'razer',
      'samsung',
      'huawei',
      'xiaomi',
    ];
    for (const brand of brands) {
      if (message.includes(brand)) return brand;
    }
    return undefined;
  }

  /** Trích xuất yêu cầu cấu hình (CPU, GPU, RAM, SSD) */
  private extractSpecs(message: string): string[] {
    const specs: string[] = [];
    const specMap: Array<[RegExp, string]> = [
      [/\bi5\b|core i5/, 'i5'],
      [/\bi7\b|core i7/, 'i7'],
      [/\bi9\b|core i9/, 'i9'],
      [/ryzen\s*5/, 'ryzen 5'],
      [/ryzen\s*7/, 'ryzen 7'],
      [/ryzen\s*9/, 'ryzen 9'],
      [/rtx\s*4050/, 'rtx 4050'],
      [/rtx\s*4060/, 'rtx 4060'],
      [/rtx\s*4070/, 'rtx 4070'],
      [/rtx\s*4080/, 'rtx 4080'],
      [/rtx\s*4090/, 'rtx 4090'],
      [/rtx\s*3050/, 'rtx 3050'],
      [/rtx\s*3060/, 'rtx 3060'],
      [/rtx\s*3070/, 'rtx 3070'],
      [/16\s*gb\s*ram|ram\s*16\s*gb|16gb/, '16GB'],
      [/32\s*gb\s*ram|ram\s*32\s*gb|32gb/, '32GB'],
      [/8\s*gb\s*ram|ram\s*8\s*gb|8gb/, '8GB'],
      [/512\s*gb\s*ssd|ssd\s*512/, '512GB'],
      [/1\s*tb\s*ssd|ssd\s*1\s*tb|1tb/, '1TB'],
    ];
    for (const [pattern, label] of specMap) {
      if (pattern.test(message)) specs.push(label);
    }
    return specs;
  }

  // ─────────────────────────────────────────────
  // Trích xuất khoảng giá (giữ nguyên logic cũ)
  // ─────────────────────────────────────────────

  /**
   * Trích xuất khoảng giá từ tin nhắn (hỗ trợ tiếng Việt & tiếng Anh)
   * Ví dụ: "dưới 20 triệu", "từ 15 đến 25 triệu", "under 30 million"
   */
  private extractPriceRange(message: string): {
    maxPrice?: number;
    minPrice?: number;
  } {
    const result: { maxPrice?: number; minPrice?: number } = {};
    const parseMillionValue = (rawValue: string): number => {
      const normalized = rawValue.replace(',', '.');
      return parseFloat(normalized) * 1_000_000;
    };

    // "dưới / không quá / under / below X triệu/million"
    const underMatch = message.match(
      /(?:under|below|dưới|không quá)\s*(\d+(?:[.,]\d+)?)\s*(?:million|triệu|tr)?/i,
    );
    if (underMatch) result.maxPrice = parseMillionValue(underMatch[1]);

    // "trên / over / above / từ X triệu/million" (only as lower bound when no range)
    const aboveMatch = message.match(
      /(?:above|over|trên)\s*(\d+(?:[.,]\d+)?)\s*(?:million|triệu|tr)?/i,
    );
    if (aboveMatch) result.minPrice = parseMillionValue(aboveMatch[1]);

    // "từ X đến/to/- Y triệu/million"
    const rangeMatch = message.match(
      /(?:from|từ)\s*(\d+(?:[.,]\d+)?)\s*(?:to|đến|-)\s*(\d+(?:[.,]\d+)?)\s*(?:million|triệu|tr)?/i,
    );
    if (rangeMatch) {
      result.minPrice = parseMillionValue(rangeMatch[1]);
      result.maxPrice = parseMillionValue(rangeMatch[2]);
    }

    // Simple "X triệu/million" → treat as upper bound
    if (!result.maxPrice && !result.minPrice) {
      const simpleMatch = message.match(
        /(\d+(?:[.,]\d+)?)\s*(?:million|triệu|tr)/i,
      );
      if (simpleMatch) result.maxPrice = parseMillionValue(simpleMatch[1]);
    }

    return result;
  }

  // ─────────────────────────────────────────────
  // Câu hỏi làm rõ & tạo phản hồi
  // ─────────────────────────────────────────────

  /** Trả về câu hỏi làm rõ khi chưa đủ thông tin */
  private generateClarifyingQuestion(): string {
    return (
      'Mình có thể giúp bạn tìm **laptop phù hợp nhất**! 😊\n\n' +
      'Để tư vấn chính xác hơn, bạn cho mình biết thêm:\n' +
      '- 🎯 **Mục đích sử dụng**: Chơi game, văn phòng, học tập hay thiết kế đồ họa?\n' +
      '- 💰 **Ngân sách**: Bạn mong muốn khoảng bao nhiêu triệu?\n' +
      '- 🏷️ **Thương hiệu**: Bạn có thích thương hiệu nào không? (ASUS, Dell, Lenovo, HP, Acer...)'
    );
  }

  /**
   * Tạo thông điệp phản hồi dạng bảng markdown cho người dùng
   */
  private generateBotMessage(
    recommendations: ProductRecommendation[],
    useCase?: string,
    priceInfo?: { maxPrice?: number; minPrice?: number },
    brand?: string,
  ): string {
    if (recommendations.length === 0) {
      return (
        'Mình không tìm thấy laptop nào phù hợp với yêu cầu của bạn. 😔\n' +
        'Hãy thử điều chỉnh yêu cầu hoặc tăng ngân sách nhé!\n\n' +
        '**Gợi ý:**\n' +
        '- Thử mở rộng khoảng giá\n' +
        '- Bỏ bớt yêu cầu cấu hình\n' +
        '- Thử thương hiệu khác'
      );
    }

    const useCaseEmoji: Record<string, string> = {
      gaming: '🎮',
      'văn phòng': '💼',
      'học tập': '📚',
      'đồ họa': '🎨',
      'lập trình': '💻',
    };

    const emoji = useCase ? (useCaseEmoji[useCase] ?? '💻') : '💻';
    const useCaseLabel = useCase
      ? `laptop ${useCase}`
      : brand
        ? `laptop ${brand.toUpperCase()}`
        : 'laptop';

    let priceNote = '';
    if (priceInfo?.minPrice && priceInfo?.maxPrice) {
      priceNote = ` trong tầm giá **${priceInfo.minPrice / 1_000_000}–${priceInfo.maxPrice / 1_000_000} triệu**`;
    } else if (priceInfo?.maxPrice) {
      priceNote = ` dưới **${priceInfo.maxPrice / 1_000_000} triệu**`;
    } else if (priceInfo?.minPrice) {
      priceNote = ` trên **${priceInfo.minPrice / 1_000_000} triệu**`;
    }

    const header = `${emoji} Dưới đây là **${recommendations.length} ${useCaseLabel}** được đề xuất${priceNote}:\n`;

    return header.trim();
  }

  /**
   * Trích xuất thông số cấu hình chính từ tên/mô tả sản phẩm
   * Ví dụ: "Intel i7-13700H • RTX 4060 • RAM 16GB • SSD 512GB"
   */
  private extractProductSpecs(product: ProductDocument): string {
    const combined =
      `${product.name} ${product.description || ''}`.toLowerCase();
    const parts: string[] = [];

    // ── CPU (với model cụ thể nếu có) ──────────────────────────────
    const cpuPatterns: Array<{
      re: RegExp;
      label: (m: RegExpMatchArray) => string;
    }> = [
      {
        re: /core\s*i9[-\s]?(\d{4,6}[a-z]*)/i,
        label: (m) => `Intel i9-${m[1].toUpperCase()}`,
      },
      {
        re: /core\s*i7[-\s]?(\d{4,6}[a-z]*)/i,
        label: (m) => `Intel i7-${m[1].toUpperCase()}`,
      },
      {
        re: /core\s*i5[-\s]?(\d{4,6}[a-z]*)/i,
        label: (m) => `Intel i5-${m[1].toUpperCase()}`,
      },
      {
        re: /core\s*i3[-\s]?(\d{4,6}[a-z]*)/i,
        label: (m) => `Intel i3-${m[1].toUpperCase()}`,
      },
      {
        re: /ryzen\s*9[-\s]?(\d{4}[a-z]*)/i,
        label: (m) => `AMD Ryzen 9 ${m[1].toUpperCase()}`,
      },
      {
        re: /ryzen\s*7[-\s]?(\d{4}[a-z]*)/i,
        label: (m) => `AMD Ryzen 7 ${m[1].toUpperCase()}`,
      },
      {
        re: /ryzen\s*5[-\s]?(\d{4}[a-z]*)/i,
        label: (m) => `AMD Ryzen 5 ${m[1].toUpperCase()}`,
      },
      {
        re: /apple\s*(m[123])\s*(pro|max|ultra)?/i,
        label: (m) =>
          `Apple ${m[1].toUpperCase()}${m[2] ? ' ' + m[2].charAt(0).toUpperCase() + m[2].slice(1) : ''}`,
      },
    ];
    let cpuFound = false;
    for (const { re, label } of cpuPatterns) {
      const m = combined.match(re);
      if (m) {
        parts.push(label(m));
        cpuFound = true;
        break;
      }
    }
    // Fallback CPU (không có model cụ thể)
    if (!cpuFound) {
      if (/\bi9\b/.test(combined)) parts.push('Intel Core i9');
      else if (/\bi7\b/.test(combined)) parts.push('Intel Core i7');
      else if (/\bi5\b/.test(combined)) parts.push('Intel Core i5');
      else if (/\bi3\b/.test(combined)) parts.push('Intel Core i3');
      else if (/ryzen\s*9/.test(combined)) parts.push('AMD Ryzen 9');
      else if (/ryzen\s*7/.test(combined)) parts.push('AMD Ryzen 7');
      else if (/ryzen\s*5/.test(combined)) parts.push('AMD Ryzen 5');
    }

    // ── GPU ────────────────────────────────────────────────────────
    const gpuList: Array<[RegExp, string]> = [
      [/rtx\s*4090/i, 'RTX 4090'],
      [/rtx\s*4080/i, 'RTX 4080'],
      [/rtx\s*4070/i, 'RTX 4070'],
      [/rtx\s*4060/i, 'RTX 4060'],
      [/rtx\s*4050/i, 'RTX 4050'],
      [/rtx\s*3080/i, 'RTX 3080'],
      [/rtx\s*3070/i, 'RTX 3070'],
      [/rtx\s*3060/i, 'RTX 3060'],
      [/rtx\s*3050/i, 'RTX 3050'],
      [/gtx\s*1660/i, 'GTX 1660'],
      [/gtx\s*1650/i, 'GTX 1650'],
      [/radeon\s*rx/i, 'AMD Radeon RX'],
      [/iris\s*xe/i, 'Intel Iris Xe'],
      [/intel\s*arc/i, 'Intel Arc'],
    ];
    for (const [re, label] of gpuList) {
      if (re.test(combined)) {
        parts.push(label);
        break;
      }
    }

    // ── RAM ────────────────────────────────────────────────────────
    const ramMatch =
      combined.match(/(\d+)\s*gb\s*(?:ram|lpddr|ddr)/i) ??
      combined.match(/ram\s*(\d+)\s*gb/i) ??
      combined.match(/(\d+)gb\s*ram/i);
    if (ramMatch) {
      parts.push(`RAM ${ramMatch[1]}GB`);
    } else if (/\b32\s*gb\b/.test(combined)) parts.push('RAM 32GB');
    else if (/\b16\s*gb\b/.test(combined)) parts.push('RAM 16GB');
    else if (/\b8\s*gb\b/.test(combined)) parts.push('RAM 8GB');

    // ── SSD / Storage ──────────────────────────────────────────────
    const ssdMatch =
      combined.match(/(\d+)\s*gb\s*ssd/i) ??
      combined.match(/ssd\s*(\d+)\s*gb/i) ??
      combined.match(/(\d+)\s*tb\s*ssd/i) ??
      combined.match(/ssd\s*(\d+)\s*tb/i);
    if (ssdMatch) {
      const unit = ssdMatch[0].toLowerCase().includes('tb') ? 'TB' : 'GB';
      parts.push(`SSD ${ssdMatch[1]}${unit}`);
    } else if (/512\s*gb/.test(combined)) parts.push('SSD 512GB');
    else if (/256\s*gb/.test(combined)) parts.push('SSD 256GB');
    else if (/1\s*tb/.test(combined)) parts.push('SSD 1TB');

    // ── Màn hình ───────────────────────────────────────────────────
    if (/oled/.test(combined)) parts.push('OLED');
    else if (/mini[-\s]?led/.test(combined)) parts.push('Mini-LED');

    // ── Refresh rate ───────────────────────────────────────────────
    const hzMatch = combined.match(/(\d+)\s*hz/);
    if (hzMatch && parseInt(hzMatch[1]) >= 120) parts.push(`${hzMatch[1]}Hz`);

    return parts.length > 0 ? parts.join(' • ') : 'Xem mô tả sản phẩm';
  }

  /**
   * Tạo lý do đề xuất cho từng laptop dựa trên yêu cầu người dùng
   */
  private generateReason(
    product: ProductDocument,
    useCase?: string,
    priceInfo?: { maxPrice?: number; minPrice?: number },
    brand?: string,
  ): string {
    const reasons: string[] = [];
    const desc = (product.description || '').toLowerCase();
    const name = product.name.toLowerCase();
    const combined = `${name} ${desc}`;

    // Lý do theo mục đích sử dụng
    if (useCase === 'gaming') {
      if (
        /rtx\s*40[5-9]0|rtx\s*4060|rtx\s*4070|rtx\s*4080|rtx\s*4090/.test(
          combined,
        )
      )
        reasons.push('GPU RTX 40-series, chơi game siêu mượt');
      else if (/rtx\s*30[5-9]0|rtx\s*3060|rtx\s*3070|rtx\s*3080/.test(combined))
        reasons.push('GPU RTX 30-series đủ mạnh cho gaming');
      else reasons.push('Cấu hình phù hợp cho gaming');
    } else if (useCase === 'văn phòng') {
      reasons.push('Thiết kế gọn nhẹ, lý tưởng làm việc văn phòng');
    } else if (useCase === 'học tập') {
      reasons.push('Phù hợp học tập, mang đi dễ dàng');
    } else if (useCase === 'đồ họa') {
      if (/rtx|quadro|arc/.test(combined))
        reasons.push('GPU mạnh, render đồ họa nhanh');
      else reasons.push('Đáp ứng tốt nhu cầu thiết kế đồ họa');
    } else if (useCase === 'lập trình') {
      reasons.push('Cấu hình ổn định, phù hợp lập trình');
    }

    // Lý do theo CPU
    if (/i9|ryzen\s*9/.test(combined))
      reasons.push('CPU flagship, xử lý đa nhiệm đỉnh cao');
    else if (/i7|ryzen\s*7/.test(combined))
      reasons.push('CPU i7/Ryzen 7 mạnh mẽ');
    else if (/i5|ryzen\s*5/.test(combined))
      reasons.push('CPU i5/Ryzen 5 cân đối hiệu năng');

    // Lý do theo RAM
    if (/32\s*gb/.test(combined)) reasons.push('RAM 32GB dồi dào');
    else if (/16\s*gb/.test(combined))
      reasons.push('RAM 16GB thoải mái đa nhiệm');

    // Lý do theo màn hình
    if (/oled/.test(combined)) reasons.push('Màn hình OLED sắc nét, màu đẹp');
    else if (/ips/.test(combined)) reasons.push('Màn hình IPS góc rộng');
    else if (/144hz|165hz|240hz/.test(combined))
      reasons.push('Màn hình tần số cao');

    // Lý do theo pin
    if (/\d+\s*wh|pin\s*trâu|long\s*battery|battery\s*life/.test(combined))
      reasons.push('Pin bền, dùng cả ngày');

    // Lý do theo tầm giá
    if (priceInfo?.maxPrice && product.price <= priceInfo.maxPrice * 0.85) {
      reasons.push('Giá tốt trong tầm tiền');
    }

    // Lý do theo thương hiệu
    if (brand && (name.includes(brand) || desc.includes(brand))) {
      const brandDisplay = brand.charAt(0).toUpperCase() + brand.slice(1);
      reasons.push(`Thương hiệu ${brandDisplay} uy tín`);
    }

    // Mặc định nếu không có lý do cụ thể → dùng mô tả sản phẩm
    if (reasons.length === 0) {
      if (product.description && product.description.trim().length > 0) {
        const shortDesc = product.description.trim();
        reasons.push(
          shortDesc.length > 100 ? shortDesc.slice(0, 97) + '…' : shortDesc,
        );
      } else {
        reasons.push('Được đánh giá cao bởi người dùng');
      }
    }

    return reasons.slice(0, 3).join(' • ');
  }

  /**
   * So sánh chính xác 2 laptop theo nhu cầu người dùng và chọn máy phù hợp hơn
   */
  async processCompareNeeds(dto: CompareNeedsDto): Promise<ChatResponseDto> {
    const needs = dto.needs?.trim();
    if (!needs) {
      throw new BadRequestException('Vui lòng nhập nhu cầu sử dụng.');
    }

    if (!Array.isArray(dto.productIds) || dto.productIds.length !== 2) {
      throw new BadRequestException(
        'So sánh theo nhu cầu yêu cầu đúng 2 sản phẩm.',
      );
    }

    const [idA, idB] = dto.productIds;
    const [productA, productB] = await Promise.all([
      this.productService.findOne(idA),
      this.productService.findOne(idB),
    ]);

    if (!productA || !productB) {
      throw new BadRequestException('Không tìm thấy một trong hai sản phẩm.');
    }

    const lowerNeeds = needs.toLowerCase();
    const extracted = {
      useCase: this.extractUseCase(lowerNeeds),
      brand: this.extractBrand(lowerNeeds),
      specs: this.extractSpecs(lowerNeeds),
      priceInfo: this.extractPriceRange(lowerNeeds),
    };

    const scoreA = this.scoreProductAgainstNeeds(
      productA,
      lowerNeeds,
      extracted,
    );
    const scoreB = this.scoreProductAgainstNeeds(
      productB,
      lowerNeeds,
      extracted,
    );

    const winnerIsA =
      scoreA.total > scoreB.total ||
      (scoreA.total === scoreB.total && productA.price <= productB.price);

    const winner = winnerIsA ? productA : productB;
    const loser = winnerIsA ? productB : productA;
    const winnerScore = winnerIsA ? scoreA : scoreB;
    const loserScore = winnerIsA ? scoreB : scoreA;

    const winnerReason = winnerScore.reasons.slice(0, 3).join(' • ');
    const loserReason = loserScore.reasons.slice(0, 2).join(' • ');

    const toRecommendation = (
      product: ProductDocument,
      reason: string,
    ): ProductRecommendation => ({
      _id: product._id.toString(),
      name: product.name,
      price: product.price,
      description: product.description || '',
      tiktokVideoUrl: product.tiktokVideoUrl,
      thumbnailUrl: product.thumbnailUrl || '',
      category: product.category || '',
      reason,
      specs: this.extractProductSpecs(product),
    });

    const botMessage =
      `🧠 **AI đã so sánh theo nhu cầu của bạn:** ${needs}\n\n` +
      `✅ **Đề xuất phù hợp hơn:** **${winner.name}** (${winnerScore.total} điểm)\n` +
      `📌 Lý do: ${winnerReason}\n\n` +
      `🔎 **Sản phẩm còn lại:** ${loser.name} (${loserScore.total} điểm)\n` +
      `• Điểm nổi bật: ${loserReason}`;

    return {
      botMessage,
      products: [
        toRecommendation(winner, `Phù hợp hơn với nhu cầu: ${winnerReason}`),
        toRecommendation(loser, `Phương án thay thế: ${loserReason}`),
      ],
    };
  }

  private scoreProductAgainstNeeds(
    product: ProductDocument,
    lowerNeeds: string,
    extracted: {
      useCase?: string;
      brand?: string;
      specs: string[];
      priceInfo: { maxPrice?: number; minPrice?: number };
    },
  ): { total: number; reasons: string[] } {
    let total = 0;
    const reasons: string[] = [];

    const combined = [
      product.name,
      product.description || '',
      product.specs || '',
      ...(product.hashtags || []),
      ...(product.useCases || []),
      product.category || '',
    ]
      .join(' ')
      .toLowerCase();

    if (extracted.useCase) {
      if (extracted.useCase === 'gaming') {
        if (/rtx\s*40|rtx\s*30|gaming|165hz|144hz/.test(combined)) {
          total += 28;
          reasons.push('khớp nhu cầu gaming với GPU/tần số quét cao');
        } else {
          total += 10;
          reasons.push('đáp ứng mức cơ bản cho nhu cầu gaming');
        }
      } else if (extracted.useCase === 'đồ họa') {
        if (/rtx|quadro|arc|oled|100%\s*srgb/.test(combined)) {
          total += 26;
          reasons.push('phù hợp thiết kế đồ họa nhờ GPU/màn hình tốt');
        } else {
          total += 10;
          reasons.push('đáp ứng tương đối cho tác vụ đồ họa');
        }
      } else if (extracted.useCase === 'lập trình') {
        if (/i7|i9|ryzen\s*7|ryzen\s*9|16\s*gb|32\s*gb/.test(combined)) {
          total += 24;
          reasons.push('phù hợp lập trình với CPU và RAM tốt');
        } else {
          total += 11;
          reasons.push('đủ dùng cho lập trình cơ bản');
        }
      } else if (
        extracted.useCase === 'văn phòng' ||
        extracted.useCase === 'học tập'
      ) {
        if (/mỏng nhẹ|ultrabook|pin|battery|1\.[0-5]\s*kg/.test(combined)) {
          total += 22;
          reasons.push('hợp văn phòng/học tập nhờ gọn nhẹ và pin tốt');
        } else {
          total += 12;
          reasons.push('phù hợp nhu cầu văn phòng/học tập');
        }
      }
    }

    if (extracted.priceInfo.minPrice || extracted.priceInfo.maxPrice) {
      const min = extracted.priceInfo.minPrice ?? 0;
      const max = extracted.priceInfo.maxPrice ?? Number.MAX_SAFE_INTEGER;
      if (product.price >= min && product.price <= max) {
        total += 20;
        reasons.push('nằm trong tầm ngân sách mong muốn');
      } else if (
        extracted.priceInfo.maxPrice &&
        product.price <= extracted.priceInfo.maxPrice * 1.1
      ) {
        total += 8;
        reasons.push('giá nhỉnh nhẹ nhưng vẫn gần ngân sách');
      }
    }

    if (extracted.brand) {
      if (combined.includes(extracted.brand)) {
        total += 10;
        reasons.push(`đúng thương hiệu ưu tiên ${extracted.brand}`);
      }
    }

    for (const spec of extracted.specs.slice(0, 3)) {
      if (combined.includes(spec.toLowerCase())) {
        total += 7;
      }
    }
    if (extracted.specs.length > 0) {
      reasons.push('khớp thêm các yêu cầu cấu hình cụ thể');
    }

    if (/pin|battery|trâu|lâu/.test(lowerNeeds)) {
      if (/pin|battery|60\s*wh|70\s*wh|80\s*wh/.test(combined)) {
        total += 8;
        reasons.push('ưu tiên pin tốt đúng nhu cầu');
      }
    }

    if (/nhẹ|mỏng|di chuyển|mang đi/.test(lowerNeeds)) {
      if (/mỏng nhẹ|ultrabook|1\.[0-5]\s*kg/.test(combined)) {
        total += 8;
        reasons.push('tối ưu tính di động');
      }
    }

    if (/màn hình|oled|đẹp|hiển thị|srgb|refresh|hz/.test(lowerNeeds)) {
      if (
        /oled|ips|2k|4k|100%\s*srgb|120\s*hz|144\s*hz|165\s*hz/.test(combined)
      ) {
        total += 8;
        reasons.push('màn hình phù hợp ưu tiên hiển thị');
      }
    }

    if (/hiệu năng|mạnh|render|đa nhiệm/.test(lowerNeeds)) {
      if (/i7|i9|ryzen\s*7|ryzen\s*9|rtx|32\s*gb/.test(combined)) {
        total += 8;
        reasons.push('đáp ứng ưu tiên hiệu năng cao');
      }
    }

    if (/giá rẻ|tiết kiệm|hợp lý/.test(lowerNeeds)) {
      if (product.price <= 15_000_000) {
        total += 6;
        reasons.push('giá thành tốt cho tiêu chí tiết kiệm');
      }
    }

    if (reasons.length === 0) {
      reasons.push(
        this.generateReason(product, extracted.useCase).split(' • ')[0],
      );
    }

    return { total: Math.min(100, total), reasons };
  }

  // ─────────────────────────────────────────────
  // Laptop Advisor – Guided Survey Flow
  // ─────────────────────────────────────────────

  /**
   * Xử lý kết quả bộ câu hỏi khảo sát và trả về gợi ý laptop
   */
  async processAdvisorSurvey(dto: {
    useCase: number;
    budget: number;
    duration: number;
    priorities: number[];
  }): Promise<ChatResponseDto> {
    const useCase = dto.useCase;
    const budget = dto.budget;
    const duration = dto.duration;
    const priorities = dto.priorities;

    // Map lựa chọn → ngân sách
    const budgetRanges: Record<
      number,
      { min?: number; max?: number; label: string }
    > = {
      1: { max: 10_000_000, label: 'dưới 10 triệu' },
      2: { min: 10_000_000, max: 15_000_000, label: '10–15 triệu' },
      3: { min: 15_000_000, max: 20_000_000, label: '15–20 triệu' },
      4: { min: 20_000_000, max: 30_000_000, label: '20–30 triệu' },
      5: { min: 30_000_000, label: 'trên 30 triệu' },
    };

    const useCaseLabels: Record<number, string> = {
      1: 'Học tập / Văn phòng',
      2: 'Lập trình / IT',
      3: 'Thiết kế / Đồ họa',
      4: 'Chơi game',
      5: 'Đa mục đích',
    };

    const durationLabels: Record<number, string> = {
      1: '1–2 năm',
      2: '3–4 năm',
      3: 'Càng lâu càng tốt',
    };

    const priorityLabels: Record<number, string> = {
      1: 'Hiệu năng mạnh',
      2: 'Pin lâu',
      3: 'Nhẹ, dễ mang',
      4: 'Màn hình đẹp',
      5: 'Giá hợp lý',
    };

    const budgetInfo = budgetRanges[budget] ?? { label: 'không xác định' };
    const useCaseKeywords = this.getAdvisorUseCaseKeywords(useCase);
    const searchTerms = ['laptop', ...useCaseKeywords];

    // Thêm từ khoá dựa trên ưu tiên
    if (priorities.includes(1)) searchTerms.push('i7', 'i9', 'ryzen 7');
    if (priorities.includes(4)) searchTerms.push('oled', 'ips');
    if (priorities.includes(3)) searchTerms.push('mỏng nhẹ', 'ultrabook');

    let products: ProductDocument[] =
      await this.productService.searchByCategories(
        searchTerms,
        budgetInfo.max,
        budgetInfo.min,
        10,
      );

    if (products.length === 0) {
      products = await this.productService.searchByKeywords(
        ['laptop', ...useCaseKeywords],
        10,
        budgetInfo.max,
        budgetInfo.min,
      );
    }

    const recommendations: ProductRecommendation[] = products
      .slice(0, 10)
      .map((p) => ({
        _id: p._id.toString(),
        name: p.name,
        price: p.price,
        description: p.description || '',
        tiktokVideoUrl: p.tiktokVideoUrl,
        thumbnailUrl: p.thumbnailUrl || '',
        category: p.category || '',
        reason: this.generateAdvisorReason(p, useCase),
        specs: this.extractProductSpecs(p),
      }));

    // Tóm tắt nhu cầu
    const priorityText = priorities
      .slice(0, 2)
      .map((p) => priorityLabels[p] ?? '')
      .filter(Boolean)
      .join(' + ');

    const summary =
      `📋 **Tóm tắt nhu cầu của bạn:**\n` +
      `- 🎯 **Mục đích:** ${useCaseLabels[useCase] ?? 'Không xác định'}\n` +
      `- 💰 **Ngân sách:** ${budgetInfo.label}\n` +
      `- ⏳ **Thời gian dùng:** ${durationLabels[duration] ?? 'Không xác định'}\n` +
      `- ⭐ **Ưu tiên:** ${priorityText || 'Không chọn'}\n\n` +
      this.generateAdvisorSpecRecommendation(
        useCase,
        budget,
        duration,
        priorities,
      ) +
      (recommendations.length > 0
        ? `\n\n💻 Mình đã tìm được **${recommendations.length} laptop phù hợp** cho bạn:`
        : `\n\n😔 Hiện tại chưa có laptop nào phù hợp trong khoảng giá này. Hãy thử mở rộng ngân sách nhé!`);

    return { botMessage: summary, products: recommendations };
  }

  /**
   * Xử lý hành động sau khi đề xuất
   */
  processAdvisorAction(
    action: number,
    previousProducts: ProductRecommendation[],
  ): ChatResponseDto {
    if (action === 4) {
      return {
        botMessage: '__RESTART__',
        products: [],
      };
    }

    if (action === 3) {
      // Laptop rẻ nhất
      const sorted = [...previousProducts].sort((a, b) => a.price - b.price);
      const cheapest = sorted[0];
      if (!cheapest) {
        return {
          botMessage: 'Không có dữ liệu để so sánh.',
          products: [],
        };
      }
      return {
        botMessage:
          `💰 **Laptop rẻ nhất** trong danh sách:\n\n` +
          `**${cheapest.name}** — ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cheapest.price)}\n` +
          `📌 Lý do: ${cheapest.reason}`,
        products: [cheapest],
      };
    }

    if (action === 2) {
      // Phù hợp nhất = laptop đầu tiên trong danh sách (đã được xếp theo độ phù hợp)
      const best = previousProducts[0];
      if (!best) {
        return {
          botMessage: 'Không có dữ liệu để so sánh.',
          products: [],
        };
      }
      return {
        botMessage:
          `🏆 **Laptop phù hợp nhất** với nhu cầu của bạn:\n\n` +
          `**${best.name}**\n` +
          `📌 Lý do: ${best.reason}`,
        products: [best],
      };
    }

    if (action === 1) {
      // So sánh – hiển thị lại toàn bộ danh sách
      return {
        botMessage:
          '🔍 Dưới đây là **bảng so sánh** toàn bộ laptop được đề xuất:',
        products: previousProducts,
      };
    }

    return { botMessage: 'Hành động không hợp lệ.', products: [] };
  }

  /** Lấy từ khoá tìm kiếm theo mục đích sử dụng */
  private getAdvisorUseCaseKeywords(useCase: number): string[] {
    const map: Record<number, string[]> = {
      1: ['văn phòng', 'học tập', 'office'],
      2: ['lập trình', 'developer', 'coding'],
      3: ['thiết kế', 'đồ họa', 'graphic', 'design'],
      4: ['gaming', 'game'],
      5: ['văn phòng', 'gaming', 'học tập'],
    };
    return map[useCase] ?? ['laptop'];
  }

  /** Tạo lý do đề xuất theo kết quả khảo sát */
  private generateAdvisorReason(
    product: ProductDocument,
    useCase: number,
  ): string {
    const useCaseMap: Record<number, string> = {
      1: 'văn phòng',
      2: 'lập trình',
      3: 'đồ họa',
      4: 'gaming',
      5: 'đa mục đích',
    };
    return this.generateReason(
      product,
      useCaseMap[useCase],
      undefined,
      undefined,
    );
  }

  /** Gợi ý cấu hình phù hợp theo kết quả khảo sát */
  private generateAdvisorSpecRecommendation(
    useCase: number,
    budget: number,
    duration: number,
    priorities: number[],
  ): string {
    const specs: string[] = [];

    // CPU
    if (useCase === 4) {
      specs.push('⚙️ **CPU:** Intel Core i7/i9 hoặc AMD Ryzen 7/9');
    } else if (useCase === 3) {
      specs.push('⚙️ **CPU:** Intel Core i7 hoặc AMD Ryzen 7 trở lên');
    } else if (useCase === 2) {
      specs.push('⚙️ **CPU:** Intel Core i5/i7 hoặc AMD Ryzen 5/7');
    } else {
      specs.push('⚙️ **CPU:** Intel Core i5 hoặc AMD Ryzen 5');
    }

    // RAM
    const needHighRAM =
      priorities.includes(1) ||
      useCase === 3 ||
      useCase === 4 ||
      duration === 3;
    specs.push(`🧠 **RAM:** ${needHighRAM ? '16GB trở lên' : '8–16GB'}`);

    // SSD
    specs.push(`💾 **SSD:** ${duration === 3 ? '512GB–1TB' : '256GB–512GB'}`);

    // GPU
    if (useCase === 4) {
      specs.push('🎮 **GPU:** NVIDIA RTX 4050/4060 trở lên');
    } else if (useCase === 3) {
      specs.push('🎨 **GPU:** NVIDIA RTX 3050/4050 hoặc AMD tích hợp');
    } else {
      specs.push('💡 **GPU:** Đồ họa tích hợp là đủ');
    }

    // Màn hình
    if (priorities.includes(4)) {
      specs.push('🖥️ **Màn hình:** IPS/OLED, tần số 90Hz+');
    }

    // Pin
    if (priorities.includes(2)) {
      specs.push('🔋 **Pin:** 60Wh trở lên, dùng 8–12 giờ');
    }

    // Trọng lượng
    if (priorities.includes(3)) {
      specs.push('⚖️ **Trọng lượng:** Dưới 1.5kg');
    }

    return `🔧 **Cấu hình được đề xuất cho bạn:**\n${specs.map((s) => `  ${s}`).join('\n')}`;
  }
}
