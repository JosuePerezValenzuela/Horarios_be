import { Injectable, BadRequestException, ConflictException, Inject } from '@nestjs/common';
import type {
  IAcademicPeriodRepositoryInterface,
  QueryAcademicPeriodParamsInterface,
} from '@/modules/academic-period/domain/interfaces/academic-period.repository.interface';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { ACADEMIC_PERIOD_REPOSITORY } from '@/modules/academic-period/domain/tokens';
import { QueryAcademicPeriodDto } from '@/modules/academic-period/application/dto/query-academic-period.dto';
import {
  PaginatedResponse,
  AcademicPeriodResponse,
  PaginationMetadata,
} from '@/modules/academic-period/application/dto/pagination.dto';

// Reexport para acceso desde módulo
export { ACADEMIC_PERIOD_REPOSITORY };

export interface CreateAcademicPeriodDtoInterface {
  faculty_id: number;
  class_duration: number;
  academic_year: number;
  term_number: number;
  period_type_id: number;
  start_date: string;
  end_date: string;
}

@Injectable()
export class AcademicPeriodService {
  constructor(
    @Inject(ACADEMIC_PERIOD_REPOSITORY)
    private readonly academicPeriodRepository: IAcademicPeriodRepositoryInterface,
  ) {}

  async create(dto: CreateAcademicPeriodDtoInterface): Promise<AcademicPeriod> {
    const startDate = new Date(dto.start_date);
    const endDate = new Date(dto.end_date);

    // Validar que start_date sea anterior a end_date
    if (startDate >= endDate) {
      throw new BadRequestException(
        'La fecha de inicio no puede ser igual o posterior a la fecha de fin',
      );
    }

    // Validar que no exista duplicado con mismo year + term para la misma facultad
    const existing = await this.academicPeriodRepository.findByFacultyYearTerm(
      dto.faculty_id,
      dto.academic_year,
      dto.term_number,
    );

    if (existing) {
      throw new ConflictException(
        'Ya existe un período académico para esta gestión y término en la facultad',
      );
    }

    // Validar que no haya solapamiento de fechas con otro período de la misma facultad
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

    // Validar que el tipo de período exista
    const periodType = await this.academicPeriodRepository.findPeriodTypeById(dto.period_type_id);
    if (!periodType) {
      throw new BadRequestException('El tipo de período no es válido');
    }

    return this.academicPeriodRepository.create({
      startDate,
      endDate,
      facultyId: dto.faculty_id,
      classDuration: dto.class_duration,
      academicYear: dto.academic_year,
      termNumber: dto.term_number,
      periodTypeId: dto.period_type_id,
    });
  }

  async findAll(query: QueryAcademicPeriodDto): Promise<PaginatedResponse<AcademicPeriodResponse>> {
    const params: QueryAcademicPeriodParamsInterface = {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      facultyId: query.facultyId,
      academicYear: query.academicYear,
      periodTypeId: query.periodTypeId,
      orderBy: query.orderBy ?? 'startDate',
      orderDir: query.orderDir ?? 'DESC',
    };

    const result = await this.academicPeriodRepository.findAll(params);

    const data: AcademicPeriodResponse[] = result.data.map(period => ({
      idAcademicPeriod: period.idAcademicPeriod,
      startDate: period.startDate,
      endDate: period.endDate,
      facultyId: period.facultyId,
      classDuration: period.classDuration,
      academicYear: period.academicYear,
      termNumber: period.termNumber,
      periodTypeId: period.periodTypeId,
      periodType: {
        id: period.periodType?.idPeriodType ?? period.periodTypeId,
        description: period.periodType?.description ?? '',
      },
      createdAt: period.createdAt,
      updatedAt: period.updatedAt,
    }));

    const totalPages = Math.ceil(result.total / params.limit);
    const pagination: PaginationMetadata = {
      page: params.page,
      limit: params.limit,
      total: result.total,
      totalPages,
      hasNextPage: params.page < totalPages,
      hasPreviousPage: params.page > 1,
    };

    return { data, pagination };
  }
}
