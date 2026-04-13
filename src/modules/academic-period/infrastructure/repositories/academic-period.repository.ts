import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { PeriodType } from '@/modules/academic-period/domain/entities/period-type.entity';
import type { IAcademicPeriodRepositoryInterface } from '@/modules/academic-period/domain/interfaces/academic-period.repository.interface';

@Injectable()
export class AcademicPeriodRepository implements IAcademicPeriodRepositoryInterface {
  private readonly repository: Repository<AcademicPeriod>;
  private readonly periodTypeRepository: Repository<PeriodType>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(AcademicPeriod);
    this.periodTypeRepository = this.dataSource.getRepository(PeriodType);
  }

  async findById(id: number): Promise<AcademicPeriod | null> {
    return this.repository.findOne({
      where: { idAcademicPeriod: id },
    });
  }

  async findByFacultyYearTerm(
    facultyId: number,
    academicYear: number,
    termNumber: number,
  ): Promise<AcademicPeriod | null> {
    return this.repository.findOne({
      where: { facultyId, academicYear, termNumber },
    });
  }

  async findByFacultyAndDateRange(
    facultyId: number,
    startDate: Date,
    endDate: Date,
  ): Promise<AcademicPeriod[]> {
    // Find any academic periods that overlap with the given date range
    // Overlap occurs when: existing.startDate <= new.endDate AND existing.endDate >= new.startDate
    // This translates to NOT (endDate < existing.startDate OR startDate > existing.endDate)
    return this.repository
      .createQueryBuilder('period')
      .where('period.facultyId = :facultyId', { facultyId })
      .andWhere('period.startDate <= :endDate', { endDate })
      .andWhere('period.endDate >= :startDate', { startDate })
      .getMany();
  }

  async create(data: Partial<AcademicPeriod>): Promise<AcademicPeriod> {
    const period = this.repository.create(data);
    return this.repository.save(period);
  }

  async findPeriodTypeById(id: number): Promise<PeriodType | null> {
    return this.periodTypeRepository.findOne({
      where: { idPeriodType: id },
    });
  }
}
