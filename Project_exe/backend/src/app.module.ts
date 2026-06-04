import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductModule } from './product/product.module';
import { ChatModule } from './chat/chat.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LogsModule } from './logs/logs.module';
import { CategoryModule } from './category/category.module';
import { LoggingInterceptor } from './logs/logging.interceptor';

/**
 * App Module
 * Root module that imports all feature modules
 * Configures MongoDB connection and authentication
 */
@Module({
  imports: [
    // MongoDB Connection
    // Replace with your actual MongoDB connection string
    MongooseModule.forRoot('mongodb://localhost:27017/tiktok-chatbox', {
      // Add connection options if needed
    }),
    AuthModule,
    UsersModule,
    ProductModule,
    ChatModule,
    LogsModule,
    CategoryModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
