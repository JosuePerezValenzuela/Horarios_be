import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAcademicPeriodConstraints1776176165075 implements MigrationInterface {
  name = 'AddAcademicPeriodConstraints1776176165075';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // period_types: agregar timestamps
    await queryRunner.query(
      `ALTER TABLE "period_types" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "period_types" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );

    // academic_periods: agregar class_duration SIN NOT NULL primero (la tabla ya tiene datos)
    await queryRunner.query(`ALTER TABLE "academic_periods" ADD "class_duration" smallint`);
    // Actualizar valores null a un valor por defecto
    await queryRunner.query(
      `UPDATE "academic_periods" SET "class_duration" = 45 WHERE "class_duration" IS NULL`,
    );
    // Ahora agregar NOT NULL
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ALTER COLUMN "class_duration" SET NOT NULL`,
    );

    // Agregar timestamps
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );

    // Columnas de trazabilidad (preparado para soft-delete futuro)
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "is_deleted" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`ALTER TABLE "academic_periods" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "delete_reason" character varying(500)`,
    );

    // Índice en faculty_id
    await queryRunner.query(
      `CREATE INDEX "academic_periods_faculty_id_idx" ON "academic_periods" ("faculty_id") `,
    );

    // CHECK constraints
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD CONSTRAINT "academic_periods_check_term_number" CHECK (term_number > 0)`,
    );
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD CONSTRAINT "academic_periods_check_class_duration" CHECK (class_duration > 0)`,
    );
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD CONSTRAINT "academic_periods_check_dates" CHECK (end_date > start_date)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "academic_periods" DROP CONSTRAINT "academic_periods_check_dates"`,
    );
    await queryRunner.query(
      `ALTER TABLE "academic_periods" DROP CONSTRAINT "academic_periods_check_class_duration"`,
    );
    await queryRunner.query(
      `ALTER TABLE "academic_periods" DROP CONSTRAINT "academic_periods_check_term_number"`,
    );
    await queryRunner.query(`DROP INDEX "horarios"."academic_periods_faculty_id_idx"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "delete_reason"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "is_deleted"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "class_duration"`);
    await queryRunner.query(`ALTER TABLE "period_types" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "period_types" DROP COLUMN "created_at"`);
  }
}
