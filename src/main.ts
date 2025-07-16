// eslint-disable-next-line @typescript-eslint/no-require-imports
require('module-alias/register');

import { NestFactory } from '@nestjs/core';

import { initializeTransactionalContext } from 'typeorm-transactional';

import { AppModule } from './app.module';

async function bootstrap() {
  initializeTransactionalContext();
  await NestFactory.createApplicationContext(AppModule);
}

bootstrap().catch((err) => {
  console.error('Application failed to start:', err);
  process.exit(1);
});
