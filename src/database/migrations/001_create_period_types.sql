-- =============================================================================
-- Migration: 001_create_period_types.sql
-- Description: Crea la tabla de tipos de períodos académicos
-- =============================================================================

CREATE TABLE horarios.period_types ( 
  id_period_type bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  description varchar NOT NULL,
  CONSTRAINT periods_types_pk PRIMARY KEY (id_period_type)
);