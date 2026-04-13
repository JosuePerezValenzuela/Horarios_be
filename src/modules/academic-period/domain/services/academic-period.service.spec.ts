import { BadRequestException, ConflictException } from '@nestjs/common';
import { AcademicPeriodService } from './academic-period.service';
import type { IAcademicPeriodRepositoryInterface } from '../interfaces/academic-period.repository.interface';
import { AcademicPeriod } from '../entities/academic-period.entity';

describe('AcademicPeriodService', () => {
  let service: AcademicPeriodService;
  let mockRepository: {
    findById: jest.Mock;
    findByFacultyAndDateRange: jest.Mock;
    findByFacultyYearTerm: jest.Mock;
    create: jest.Mock;
    findPeriodTypeById: jest.Mock;
  };

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByFacultyAndDateRange: jest.fn(),
      findByFacultyYearTerm: jest.fn(),
      create: jest.fn(),
      findPeriodTypeById: jest.fn(),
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
      start_date: '2026-03-01',
      end_date: '2026-07-31',
    };

    it('should create academic period successfully', async () => {
      const mockPeriod: AcademicPeriod = {
        idAcademicPeriod: 1,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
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
});
