import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}
