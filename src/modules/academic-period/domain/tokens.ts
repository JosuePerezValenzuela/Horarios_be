/**
 * Tokens de inyección para el módulo Academic Period.
 * Se definen UNA sola vez en el dominio y se importan en service e infrastructure.
 *
 * Por qué no usar strings directamente?
 * - Errores de typo en runtime son difíciles de debuguear
 * - Refactoring seguro (rename en un lugar actualiza todos)
 * - Autocompletado en IDE
 * - Tipo-safe en TypeScript
 *
 * @see https://docs.nestjs.com/fundamentals/custom-providers
 */

export const ACADEMIC_PERIOD_REPOSITORY = 'ACADEMIC_PERIOD_REPOSITORY';
