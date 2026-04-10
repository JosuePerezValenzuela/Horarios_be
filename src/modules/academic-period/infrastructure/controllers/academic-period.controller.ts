import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/create-academic-period.use-case';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

export interface CreateAcademicPeriodBodyInterface {
  faculty_id: number;
  academic_year: number;
  term_number: number;
  period_type_id: number;
  start_date: string;
  end_date: string;
}

@Controller('academic-periods')
export class AcademicPeriodController {
  constructor(private readonly createAcademicPeriodUseCase: CreateAcademicPeriodUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateAcademicPeriodBodyInterface): Promise<AcademicPeriod> {
    return this.createAcademicPeriodUseCase.execute(dto as never);
  }
}
