import { DataSourceOptions } from 'typeorm';

/**
 * Configuración de base de datos compartida entre:
 * - NestJS (TypeOrmModule)
 * - CLI (migrations, seeders)
 */
export const databaseConfig = {
  type: 'postgres' as const,
  host: process.env.POSTGRES_HOST || 'db',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  username: process.env.POSTGRES_USER || 'horarios',
  password: process.env.POSTGRES_PASSWORD || 'changeme',
  database: process.env.POSTGRES_DB || 'horarios_be',
  schema: 'horarios',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: ['src/**/*/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations',
  // Pool configuration
  extra: {
    pool_size: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
} satisfies DataSourceOptions;
