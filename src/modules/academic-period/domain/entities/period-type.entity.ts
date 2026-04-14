import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Entidad que representa un tipo de período (ej: Cuatrimestre, Semestre, Trimestre).
 * Tabla de referencia catálogo.
 */
@Entity('period_types')
export class PeriodType {
  @PrimaryGeneratedColumn('increment', { name: 'id_period_type' })
  idPeriodType!: number;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 255,
  })
  description!: string;

  // ─────────────────────────────────────────────────────────────────────────
  // Campos de trazabilidad
  // ─────────────────────────────────────────────────────────────────────────

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt!: Date;
}
