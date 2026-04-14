import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicPeriodController } from '../controllers/academic-period.controller';
import { AcademicPeriodRepository } from '../repositories/academic-period.repository';
import {
  AcademicPeriodService,
  ACADEMIC_PERIOD_REPOSITORY,
} from '@/modules/academic-period/domain/services/academic-period.service';
import { CreateAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/create-academic-period.use-case';
import { GetAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/get-academic-period.use-case';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { PeriodType } from '@/modules/academic-period/domain/entities/period-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AcademicPeriod, PeriodType])],
  controllers: [AcademicPeriodController],
  providers: [
    AcademicPeriodRepository,
    {
      provide: ACADEMIC_PERIOD_REPOSITORY,
      useClass: AcademicPeriodRepository,
    },
    AcademicPeriodService,
    CreateAcademicPeriodUseCase,
    GetAcademicPeriodUseCase,
  ],
  exports: [AcademicPeriodService, AcademicPeriodRepository],
})
export class AcademicPeriodModule {}
