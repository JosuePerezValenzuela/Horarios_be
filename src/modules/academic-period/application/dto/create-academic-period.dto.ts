import { IsInt, IsDateString, Min, Max, IsNotEmpty } from 'class-validator';

export class CreateAcademicPeriodDto {
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  faculty_id!: number;

  @IsInt()
  @Min(2000)
  @Max(2100)
  @IsNotEmpty()
  academic_year!: number;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsNotEmpty()
  term_number!: number;

  @IsInt()
  @Min(1)
  @IsNotEmpty()
  period_type_id!: number;

  @IsDateString()
  @IsNotEmpty()
  start_date!: string;

  @IsDateString()
  @IsNotEmpty()
  end_date!: string;
}
