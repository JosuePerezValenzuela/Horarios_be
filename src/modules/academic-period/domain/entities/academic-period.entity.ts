import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { PeriodType } from './period-type.entity';

@Entity('academic_periods')
@Unique(['facultyId', 'academicYear', 'termNumber'])
export class AcademicPeriod {
  @PrimaryGeneratedColumn('increment', { name: 'id_academic_period' })
  idAcademicPeriod!: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate!: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate!: Date;

  @Column({ name: 'faculty_id', type: 'int2' })
  facultyId!: number;

  @Column({ name: 'academic_year', type: 'int2' })
  academicYear!: number;

  @Column({ name: 'term_number', type: 'int2' })
  termNumber!: number;

  @Column({ name: 'period_type_id', type: 'int8' })
  periodTypeId!: number;

  @ManyToOne(() => PeriodType)
  @JoinColumn({ name: 'period_type_id' })
  periodType!: PeriodType;
}
