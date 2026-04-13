import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 001: Create period_types table
    await queryRunner.query(`
      CREATE TABLE horarios.period_types ( 
        id_period_type bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
        description varchar NOT NULL,
        CONSTRAINT periods_types_pk PRIMARY KEY (id_period_type)
      )
    `);

    // 002: Create academic_periods table
    await queryRunner.query(`
      CREATE TABLE horarios.academic_periods ( 
        id_academic_period bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
        start_date date NOT NULL, 
        end_date date NOT NULL, 
        faculty_id smallint NOT NULL, 
        period_class smallint NOT NULL, 
        academic_year smallint NOT NULL, 
        term_number smallint NOT NULL, 
        period_type_id bigint NOT NULL,
        CONSTRAINT academic_periods_check_dates CHECK ((end_date > start_date)),
        CONSTRAINT academic_periods_check_period_class CHECK ((period_class > 0)),
        CONSTRAINT academic_periods_check_term_number CHECK ((term_number > 0)),
        CONSTRAINT academic_periods_pk PRIMARY KEY (id_academic_period),
        CONSTRAINT academic_periods_unique UNIQUE (faculty_id, academic_year, term_number),
        CONSTRAINT academic_periods_periods_types_fk FOREIGN KEY (period_type_id) REFERENCES horarios.period_types(id_period_type)
      )
    `);

    // Index for faculty_id
    await queryRunner.query(`
      CREATE INDEX academic_periods_faculty_id_idx ON horarios.academic_periods USING btree (faculty_id)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS academic_periods_faculty_id_idx`);
    await queryRunner.query(`DROP TABLE IF EXISTS horarios.academic_periods`);
    await queryRunner.query(`DROP TABLE IF EXISTS horarios.period_types`);
  }
}
