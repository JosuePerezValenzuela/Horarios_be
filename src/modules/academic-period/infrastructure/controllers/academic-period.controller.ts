import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { CreateAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/create-academic-period.use-case';
import { CreateAcademicPeriodDto } from '@/modules/academic-period/application/dto/create-academic-period.dto';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

class ErrorResponse {
  statusCode!: number;
  timestamp!: string;
  path!: string;
  method!: string;
  message!: string;
}

@ApiTags('Academic Periods')
@Controller('academic-periods')
export class AcademicPeriodController {
  constructor(private readonly createAcademicPeriodUseCase: CreateAcademicPeriodUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear período académico' })
  @ApiCreatedResponse({
    description: 'Período académico creado correctamente',
    type: AcademicPeriod,
    example: {
      idAcademicPeriod: 1,
      startDate: '2026-03-01T00:00:00.000Z',
      endDate: '2026-07-31T00:00:00.000Z',
      facultyId: 1,
      classDuration: 45,
      academicYear: 2026,
      termNumber: 1,
      periodTypeId: 1,
    },
  })
  @ApiBadRequestResponse({
    description:
      'Error de validación o datos inválidos (fechas inválidas, tipo de período inexistente)',
    type: ErrorResponse,
    examples: {
      'Fecha inválida': {
        summary: 'La fecha de inicio es mayor o igual a la fecha de fin',
        value: {
          statusCode: 400,
          timestamp: '2026-04-13T12:00:00.000Z',
          path: '/api/v1/academic-periods',
          method: 'POST',
          message: 'La fecha de inicio no puede ser igual o posterior a la fecha de fin',
        },
      },
      'Tipo de período inválido': {
        summary: 'El tipo de período no existe en la base de datos',
        value: {
          statusCode: 400,
          timestamp: '2026-04-13T12:00:00.000Z',
          path: '/api/v1/academic-periods',
          method: 'POST',
          message: 'El tipo de período no es válido',
        },
      },
    },
  })
  @ApiConflictResponse({
    description: 'Conflicto (solapamiento de fechas o duplicado year+term)',
    type: ErrorResponse,
    examples: {
      'Solapamiento de fechas': {
        summary: 'Las fechas se superponen con otro período de la misma Facultad',
        value: {
          statusCode: 409,
          timestamp: '2026-04-13T12:00:00.000Z',
          path: '/api/v1/academic-periods',
          method: 'POST',
          message: 'El período académico se solapa con otro período existente de esta facultad',
        },
      },
      'Duplicado year+term': {
        summary: 'Ya existe un período con el mismo año y término para esa facultad',
        value: {
          statusCode: 409,
          timestamp: '2026-04-13T12:00:00.000Z',
          path: '/api/v1/academic-periods',
          method: 'POST',
          message: 'Ya existe un período académico para esta gestión y término en la facultad',
        },
      },
    },
  })
  async create(@Body() dto: CreateAcademicPeriodDto): Promise<AcademicPeriod> {
    return this.createAcademicPeriodUseCase.execute(dto as never);
  }
}
