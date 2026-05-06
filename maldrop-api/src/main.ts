// FILE: src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AppConfig } from './config/configuration';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const config = {
    port: configService.get<number>('port', 3000),
    frontendUrl: configService.get<string>('frontendUrl', ''),
    nodeEnv: configService.get<string>('nodeEnv', 'development'),
  };

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Helmet security headers
  app.use(helmet());

  // Parse cookies
  app.use(cookieParser());

  // CORS — origins driven by FRONTEND_URL, localhost only in dev
  const corsOrigins: string[] = [];
  if (config.frontendUrl) {
    corsOrigins.push(config.frontendUrl);
  }
  if (config.nodeEnv !== 'production') {
    corsOrigins.push('http://localhost:5173', 'http://localhost:4173');
  }

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Swagger (non-production only)
  if (config.nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('MalDrop API')
      .setDescription('MalDrop Delivery REST API — South Sudan')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(config.port);

  const logger = new Logger('Bootstrap');
  logger.log(`MalDrop API running on port ${config.port} [${config.nodeEnv}]`);

  if (config.nodeEnv !== 'production') {
    logger.log(`Swagger docs: http://localhost:${config.port}/api/docs`);
  }
}

bootstrap();
