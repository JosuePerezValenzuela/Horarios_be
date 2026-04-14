import { Injectable } from '@nestjs/common';
import { AcademicPeriodService } from '@/modules/academic-period/domain/services/academic-period.service';
import { QueryAcademicPeriodDto } from '../dto/query-academic-period.dto';
import { PaginatedResponse, AcademicPeriodResponse } from '../dto/pagination.dto';

@Injectable()
export class GetAcademicPeriodUseCase {
  constructor(private readonly academicPeriodService: AcademicPeriodService) {}

  async execute(query: QueryAcademicPeriodDto): Promise<PaginatedResponse<AcademicPeriodResponse>> {
    // El DTO ya está validado por class-validator en el controller
    return this.academicPeriodService.findAll(query);
  }
}
