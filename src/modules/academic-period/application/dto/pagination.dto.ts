import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetadata {
  @ApiProperty({ example: 1, description: 'Número de página actual' })
  page!: number;

  @ApiProperty({ example: 10, description: 'Límite de registros por página' })
  limit!: number;

  @ApiProperty({ example: 50, description: 'Total de registros' })
  total!: number;

  @ApiProperty({ example: 5, description: 'Total de páginas' })
  totalPages!: number;

  @ApiProperty({ example: false, description: 'Indica si hay página siguiente' })
  hasNextPage!: boolean;

  @ApiProperty({ example: false, description: 'Indica si hay página anterior' })
  hasPreviousPage!: boolean;
}

export class PeriodTypeResponse {
  @ApiProperty({ example: 1, description: 'ID del tipo de período' })
  id!: number;

  @ApiProperty({ example: 'Cuatrimestre', description: 'Descripción del tipo de período' })
  description!: string;
}

export class AcademicPeriodResponse {
  @ApiProperty({ example: 1, description: 'ID del período académico' })
  idAcademicPeriod!: number;

  @ApiProperty({ example: '2026-03-01', description: 'Fecha de inicio' })
  startDate!: Date;

  @ApiProperty({ example: '2026-07-31', description: 'Fecha de fin' })
  endDate!: Date;

  @ApiProperty({ example: 1, description: 'ID de la facultad' })
  facultyId!: number;

  @ApiProperty({ example: 45, description: 'Duración de cada clase en minutos' })
  classDuration!: number;

  @ApiProperty({ example: 2026, description: 'Año académico' })
  academicYear!: number;

  @ApiProperty({ example: 1, description: 'Número de término' })
  termNumber!: number;

  @ApiProperty({ example: 1, description: 'ID del tipo de período' })
  periodTypeId!: number;

  @ApiProperty({ description: 'Información del tipo de período' })
  periodType!: PeriodTypeResponse;

  @ApiProperty({ example: '2026-01-01T00:00:00.000Z', description: 'Fecha de creación' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-01-01T00:00:00.000Z', description: 'Fecha de actualización' })
  updatedAt!: Date;
}

export class PaginatedResponse<T> {
  @ApiProperty({ description: 'Array de datos paginados' })
  data!: T[];

  @ApiProperty({ description: 'Metadatos de paginación' })
  pagination!: PaginationMetadata;
}
