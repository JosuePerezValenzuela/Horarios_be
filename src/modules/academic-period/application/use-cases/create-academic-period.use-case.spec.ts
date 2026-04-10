import { AcademicPeriodService } from '@/modules/academic-period/domain/services/academic-period.service';
import { CreateAcademicPeriodUseCase } from './create-academic-period.use-case';
import { CreateAcademicPeriodDto } from '../dto/create-academic-period.dto';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';

describe('CreateAcademicPeriodUseCase', () => {
  let useCase: CreateAcademicPeriodUseCase;
  let mockService: {
    create: jest.Mock;
  };

  beforeEach(() => {
    mockService = {
      create: jest.fn(),
    };

    useCase = new CreateAcademicPeriodUseCase(mockService as unknown as AcademicPeriodService);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should call service.create with correct data', async () => {
    const dto: CreateAcademicPeriodDto = {
      faculty_id: 1,
      academic_year: 2026,
      term_number: 1,
      period_type_id: 1,
      start_date: '2026-03-01',
      end_date: '2026-07-31',
    };

    const mockPeriod: AcademicPeriod = {
      idAcademicPeriod: 1,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-07-31'),
      facultyId: 1,
      academicYear: 2026,
      termNumber: 1,
      periodTypeId: 1,
    } as AcademicPeriod;

    mockService.create.mockResolvedValue(mockPeriod);

    const result = await useCase.execute(dto);

    expect(result).toEqual(mockPeriod);
    expect(mockService.create).toHaveBeenCalledWith({
      faculty_id: 1,
      academic_year: 2026,
      term_number: 1,
      period_type_id: 1,
      start_date: '2026-03-01',
      end_date: '2026-07-31',
    });
  });

  it('should pass through service errors', async () => {
    const dto: CreateAcademicPeriodDto = {
      faculty_id: 1,
      academic_year: 2026,
      term_number: 1,
      period_type_id: 1,
      start_date: '2026-07-31', // Invalid
      end_date: '2026-03-01',
    };

    mockService.create.mockRejectedValue(new Error('Invalid dates'));

    await expect(useCase.execute(dto)).rejects.toThrow('Invalid dates');
  });
});
