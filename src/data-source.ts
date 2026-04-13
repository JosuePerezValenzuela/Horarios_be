import { DataSource } from 'typeorm';
import { databaseConfig } from './config/database.config';

// Usar la misma configuración que la app
export const AppDataSource = new DataSource(databaseConfig);

// Inicializar para CLI (migrations, seeders)
AppDataSource.initialize()
  .then(() => console.log('Data Source initialized'))
  .catch(err => console.error('Error initializing Data Source', err));
