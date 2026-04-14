import { BadRequestException, ConflictException } from '@nestjs/common';
import { AcademicPeriodService } from './academic-period.service';
import type {
  IAcademicPeriodRepositoryInterface,
  PaginatedResultInterface,
} from '../interfaces/academic-period.repository.interface';
import { AcademicPeriod } from '../entities/academic-period.entity';
import { PeriodType } from '../entities/period-type.entity';
import { QueryAcademicPeriodDto } from '../../application/dto/query-academic-period.dto';

describe('AcademicPeriodService', () => {
  let service: AcademicPeriodService;
  let mockRepository: {
    findById: jest.Mock;
    findByFacultyAndDateRange: jest.Mock;
    findByFacultyYearTerm: jest.Mock;
    create: jest.Mock;
    findPeriodTypeById: jest.Mock;
    findAll: jest.Mock;
  };

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByFacultyAndDateRange: jest.fn(),
      findByFacultyYearTerm: jest.fn(),
      create: jest.fn(),
      findPeriodTypeById: jest.fn(),
      findAll: jest.fn(),
    };

    service = new AcademicPeriodService(
      mockRepository as unknown as IAcademicPeriodRepositoryInterface,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const validDto = {
      faculty_id: 1,
      academic_year: 2026,
      term_number: 1,
      period_type_id: 1,
      class_duration: 45,
      start_date: '2026-03-01',
      end_date: '2026-07-31',
    };

    it('should create academic period successfully', async () => {
      const mockPeriod: AcademicPeriod = {
        idAcademicPeriod: 1,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
        classDuration: 45,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 1,
      } as AcademicPeriod;

      mockRepository.findByFacultyYearTerm = jest.fn().mockResolvedValue(null);
      mockRepository.findByFacultyAndDateRange = jest.fn().mockResolvedValue([]);
      mockRepository.findPeriodTypeById = jest.fn().mockResolvedValue({ idPeriodType: 1 });
      mockRepository.create = jest.fn().mockResolvedValue(mockPeriod);

      const result = await service.create(validDto);

      expect(result).toEqual(mockPeriod);
      expect(mockRepository.findByFacultyYearTerm).toHaveBeenCalledWith(1, 2026, 1);
      expect(mockRepository.findByFacultyAndDateRange).toHaveBeenCalledWith(
        1,
        new Date('2026-03-01'),
        new Date('2026-07-31'),
      );
      expect(mockRepository.findPeriodTypeById).toHaveBeenCalledWith(1);
      expect(mockRepository.create).toHaveBeenCalledWith({
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
        academicYear: 2026,
        classDuration: 45,
        termNumber: 1,
        periodTypeId: 1,
      });
    });

    it('should throw BadRequestException when start_date >= end_date', async () => {
      const invalidDto = {
        ...validDto,
        start_date: '2026-07-31',
        end_date: '2026-03-01',
      };

      await expect(service.create(invalidDto)).rejects.toThrow(BadRequestException);
      await expect(service.create(invalidDto)).rejects.toThrow(
        'La fecha de inicio no puede ser igual o posterior a la fecha de fin',
      );
    });

    it('should throw ConflictException when combination already exists', async () => {
      const existingPeriod: AcademicPeriod = {
        idAcademicPeriod: 1,
        startDate: new Date('2025-03-01'),
        endDate: new Date('2025-07-31'),
        facultyId: 1,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 1,
      } as AcademicPeriod;

      // Reset mocks
      jest.mocked(mockRepository.findByFacultyYearTerm).mockReset();
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockReset();
      jest.mocked(mockRepository.create).mockReset();

      jest.mocked(mockRepository.findByFacultyYearTerm).mockResolvedValue(existingPeriod);

      await expect(service.create(validDto)).rejects.toThrow(ConflictException);
      await expect(service.create(validDto)).rejects.toThrow(
        'Ya existe un período académico para esta gestión y término en la facultad',
      );
    });

    it('should throw ConflictException when dates overlap', async () => {
      const overlappingPeriod: AcademicPeriod = {
        idAcademicPeriod: 1,
        startDate: new Date('2026-04-01'),
        endDate: new Date('2026-06-01'),
        facultyId: 1,
        academicYear: 2025,
        termNumber: 1,
        periodTypeId: 1,
      } as AcademicPeriod;

      // Reset mocks
      jest.mocked(mockRepository.findByFacultyYearTerm).mockReset();
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockReset();
      jest.mocked(mockRepository.create).mockReset();
      jest.mocked(mockRepository.findPeriodTypeById).mockReset();

      jest.mocked(mockRepository.findByFacultyYearTerm).mockResolvedValue(null);
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockResolvedValue([overlappingPeriod]);

      await expect(service.create(validDto)).rejects.toThrow(ConflictException);
      await expect(service.create(validDto)).rejects.toThrow(
        'El período académico se solapa con otro período existente de esta facultad',
      );
    });

    it('should throw BadRequestException when period_type_id is invalid', async () => {
      jest.mocked(mockRepository.findByFacultyYearTerm).mockResolvedValue(null);
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockResolvedValue([]);
      jest.mocked(mockRepository.findPeriodTypeById).mockResolvedValue(null);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
      await expect(service.create(validDto)).rejects.toThrow('El tipo de período no es válido');
    });

    it('should allow same term in different year', async () => {
      const dtoFor2027 = {
        ...validDto,
        academic_year: 2027,
      };

      jest.mocked(mockRepository.findByFacultyYearTerm).mockResolvedValueOnce(null);
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockResolvedValueOnce([]);
      jest.mocked(mockRepository.findPeriodTypeById).mockResolvedValueOnce({ idPeriodType: 1 });

      const mockCreated2027: AcademicPeriod = {
        idAcademicPeriod: 2,
        startDate: new Date('2027-03-01'),
        endDate: new Date('2027-07-31'),
        facultyId: 1,
        academicYear: 2027,
        termNumber: 1,
        periodTypeId: 1,
      } as AcademicPeriod;

      jest.mocked(mockRepository.create).mockResolvedValueOnce(mockCreated2027);

      const result = await service.create(dtoFor2027);

      expect(result.idAcademicPeriod).toBe(2);
    });

    it('should allow same year in different faculty', async () => {
      const dtoForFaculty2 = {
        ...validDto,
        faculty_id: 2,
      };

      jest.mocked(mockRepository.findByFacultyYearTerm).mockResolvedValueOnce(null);
      jest.mocked(mockRepository.findByFacultyAndDateRange).mockResolvedValueOnce([]);
      jest.mocked(mockRepository.findPeriodTypeById).mockResolvedValueOnce({ idPeriodType: 1 });

      const mockCreated: AcademicPeriod = {
        idAcademicPeriod: 2,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 2,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 1,
      } as AcademicPeriod;

      jest.mocked(mockRepository.create).mockResolvedValueOnce(mockCreated);

      const result = await service.create(dtoForFaculty2);

      expect(result.facultyId).toBe(2);
    });
  });

  describe('findAll', () => {
    const mockPeriodType: PeriodType = {
      idPeriodType: 1,
      description: 'Cuatrimestre',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as PeriodType;

    const mockAcademicPeriods: AcademicPeriod[] = [
      {
        idAcademicPeriod: 1,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
        classDuration: 45,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 1,
        periodType: mockPeriodType,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
        isDeleted: false,
        deletedAt: null,
        deleteReason: null,
      },
      {
        idAcademicPeriod: 2,
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-12-31'),
        facultyId: 1,
        classDuration: 45,
        academicYear: 2026,
        termNumber: 2,
        periodTypeId: 1,
        periodType: mockPeriodType,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
        isDeleted: false,
        deletedAt: null,
        deleteReason: null,
      },
    ];

    it('should return paginated results with correct metadata', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: mockAcademicPeriods,
        total: 2,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.data).toHaveLength(2);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
      expect(result.pagination.total).toBe(2);
      expect(result.pagination.totalPages).toBe(1);
      expect(result.pagination.hasNextPage).toBe(false);
      expect(result.pagination.hasPreviousPage).toBe(false);
    });

    it('should transform periodType in response', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: [mockAcademicPeriods[0]],
        total: 1,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.data[0].periodType).toEqual({
        id: 1,
        description: 'Cuatrimestre',
      });
    });

    it('should calculate hasNextPage correctly', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: mockAcademicPeriods,
        total: 25,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 2;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.pagination.hasNextPage).toBe(true);
      expect(result.pagination.hasPreviousPage).toBe(true);
    });

    it('should calculate hasPreviousPage as false for first page', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: mockAcademicPeriods,
        total: 25,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.pagination.hasNextPage).toBe(true);
      expect(result.pagination.hasPreviousPage).toBe(false);
    });

    it('should pass filters to repository', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: [mockAcademicPeriods[0]],
        total: 1,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;
      query.facultyId = 1;
      query.academicYear = 2026;
      query.periodTypeId = 1;

      await service.findAll(query);

      expect(mockRepository.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        facultyId: 1,
        academicYear: 2026,
        periodTypeId: 1,
        orderBy: 'startDate',
        orderDir: 'DESC',
      });
    });

    it('should use default orderBy and orderDir when not provided', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: [],
        total: 0,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();

      await service.findAll(query);

      expect(mockRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: 'startDate',
          orderDir: 'DESC',
        }),
      );
    });

    it('should handle empty results', async () => {
      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: [],
        total: 0,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.data).toHaveLength(0);
      expect(result.pagination.total).toBe(0);
      expect(result.pagination.totalPages).toBe(0);
    });

    it('should use periodTypeId when periodType relation is null', async () => {
      const periodWithoutRelation: AcademicPeriod = {
        idAcademicPeriod: 1,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
        classDuration: 45,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 2,
        periodType: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
        isDeleted: false,
        deletedAt: null,
        deleteReason: null,
      } as AcademicPeriod;

      const paginatedResult: PaginatedResultInterface<AcademicPeriod> = {
        data: [periodWithoutRelation],
        total: 1,
      };

      mockRepository.findAll.mockResolvedValue(paginatedResult);

      const query = new QueryAcademicPeriodDto();
      query.page = 1;
      query.limit = 10;

      const result = await service.findAll(query);

      expect(result.data[0].periodType).toEqual({
        id: 2,
        description: '',
      });
    });
  });
});
