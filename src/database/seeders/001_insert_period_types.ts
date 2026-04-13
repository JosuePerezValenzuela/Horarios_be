import { AppDataSource } from '@/data-source';

async function seed() {
  // Esperar a que el DataSource esté inicializado
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    // Insert period types
    await queryRunner.query(`
      INSERT INTO horarios.period_types (description) VALUES 
        ('Primer semestre'),
        ('Segundo semestre'),
        ('Verano'),
        ('Invierno')
    `);

    console.log('Seeding completed: period_types inserted');
  } finally {
    await queryRunner.release();
  }
}

seed()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
