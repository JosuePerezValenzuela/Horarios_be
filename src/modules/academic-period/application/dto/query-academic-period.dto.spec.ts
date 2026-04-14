import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { QueryAcademicPeriodDto, OrderDirection } from './query-academic-period.dto';

describe('QueryAcademicPeriodDto', () => {
  describe('Validación de parámetros de paginación', () => {
    it('should pass with valid pagination parameters', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: 1,
        limit: 10,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should use default values when pagination is not provided', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {});

      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(10);
    });

    it('should fail when page is less than 1', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('page');
    });

    it('should fail when page is negative', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: -1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('page');
    });

    it('should fail when limit is less than 1', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        limit: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('limit');
    });

    it('should fail when limit exceeds 100', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        limit: 101,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('limit');
    });

    it('should pass with limit at maximum (100)', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        limit: 100,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });

  describe('Validación de filtros', () => {
    it('should pass with valid facultyId', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        facultyId: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass with valid academicYear', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        academicYear: 2026,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail when academicYear is less than 2000', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        academicYear: 1999,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('academicYear');
    });

    it('should pass with academicYear above 2100 (no max limit)', async () => {
      // Since we removed @Max(2100), academicYear can now be any value >= 2000
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        academicYear: 9999,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass with valid periodTypeId', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        periodTypeId: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass with multiple filters', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: 2,
        limit: 20,
        facultyId: 1,
        academicYear: 2026,
        periodTypeId: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass with optional filters (undefined)', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: 1,
        limit: 10,
        facultyId: undefined,
        academicYear: undefined,
        periodTypeId: undefined,
      });

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });

  describe('Validación de ordenamiento', () => {
    it('should use default orderBy (startDate)', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {});

      expect(dto.orderBy).toBe('startDate');
    });

    it('should use default orderDir (DESC)', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {});

      expect(dto.orderDir).toBe(OrderDirection.DESC);
    });

    it('should pass with valid orderBy values', async () => {
      const validOrderFields = ['startDate', 'endDate', 'academicYear', 'createdAt'];

      for (const field of validOrderFields) {
        const dto = plainToInstance(QueryAcademicPeriodDto, { orderBy: field });
        const errors = await validate(dto);
        expect(errors.length).toBe(0);
      }
    });

    it('should pass with valid orderDir values', async () => {
      const dtoAsc = plainToInstance(QueryAcademicPeriodDto, { orderDir: OrderDirection.ASC });
      const dtoDesc = plainToInstance(QueryAcademicPeriodDto, { orderDir: OrderDirection.DESC });

      expect((await validate(dtoAsc)).length).toBe(0);
      expect((await validate(dtoDesc)).length).toBe(0);
    });

    it('should allow custom orderBy value', async () => {
      // orderBy is optional and accepts any string, validation happens at query builder level
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        orderBy: 'customField',
      });

      const errors = await validate(dto);
      // No validation error because orderBy is optional string
      expect(errors.length).toBe(0);
    });
  });

  describe('Validación de tipos', () => {
    // NOTA: Con @Type(() => Number), class-transformer convierte automáticamente strings a números
    // Por lo tanto, los tests de validación de tipo de string a número ya no aplican
    // El transformer maneja la conversión, la validación de rango (Min/Max) es lo que aplica después

    it('should use default values when page is string', async () => {
      // Con @Type(() => Number), un string se convierte a número automáticamente
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        page: '1' as unknown as number,
      });

      expect(dto.page).toBe(1); // Se transforma correctamente
    });

    it('should handle string limit and convert to number', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        limit: '10' as unknown as number,
      });

      expect(dto.limit).toBe(10); // Se transforma correctamente
    });

    it('should handle string facultyId and convert to number', async () => {
      const dto = plainToInstance(QueryAcademicPeriodDto, {
        facultyId: '1' as unknown as number,
      });

      expect(dto.facultyId).toBe(1); // Se transforma correctamente
    });
  });
});
