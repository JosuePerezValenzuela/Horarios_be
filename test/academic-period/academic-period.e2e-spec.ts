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

  // Cleanup por ID
  let createdPeriodIds: number[] = [];

  afterEach(async () => {
    for (const id of createdPeriodIds) {
      await dataSource.getRepository(AcademicPeriod).delete(id);
    }
    createdPeriodIds = [];
  });

  // =============================================================================
  // Escenario 1: Registrar un periodo academico valido
  // Given que el usuario autenticado tiene permisos para registrar periodos académicos
  // And existe una facultad válida
  // And existe un tipo de periodo válido
  // And no existe otro periodo de la misma facultad con solapamiento de fechas
  // And no existe otro periodo de la misma facultad con el mismo academic_year y term_number
  // When el usuario registra un periodo académico con datos válidos
  // Then el sistema debe guardar el periodo académico correctamente
  // And debe mostrar un mensaje de confirmación
  // And el nuevo periodo debe estar disponible en la lista de periodos académicos
  // =============================================================================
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

      createdPeriodIds.push(response.body.idAcademicPeriod);
    });
  });

  // =============================================================================
  // Escenario 2: Rechazo por solapamiento de fechas en la misma facultad
  // Given que ya existe un periodo académico registrado para una facultad
  // And el nuevo periodo tiene fechas que se solapan con el periodo existente
  // When el usuario intenta registrar el nuevo periodo académico
  // Then el sistema no debe guardar el registro
  // And debe mostrar un mensaje indicando que existe solapamiento con otro periodo académico de la misma facultad
  // =============================================================================
  describe('Escenario 2: Rechazo por solapamiento de fechas en la misma facultad', () => {
    it('should return 409 when dates overlap with existing period', async () => {
      // Crear período base
      const basePayload = {
        faculty_id: 1,
        academic_year: 2098,
        term_number: 1,
        period_type_id: 1,
        start_date: '2098-03-01',
        end_date: '2098-07-31',
      };

      const baseResponse = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(basePayload)
        .expect(201);

      createdPeriodIds.push(baseResponse.body.idAcademicPeriod);

      // Intentar crear período con fechas que se solapan
      const overlappingPayload = {
        faculty_id: 1,
        academic_year: 2098,
        term_number: 2,
        period_type_id: 1,
        start_date: '2098-05-01', // Dentro del período base
        end_date: '2098-09-30',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(overlappingPayload)
        .expect(409);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('solapa');
    });
  });

  // =============================================================================
  // Escenario 3: Permitir fechas similares en distinta facultad
  // Given que ya existe un periodo académico registrado para una facultad
  // And el nuevo periodo pertenece a una facultad diferente
  // And el nuevo periodo tiene fechas iguales o solapadas con el periodo existente
  // When el usuario registra el nuevo periodo académico
  // Then el sistema debe permitir el registro
  // And debe guardar el periodo correctamente
  // =============================================================================
  describe('Escenario 3: Permitir fechas similares en distinta facultad', () => {
    it('should allow overlapping dates in different faculties', async () => {
      // Crear período base en facultad 1
      const basePayload = {
        faculty_id: 1,
        academic_year: 2097,
        term_number: 1,
        period_type_id: 1,
        start_date: '2097-03-01',
        end_date: '2097-07-31',
      };

      const baseResponse = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(basePayload)
        .expect(201);

      createdPeriodIds.push(baseResponse.body.idAcademicPeriod);

      // Crear período con mismas fechas en facultad 2
      const overlappingPayload = {
        faculty_id: 2,
        academic_year: 2097,
        term_number: 1,
        period_type_id: 1,
        start_date: '2097-03-01',
        end_date: '2097-07-31',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(overlappingPayload)
        .expect(201);

      expect(response.body.facultyId).toBe(2);
      createdPeriodIds.push(response.body.idAcademicPeriod);
    });
  });

  // =============================================================================
  // Escenario 4: Rechazo por duplicidad de academic_year y term_number dentro de la misma facultad
  // Given que ya existe un periodo académico registrado con academic_year y term_number para una facultad
  // When el usuario intenta registrar otro periodo con el mismo academic_year y term_number en la misma facultad
  // Then el sistema no debe guardar el registro
  // And debe mostrar un mensaje indicando que ya existe un periodo académico para esa gestión y término en la facultad
  // =============================================================================
  describe('Escenario 4: Rechazo por duplicidad de academic_year y term_number', () => {
    it('should return 409 when same year and term already exist for faculty', async () => {
      // Crear período base
      const basePayload = {
        faculty_id: 1,
        academic_year: 2096,
        term_number: 1,
        period_type_id: 1,
        start_date: '2096-03-01',
        end_date: '2096-07-31',
      };

      const baseResponse = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(basePayload)
        .expect(201);

      createdPeriodIds.push(baseResponse.body.idAcademicPeriod);

      // Intentar crear duplicado
      const duplicatePayload = {
        faculty_id: 1,
        academic_year: 2096,
        term_number: 1,
        period_type_id: 2,
        start_date: '2096-08-01',
        end_date: '2096-12-31',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(duplicatePayload)
        .expect(409);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('gestión y término');
    });
  });

  // =============================================================================
  // Escenario 5: Permitir mismo academic_year y term_number en otra facultad
  // Given que ya existe un periodo académico registrado con academic_year y term_number en una facultad
  // And el nuevo registro pertenece a otra facultad
  // When el usuario registra el nuevo periodo académico
  // Then el sistema debe permitir el registro
  // And debe guardar el periodo correctamente
  // =============================================================================
  describe('Escenario 5: Permitir mismo academic_year y term_number en distinta facultad', () => {
    it('should allow same year and term in different faculties', async () => {
      // Crear período base en facultad 1
      const basePayload = {
        faculty_id: 1,
        academic_year: 2095,
        term_number: 1,
        period_type_id: 1,
        start_date: '2095-03-01',
        end_date: '2095-07-31',
      };

      const baseResponse = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(basePayload)
        .expect(201);

      createdPeriodIds.push(baseResponse.body.idAcademicPeriod);

      // Crear mismo año y término en facultad 2
      const samePayload = {
        faculty_id: 2,
        academic_year: 2095,
        term_number: 1,
        period_type_id: 1,
        start_date: '2095-03-01',
        end_date: '2095-07-31',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(samePayload)
        .expect(201);

      expect(response.body.facultyId).toBe(2);
      createdPeriodIds.push(response.body.idAcademicPeriod);
    });
  });

  // =============================================================================
  // Escenario 6: Rechazo por fechas inválidas
  // Given que el usuario completó el formulario de registro
  // When ingresa una start_date mayor que end_date
  // Then el sistema no debe guardar el registro
  // And debe mostrar un mensaje indicando que la fecha de inicio no puede ser posterior a la fecha de fin
  // =============================================================================
  describe('Escenario 6: Rechazo por fechas inválidas', () => {
    it('should return 400 when start_date is after end_date', async () => {
      const invalidPayload = {
        faculty_id: 1,
        academic_year: 2094,
        term_number: 1,
        period_type_id: 1,
        start_date: '2094-07-31',
        end_date: '2094-03-01', // Invertido
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(invalidPayload)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('fecha');
    });
  });

  // =============================================================================
  // Escenario 7: Rechazo por campos obligatorios incompletos
  // Given que el usuario accede al formulario de registro de periodos académicos
  // When intenta guardar el formulario sin completar todos los campos obligatorios
  // Then el sistema no debe guardar el registro
  // And debe mostrar los mensajes de validación correspondientes en los campos faltantes
  // =============================================================================
  describe('Escenario 7: Rechazo por campos obligatorios incompletos', () => {
    it('should return 400 when required fields are missing', async () => {
      const invalidPayload = {
        faculty_id: 1,
        term_number: 1,
        period_type_id: 1,
        // Faltan: academic_year, start_date, end_date
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(invalidPayload)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  // =============================================================================
  // Escenario 9: Rechazo por tipo de periodo inexistente
  // Given que el usuario envía una solicitud de registro con un period_type_id inexistente
  // When el backend valida la información recibida
  // Then el sistema no debe guardar el registro
  // And debe responder con un mensaje indicando que el tipo de periodo no es válido
  // =============================================================================
  describe('Escenario 9: Rechazo por tipo de periodo inexistente', () => {
    it('should return 400 when period_type_id does not exist', async () => {
      const invalidPayload = {
        faculty_id: 1,
        academic_year: 2093,
        term_number: 1,
        period_type_id: 9999, // No existe
        start_date: '2093-03-01',
        end_date: '2093-07-31',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(invalidPayload)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('tipo de período');
    });
  });
});
