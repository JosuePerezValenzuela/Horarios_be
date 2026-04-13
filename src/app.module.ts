import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { AcademicPeriodModule } from './modules/academic-period/infrastructure/module/academic-period.module';
import { HealthController } from './shared/health.controller';
import { HealthSystemController } from './shared/health-system.controller';

@Module({
  imports: [TypeOrmModule.forRoot(databaseConfig), AcademicPeriodModule],
  controllers: [HealthController, HealthSystemController],
  providers: [],
})
export class AppModule {}
