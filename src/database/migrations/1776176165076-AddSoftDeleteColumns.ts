import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSoftDeleteColumns1776176165076 implements MigrationInterface {
  name = 'AddSoftDeleteColumns1776176165076';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Columnas de trazabilidad para soft-delete futuro
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "is_deleted" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`ALTER TABLE "academic_periods" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(
      `ALTER TABLE "academic_periods" ADD "delete_reason" character varying(500)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "delete_reason"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "academic_periods" DROP COLUMN "is_deleted"`);
  }
}
