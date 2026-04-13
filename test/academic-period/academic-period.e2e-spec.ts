import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { AcademicPeriod } from '../../src/modules/academic-period/domain/entities/academic-period.entity';

describe('AcademicPeriod E2E', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // Cleanup específico por ID
  let createdPeriodId: number | undefined;

  afterEach(async () => {
    if (createdPeriodId) {
      await dataSource.getRepository(AcademicPeriod).delete(createdPeriodId);
      createdPeriodId = undefined;
    }
  });

  describe('Escenario 1: Registrar período académico válido', () => {
    it('should create an academic period when valid data is provided', async () => {
      const validPayload = {
        faculty_id: 1,
        academic_year: 2099,
        term_number: 1,
        period_type_id: 1,
        start_date: '2099-03-01',
        end_date: '2099-07-31',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(validPayload)
        .expect(201);

      expect(response.body).toHaveProperty('idAcademicPeriod');
      expect(response.body.facultyId).toBe(validPayload.faculty_id);
      expect(response.body.academicYear).toBe(validPayload.academic_year);
      expect(response.body.termNumber).toBe(validPayload.term_number);
      expect(response.body.periodTypeId).toBe(validPayload.period_type_id);

      createdPeriodId = response.body.idAcademicPeriod;
    });
  });

  describe('Escenario 2: Error al crear período con datos inválidos', () => {
    it('should return 400 when required fields are missing', async () => {
      const invalidPayload = {
        faculty_id: 1,
        term_number: 1,
        period_type_id: 1,
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(invalidPayload)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });
});
