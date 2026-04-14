import { DataSource } from 'typeorm';
import { AcademicPeriod } from '@/modules/academic-period/domain/entities/academic-period.entity';
import { AcademicPeriodRepository } from './academic-period.repository';

describe('AcademicPeriodRepository', () => {
  let repository: AcademicPeriodRepository;
  let mockDataSource: {
    getRepository: jest.Mock;
  };
  let mockRepository: {
    findOne: jest.Mock;
    find: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    createQueryBuilder: jest.Mock;
  };

  beforeEach(() => {
    mockRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(data => data),
      save: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn(),
      }),
    };

    mockDataSource = {
      getRepository: jest.fn().mockReturnValue(mockRepository),
    };

    repository = new AcademicPeriodRepository(mockDataSource as unknown as DataSource);
  });

  describe('findById', () => {
    it('should return academic period when found', async () => {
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

      mockRepository.findOne.mockResolvedValue(mockPeriod);

      const result = await repository.findById(1);

      expect(result).toEqual(mockPeriod);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { idAcademicPeriod: 1 },
      });
    });

    it('should return null when not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById(999);

      expect(result).toBeNull();
    });
  });

  describe('findByFacultyYearTerm', () => {
    it('should return academic period when found', async () => {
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

      mockRepository.findOne.mockResolvedValue(mockPeriod);

      const result = await repository.findByFacultyYearTerm(1, 2026, 1);

      expect(result).toEqual(mockPeriod);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { facultyId: 1, academicYear: 2026, termNumber: 1 },
      });
    });

    it('should return null when not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await repository.findByFacultyYearTerm(1, 2026, 99);

      expect(result).toBeNull();
    });
  });

  describe('findByFacultyAndDateRange', () => {
    it('should return overlapping periods', async () => {
      const startDate = new Date('2026-03-01');
      const endDate = new Date('2026-07-31');

      const mockPeriods: AcademicPeriod[] = [
        {
          idAcademicPeriod: 1,
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-02-28'),
          facultyId: 1,
          classDuration: 45,
          academicYear: 2026,
          termNumber: 1,
          periodTypeId: 1,
        } as AcademicPeriod,
      ];

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockPeriods),
      };
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await repository.findByFacultyAndDateRange(1, startDate, endDate);

      expect(result).toEqual(mockPeriods);
    });

    it('should return empty array when no overlapping', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await repository.findByFacultyAndDateRange(
        1,
        new Date('2026-03-01'),
        new Date('2026-07-31'),
      );

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return academic period', async () => {
      const periodData: Partial<AcademicPeriod> = {
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-07-31'),
        facultyId: 1,
        classDuration: 45,
        academicYear: 2026,
        termNumber: 1,
        periodTypeId: 1,
      };

      const mockCreatedPeriod: AcademicPeriod = {
        ...periodData,
        idAcademicPeriod: 1,
      } as AcademicPeriod;

      mockRepository.save.mockResolvedValue(mockCreatedPeriod);

      const result = await repository.create(periodData);

      expect(result).toEqual(mockCreatedPeriod);
      expect(mockRepository.save).toHaveBeenCalledWith(periodData);
    });
  });
});
