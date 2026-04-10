import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import type { IAcademicPeriodRepositoryInterface } from '@/modules/academic-period/domain/interfaces/academic-period.repository.interface';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

export interface CreateAcademicPeriodDtoInterface {
  faculty_id: number;
  academic_year: number;
  term_number: number;
  period_type_id: number;
  start_date: string;
  end_date: string;
}

@Injectable()
export class AcademicPeriodService {
  constructor(private readonly academicPeriodRepository: IAcademicPeriodRepositoryInterface) {}

  async create(dto: CreateAcademicPeriodDtoInterface): Promise<AcademicPeriod> {
    // 1. Validar start_date < end_date
    const startDate = new Date(dto.start_date);
    const endDate = new Date(dto.end_date);

    if (startDate >= endDate) {
      throw new BadRequestException('end_date must be greater than start_date');
    }

    // 2. Validar combinación única (faculty_id, academic_year, term_number)
    const existing = await this.academicPeriodRepository.findByFacultyYearTerm(
      dto.faculty_id,
      dto.academic_year,
      dto.term_number,
    );

    if (existing) {
      throw new ConflictException(
        'Ya existe un período académico con la combinación (faculty_id, academic_year, term_number) especificada',
      );
    }

    // 3. Validar solapamiento de fechas
    const overlapping = await this.academicPeriodRepository.findByFacultyAndDateRange(
      dto.faculty_id,
      startDate,
      endDate,
    );

    if (overlapping.length > 0) {
      throw new ConflictException(
        'El período académico se solapa con otro período existente de esta facultad',
      );
    }

    // 4. Crear período
    return this.academicPeriodRepository.create({
      startDate,
      endDate,
      facultyId: dto.faculty_id,
      academicYear: dto.academic_year,
      termNumber: dto.term_number,
      periodTypeId: dto.period_type_id,
    });
  }
}
