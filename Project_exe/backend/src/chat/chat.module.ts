import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ProductModule } from '../product/product.module';

/**
 * Chat Module
 * Handles chat functionality and product recommendations
 */
@Module({
  imports: [ProductModule], // Import ProductModule to use ProductService
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
