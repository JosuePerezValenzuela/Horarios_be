import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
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
  private readonly repository: Repository<AcademicPeriod>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(AcademicPeriod);
  }

  async create(dto: CreateAcademicPeriodDtoInterface): Promise<AcademicPeriod> {
    const startDate = new Date(dto.start_date);
    const endDate = new Date(dto.end_date);

    if (startDate >= endDate) {
      throw new BadRequestException('end_date must be greater than start_date');
    }

    const existing = await this.repository.findOne({
      where: {
        facultyId: dto.faculty_id,
        academicYear: dto.academic_year,
        termNumber: dto.term_number,
      },
    });

    if (existing) {
      throw new ConflictException(
        'Ya existe un período académico con la combinación (faculty_id, academic_year, term_number) especificada',
      );
    }

    const overlapping = await this.repository
      .createQueryBuilder('ap')
      .where('ap.facultyId = :facultyId', { facultyId: dto.faculty_id })
      .andWhere('ap.startDate <= :endDate', { endDate })
      .andWhere('ap.endDate >= :startDate', { startDate })
      .getMany();

    if (overlapping.length > 0) {
      throw new ConflictException(
        'El período académico se solapa con otro período existente de esta facultad',
      );
    }

    const period = this.repository.create({
      startDate,
      endDate,
      facultyId: dto.faculty_id,
      academicYear: dto.academic_year,
      termNumber: dto.term_number,
      periodTypeId: dto.period_type_id,
    });

    return this.repository.save(period);
  }
}
