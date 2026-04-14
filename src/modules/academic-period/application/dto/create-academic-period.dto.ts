import { IsInt, IsDateString, Min, Max, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAcademicPeriodDto {
  @ApiProperty({ example: 1, description: 'ID de la facultad' })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  faculty_id!: number;

  @ApiProperty({ example: 45, description: 'Duración de cada clase en minutos', minimum: 1 })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  class_duration!: number;

  @ApiProperty({ example: 2024, description: 'Año académico', minimum: 2000, maximum: 2100 })
  @IsInt()
  @Min(2000)
  @Max(2100)
  @IsNotEmpty()
  academic_year!: number;

  @ApiProperty({ example: 1, description: 'Número de término (1-12)', minimum: 1, maximum: 12 })
  @IsInt()
  @Min(1)
  @Max(12)
  @IsNotEmpty()
  term_number!: number;

  @ApiProperty({ example: 1, description: 'ID del tipo de período' })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  period_type_id!: number;

  @ApiProperty({ example: '2024-03-01', description: 'Fecha de inicio' })
  @IsDateString()
  @IsNotEmpty()
  start_date!: string;

  @ApiProperty({ example: '2024-06-30', description: 'Fecha de fin' })
  @IsDateString()
  @IsNotEmpty()
  end_date!: string;
}
