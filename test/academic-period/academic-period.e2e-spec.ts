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
  // ESCENARIOS DE CONSULTA (GET)
  // =============================================================================

  // =============================================================================
  // Escenario 1: Visualización exitosa del listado de períodos académicos
  // Given que el usuario autenticado tiene permisos para consultar períodos académicos
  // When accede a la pantalla de consulta de períodos académicos
  // Then el sistema debe mostrar el listado de períodos académicos registrados
  // And cada registro debe visualizarse en una tabla
  // =============================================================================
  describe('Escenario 1: Visualización exitosa del listado', () => {
    it('should return 200 with paginated list of academic periods', async () => {
      // Crear períodos de prueba
      const period1 = {
        faculty_id: 1,
        academic_year: 2099,
        term_number: 1,
        period_type_id: 1,
        start_date: '2099-03-01',
        end_date: '2099-07-31',
        class_duration: 45,
      };

      const period2 = {
        faculty_id: 1,
        academic_year: 2099,
        term_number: 2,
        period_type_id: 1,
        start_date: '2099-08-01',
        end_date: '2099-12-31',
        class_duration: 45,
      };

      const res1 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(period1)
        .expect(201);
      createdPeriodIds.push(res1.body.idAcademicPeriod);

      const res2 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(period2)
        .expect(201);
      createdPeriodIds.push(res2.body.idAcademicPeriod);

      // Consultar listado
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(2);
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('limit');
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('hasNextPage');
      expect(response.body.pagination).toHaveProperty('hasPreviousPage');

      // Verificar estructura del periodo en respuesta
      const firstPeriod = response.body.data[0];
      expect(firstPeriod).toHaveProperty('idAcademicPeriod');
      expect(firstPeriod).toHaveProperty('facultyId');
      expect(firstPeriod).toHaveProperty('academicYear');
      expect(firstPeriod).toHaveProperty('termNumber');
      expect(firstPeriod).toHaveProperty('startDate');
      expect(firstPeriod).toHaveProperty('endDate');
      expect(firstPeriod).toHaveProperty('periodType');
      expect(firstPeriod.periodType).toHaveProperty('id');
      expect(firstPeriod.periodType).toHaveProperty('description');
    });
  });

  // =============================================================================
  // Escenario 4: Filtrar períodos académicos por criterios de búsqueda
  // Given que existen períodos académicos registrados
  // And el usuario se encuentra en la pantalla de consulta
  // When aplica uno o más filtros de búsqueda
  // Then el sistema debe mostrar únicamente los registros que cumplan con los criterios seleccionados
  // =============================================================================
  describe('Escenario 4: Filtrar períodos por criterios de búsqueda', () => {
    it('should filter by facultyId', async () => {
      // Crear períodos en diferentes facultades - usar años únicos para evitar conflictos
      const filterPeriod1 = {
        faculty_id: 1,
        academic_year: 2101,
        term_number: 1,
        period_type_id: 1,
        start_date: '2101-03-01',
        end_date: '2101-07-31',
        class_duration: 45,
      };

      const filterPeriod2 = {
        faculty_id: 2,
        academic_year: 2101,
        term_number: 2,
        period_type_id: 1,
        start_date: '2101-08-01',
        end_date: '2101-12-31',
        class_duration: 45,
      };

      const res1 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(filterPeriod1)
        .expect(201);
      createdPeriodIds.push(res1.body.idAcademicPeriod);

      const res2 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(filterPeriod2)
        .expect(201);
      createdPeriodIds.push(res2.body.idAcademicPeriod);

      // Filtrar por facultyId = 1
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?facultyId=1')
        .expect(200);

      expect(response.body.data.length).toBeGreaterThanOrEqual(1);
      expect(response.body.data.every(p => p.facultyId === 1)).toBe(true);
    });

    it('should filter by academicYear', async () => {
      // Crear períodos de diferentes años - usar años únicos
      const yearPeriod1 = {
        faculty_id: 1,
        academic_year: 2102,
        term_number: 1,
        period_type_id: 1,
        start_date: '2102-03-01',
        end_date: '2102-07-31',
        class_duration: 45,
      };

      const yearPeriod2 = {
        faculty_id: 1,
        academic_year: 2103,
        term_number: 1,
        period_type_id: 1,
        start_date: '2103-03-01',
        end_date: '2103-07-31',
        class_duration: 45,
      };

      const res1 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(yearPeriod1)
        .expect(201);
      createdPeriodIds.push(res1.body.idAcademicPeriod);

      const res2 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(yearPeriod2)
        .expect(201);
      createdPeriodIds.push(res2.body.idAcademicPeriod);

      // Filtrar por academicYear = 2102
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?academicYear=2102')
        .expect(200);

      expect(response.body.data.length).toBeGreaterThanOrEqual(1);
      expect(response.body.data.every(p => p.academicYear === 2102)).toBe(true);
    });

    it('should filter by periodTypeId', async () => {
      // Crear períodos de diferentes tipos - usar años únicos
      const typePeriod1 = {
        faculty_id: 1,
        academic_year: 2104,
        term_number: 1,
        period_type_id: 1,
        start_date: '2104-03-01',
        end_date: '2104-07-31',
        class_duration: 45,
      };

      const typePeriod2 = {
        faculty_id: 1,
        academic_year: 2104,
        term_number: 2,
        period_type_id: 2,
        start_date: '2104-08-01',
        end_date: '2104-12-31',
        class_duration: 45,
      };

      const res1 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(typePeriod1)
        .expect(201);
      createdPeriodIds.push(res1.body.idAcademicPeriod);

      const res2 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(typePeriod2)
        .expect(201);
      createdPeriodIds.push(res2.body.idAcademicPeriod);

      // Filtrar por periodTypeId = 1
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?periodTypeId=1')
        .expect(200);

      expect(response.body.data.length).toBeGreaterThanOrEqual(1);
      expect(response.body.data.every(p => p.periodTypeId === 1)).toBe(true);
    });

    it('should filter by multiple criteria', async () => {
      // Usar años únicos para evitar conflictos
      const multiPeriod1 = {
        faculty_id: 1,
        academic_year: 2105,
        term_number: 1,
        period_type_id: 1,
        start_date: '2105-03-01',
        end_date: '2105-07-31',
        class_duration: 45,
      };

      const multiPeriod2 = {
        faculty_id: 1,
        academic_year: 2105,
        term_number: 2,
        period_type_id: 1,
        start_date: '2105-08-01',
        end_date: '2105-12-31',
        class_duration: 45,
      };

      const multiPeriod3 = {
        faculty_id: 2,
        academic_year: 2105,
        term_number: 1,
        period_type_id: 1,
        start_date: '2105-03-01',
        end_date: '2105-07-31',
        class_duration: 45,
      };

      const res1 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(multiPeriod1)
        .expect(201);
      createdPeriodIds.push(res1.body.idAcademicPeriod);

      const res2 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(multiPeriod2)
        .expect(201);
      createdPeriodIds.push(res2.body.idAcademicPeriod);

      const res3 = await request(app.getHttpServer())
        .post('/api/v1/academic-periods')
        .send(multiPeriod3)
        .expect(201);
      createdPeriodIds.push(res3.body.idAcademicPeriod);

      // Filtrar por facultyId=1 Y academicYear=2105
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?facultyId=1&academicYear=2105')
        .expect(200);

      // Verificar que los resultados cumplan con los filtros
      expect(response.body.data.length).toBe(2);
      expect(response.body.data.every(p => p.facultyId === 1 && p.academicYear === 2105)).toBe(
        true,
      );
    });
  });

  // =============================================================================
  // Escenario 5: Mostrar mensaje cuando no existen resultados
  // Given que el usuario aplica filtros de búsqueda
  // And no existen períodos académicos que coincidan con esos criterios
  // When el sistema procesa la consulta
  // Then el sistema debe mostrar una tabla vacía o estado vacío
  // And debe informar que no existen resultados para la búsqueda realizada
  // =============================================================================
  describe('Escenario 5: Mostrar mensaje cuando no existen resultados', () => {
    it('should return empty array when no periods match filters', async () => {
      // Usar valores de filtro que existan pero no coincidan (facultyId=99 no existe en el seed)
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?facultyId=99')
        .expect(200);

      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
      expect(response.body.pagination.totalPages).toBe(0);
      expect(response.body.pagination.hasNextPage).toBe(false);
      expect(response.body.pagination.hasPreviousPage).toBe(false);
    });
  });

  // =============================================================================
  // Pruebas de validación de parámetros de query
  // =============================================================================
  describe('Validación de parámetros de consulta', () => {
    it('should use default pagination values when not provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods')
        .expect(200);

      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });

    it('should return 400 when page is less than 1', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?page=0')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 when limit exceeds 100', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?limit=101')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 when academicYear is out of range', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/academic-periods?academicYear=1999')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
        class_duration: 45,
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
