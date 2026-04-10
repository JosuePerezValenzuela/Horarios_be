-- =============================================================================
-- Migration: 002_create_academic_periods.sql
-- Description: Crea la tabla de períodos académicos
-- =============================================================================

CREATE TABLE horarios.academic_periods ( 
  id_academic_period bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  start_date date NOT NULL, 
  end_date date NOT NULL, 
  faculty_id smallint NOT NULL, 
  period_class smallint NOT NULL, 
  academic_year smallint NOT NULL, 
  term_number smallint NOT NULL, 
  period_type_id bigint NOT NULL,
  CONSTRAINT academic_periods_check_dates CHECK ((end_date > start_date)),
  CONSTRAINT academic_periods_check_period_class CHECK ((period_class > 0)),
  CONSTRAINT academic_periods_check_term_number CHECK ((term_number > 0)),
  CONSTRAINT academic_periods_pk PRIMARY KEY (id_academic_period),
  CONSTRAINT academic_periods_unique UNIQUE (faculty_id, academic_year, term_number),
  CONSTRAINT academic_periods_periods_types_fk FOREIGN KEY (period_type_id) REFERENCES horarios.period_types(id_period_type)
);

CREATE INDEX academic_periods_faculty_id_idx ON horarios.academic_periods USING btree (faculty_id);