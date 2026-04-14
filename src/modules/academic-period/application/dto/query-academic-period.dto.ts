import { Type } from 'class-transformer';
import { IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum OrderDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class QueryAcademicPeriodDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Número de página (default: 1)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Límite de registros por página (default: 10, max: 100)',
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 1,
    description: 'Filtrar por ID de facultad',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  facultyId?: number;

  @ApiPropertyOptional({
    example: 2026,
    description: 'Filtrar por año académico',
    minimum: 2000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  academicYear?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Filtrar por tipo de período',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  periodTypeId?: number;

  @ApiPropertyOptional({
    example: 'startDate',
    description: 'Campo de ordenamiento (default: startDate)',
    enum: ['startDate', 'endDate', 'academicYear', 'createdAt'],
  })
  @IsOptional()
  orderBy?: string = 'startDate';

  @ApiPropertyOptional({
    example: 'DESC',
    description: 'Dirección de ordenamiento (default: DESC)',
    enum: ['ASC', 'DESC'],
  })
  @IsOptional()
  @IsEnum(OrderDirection)
  orderDir?: OrderDirection = OrderDirection.DESC;
}
