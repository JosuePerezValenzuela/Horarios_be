import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
  Check,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PeriodType } from './period-type.entity';

/**
 * Entidad que representa un período académico en el sistema de horarios.
 * Maneja soft-delete para mantener trazabilidad de registros eliminados.
 */
@Entity('academic_periods')
@Unique(['facultyId', 'academicYear', 'termNumber'])
@Check('academic_periods_check_dates', 'end_date > start_date')
@Check('academic_periods_check_class_duration', 'class_duration > 0')
@Check('academic_periods_check_term_number', 'term_number > 0')
export class AcademicPeriod {
  @PrimaryGeneratedColumn('increment', { name: 'id_academic_period' })
  idAcademicPeriod!: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate!: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate!: Date;

  @Column({ name: 'faculty_id', type: 'smallint' })
  @Index('academic_periods_faculty_id_idx')
  facultyId!: number;

  @Column({ name: 'class_duration', type: 'smallint', nullable: false })
  classDuration!: number;

  @Column({ name: 'academic_year', type: 'smallint' })
  academicYear!: number;

  @Column({ name: 'term_number', type: 'smallint' })
  termNumber!: number;

  @Column({ name: 'period_type_id', type: 'bigint' })
  periodTypeId!: number;

  @ManyToOne(() => PeriodType)
  @JoinColumn({ name: 'period_type_id' })
  periodType!: PeriodType;

  // ─────────────────────────────────────────────────────────────────────────
  // Campos de trazabilidad (soft-delete)
  // ─────────────────────────────────────────────────────────────────────────

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt!: Date;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt!: Date | null;

  @Column({
    name: 'delete_reason',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  deleteReason!: string | null;
}
