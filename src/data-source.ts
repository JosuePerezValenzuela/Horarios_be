import { DataSource } from 'typeorm';
import { databaseConfig } from './config/database.config';
import { AcademicPeriod } from './modules/academic-period/domain/entities/academic-period.entity';
import { PeriodType } from './modules/academic-period/domain/entities/period-type.entity';

// DataSource para CLI (migrations, seeders)
// Las entities se cargan directamente porque autoLoadEntities es solo para NestJS TypeOrmModule
export const AppDataSource = new DataSource({
  ...databaseConfig,
  entities: [AcademicPeriod, PeriodType],
});

// Inicializar para CLI (migrations, seeders)
AppDataSource.initialize()
  .then(() => console.log('Data Source initialized'))
  .catch(err => console.error('Error initializing Data Source', err));
