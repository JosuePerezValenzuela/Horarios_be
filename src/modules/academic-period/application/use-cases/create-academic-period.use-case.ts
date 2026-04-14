import { Injectable } from '@nestjs/common';
import { AcademicPeriodService } from '@/modules/academic-period/domain/services/academic-period.service';
import { CreateAcademicPeriodDto } from '../dto/create-academic-period.dto';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

@Injectable()
export class CreateAcademicPeriodUseCase {
  constructor(private readonly academicPeriodService: AcademicPeriodService) {}

  async execute(dto: CreateAcademicPeriodDto): Promise<AcademicPeriod> {
    // El DTO ya está validado por class-validator en el controller
    // Solo transformamos si es necesario (en este caso ya coincide con la interfaz del servicio)
    const serviceDto = {
      faculty_id: dto.faculty_id,
      class_duration: dto.class_duration,
      academic_year: dto.academic_year,
      term_number: dto.term_number,
      period_type_id: dto.period_type_id,
      start_date: dto.start_date,
      end_date: dto.end_date,
    };

    return this.academicPeriodService.create(serviceDto);
  }
}
