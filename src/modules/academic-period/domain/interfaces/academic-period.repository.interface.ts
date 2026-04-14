import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { PeriodType } from '@/modules/academic-period/domain/entities/period-type.entity';

export interface QueryAcademicPeriodParamsInterface {
  page: number;
  limit: number;
  facultyId?: number;
  academicYear?: number;
  periodTypeId?: number;
  orderBy?: string;
  orderDir?: 'ASC' | 'DESC';
}

export interface PaginatedResultInterface<T> {
  data: T[];
  total: number;
}

export interface IAcademicPeriodRepositoryInterface {
  findById(id: number): Promise<AcademicPeriod | null>;
  findByFacultyAndDateRange(
    facultyId: number,
    startDate: Date,
    endDate: Date,
  ): Promise<AcademicPeriod[]>;
  findByFacultyYearTerm(
    facultyId: number,
    academicYear: number,
    termNumber: number,
  ): Promise<AcademicPeriod | null>;
  create(data: Partial<AcademicPeriod>): Promise<AcademicPeriod>;
  findPeriodTypeById(id: number): Promise<PeriodType | null>;
  findAll(
    params: QueryAcademicPeriodParamsInterface,
  ): Promise<PaginatedResultInterface<AcademicPeriod>>;
}
