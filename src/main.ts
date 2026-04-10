import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalFilters(new HttpExceptionFilter());

  const apiPrefix = process.env.API_PREFIX || 'api';
  app.setGlobalPrefix(`${apiPrefix}/v1`);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
