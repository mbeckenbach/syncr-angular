/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth/auth';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.enableCors({ origin: 'http://localhost:4200', credentials: true });
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  // Mount better-auth handler directly on Express BEFORE body parsing
  // so the request stream is not consumed by express.json()
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.all('/api/auth/*path', toNodeHandler(auth));

  // Enable body parsing for all other routes (todos, admin, etc.)
  expressApp.use(express.json());
  expressApp.use(express.urlencoded({ extended: true }));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
  );
}

bootstrap();
