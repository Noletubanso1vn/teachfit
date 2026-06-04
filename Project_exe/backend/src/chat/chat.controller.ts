import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import {
  ChatRequestDto,
  ChatResponseDto,
  AdvisorRequestDto,
  AdvisorActionDto,
  CompareNeedsDto,
} from './chat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

/**
 * Chat Controller
 * Handles chat requests and returns product recommendations
 * Protected routes require authentication
 */
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * POST /api/chat
   * Process user chat message and return recommendations
   * PROTECTED: Requires authentication (both users and admins)
   * @param chatRequest - Contains user message
   * @returns Bot response with product recommendations
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  async chat(@Body() chatRequest: ChatRequestDto): Promise<ChatResponseDto> {
    return this.chatService.processMessage(chatRequest.message);
  }

  /**
   * POST /api/chat/advisor
   * Process structured survey answers and return laptop recommendations
   * PROTECTED: Requires authentication
   */
  @Post('advisor')
  @UseGuards(JwtAuthGuard)
  async advisor(@Body() dto: AdvisorRequestDto): Promise<ChatResponseDto> {
    return this.chatService.processAdvisorSurvey(dto);
  }

  /**
   * POST /api/chat/advisor/action
   * Handle follow-up action after recommendations (compare, best, cheapest, restart)
   * PROTECTED: Requires authentication
   */
  @Post('advisor/action')
  @UseGuards(JwtAuthGuard)
  async advisorAction(@Body() dto: AdvisorActionDto): Promise<ChatResponseDto> {
    return this.chatService.processAdvisorAction(
      dto.action,
      dto.previousProducts ?? [],
    );
  }

  /**
   * POST /api/chat/compare-needs
   * Compare two selected products based on user needs and recommend better fit
   * PROTECTED: Requires authentication
   */
  @Post('compare-needs')
  @UseGuards(JwtAuthGuard)
  async compareNeeds(@Body() dto: CompareNeedsDto): Promise<ChatResponseDto> {
    return this.chatService.processCompareNeeds(dto);
  }
}
