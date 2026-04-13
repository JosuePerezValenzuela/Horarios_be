import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { databaseConfig } from './config/database.config';
import { AcademicPeriodModule } from './modules/academic-period/infrastructure/module/academic-period.module';
import { HealthController } from './shared/health.controller';
import { HealthSystemController } from './shared/health-system.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...databaseConfig,
      autoLoadEntities: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
    }),
    AcademicPeriodModule,
  ],
  controllers: [HealthController, HealthSystemController],
  providers: [],
})
export class AppModule {}
