import { Test, TestingModule } from '@nestjs/testing';
import { AcademicPeriodController } from './academic-period.controller';
import { CreateAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/create-academic-period.use-case';
import { GetAcademicPeriodUseCase } from '@/modules/academic-period/application/use-cases/get-academic-period.use-case';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { BadRequestException, ConflictException } from '@nestjs/common';

// Mock DTO - avoid importing class-validator decorators
const createDto = {
  faculty_id: 1,
  class_duration: 45,
  academic_year: 2026,
  term_number: 1,
  period_type_id: 1,
  start_date: '2026-03-01',
  end_date: '2026-07-31',
};

describe('AcademicPeriodController', () => {
  let controller: AcademicPeriodController;
  let mockCreateUseCase: {
    execute: jest.Mock;
  };
  let mockGetUseCase: {
    execute: jest.Mock;
  };

  beforeEach(async () => {
    mockCreateUseCase = {
      execute: jest.fn(),
    };
    mockGetUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AcademicPeriodController],
      providers: [
        {
          provide: CreateAcademicPeriodUseCase,
          useValue: mockCreateUseCase,
        },
        {
          provide: GetAcademicPeriodUseCase,
          useValue: mockGetUseCase,
        },
      ],
    }).compile();

    controller = module.get<AcademicPeriodController>(AcademicPeriodController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const mockCreatedPeriod: AcademicPeriod = {
      idAcademicPeriod: 1,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-07-31'),
      facultyId: 1,
      classDuration: 45,
      academicYear: 2026,
      termNumber: 1,
      periodTypeId: 1,
    } as AcademicPeriod;

    it('should create academic period successfully', async () => {
      mockCreateUseCase.execute.mockResolvedValue(mockCreatedPeriod);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockCreatedPeriod);
      expect(mockCreateUseCase.execute).toHaveBeenCalledWith(createDto);
    });

    it('should throw BadRequestException for invalid dates', async () => {
      mockCreateUseCase.execute.mockRejectedValue(
        new BadRequestException('end_date must be greater than start_date'),
      );

      const invalidDto = {
        ...createDto,
        start_date: '2026-07-31',
        end_date: '2026-03-01',
      };

      await expect(controller.create(invalidDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException for duplicate period', async () => {
      mockCreateUseCase.execute.mockRejectedValue(
        new ConflictException('Ya existe un período académico con la combinación especificada'),
      );

      await expect(controller.create(createDto)).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException for overlapping periods', async () => {
      mockCreateUseCase.execute.mockRejectedValue(
        new ConflictException('El período académico se solapa con otro período'),
      );

      await expect(controller.create(createDto)).rejects.toThrow(ConflictException);
    });
  });
});
