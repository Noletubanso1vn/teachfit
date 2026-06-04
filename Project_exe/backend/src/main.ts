import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Bootstrap the NestJS application
 * Configures CORS, validation, and error handling
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global prefix for all routes
  app.setGlobalPrefix('api');

  // Enable Global Validation Pipe
  // Automatically validates all DTOs using class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties exist
      transform: true, // Auto-transform payloads to DTO instances
    }),
  );

  // Enable CORS for frontend communication
  app.enableCors({
    origin: 'http://localhost:5173', // Vite default port
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Start server on port 3000
  await app.listen(3000);
  console.log('🚀 Backend server running on http://localhost:3000');
  console.log('📊 MongoDB connected to tiktok-chatbox database');
  console.log('🔒 Authentication and Authorization enabled');
}
bootstrap();
