import * as dotenv from 'dotenv';
dotenv.config(); // ✅ Load .env file before anything else

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

console.log('JWT_SECRET:', process.env.JWT_SECRET); // ✅ Should print the value now

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(cookieParser());

  // Serve static files from uploads directory
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  app.enableCors({
    origin: 'http://localhost:8080',
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();
