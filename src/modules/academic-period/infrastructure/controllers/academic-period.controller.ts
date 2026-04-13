import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/create-academic-period.use-case';
import { CreateAcademicPeriodDto } from '@/modules/academic-period/application/dto/create-academic-period.dto';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

@ApiTags('Academic Periods')
@Controller('academic-periods')
export class AcademicPeriodController {
  constructor(private readonly createAcademicPeriodUseCase: CreateAcademicPeriodUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear período académico' })
  @ApiResponse({ status: 201, description: 'Período académico creado', type: AcademicPeriod })
  async create(@Body() dto: CreateAcademicPeriodDto): Promise<AcademicPeriod> {
    return this.createAcademicPeriodUseCase.execute(dto as never);
  }
}
