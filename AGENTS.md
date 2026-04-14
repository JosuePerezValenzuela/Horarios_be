# AGENTS.md - Guía para agentes en horarios_be

Seguir PRINCIPIOS SOLID

## ⚠️ IMPORTANTE: Ejecutar comandos en Docker

Todos los comandos deben ejecutarse dentro del contenedor Docker. NO ejecutar directamente en la máquina local.

**Usuario**: El contenedor usa `node` (uid 1000), NO root. Los archivos deben ser de propiedad `node:node`.

```bash
# Estructura: docker compose exec [servicio] [comando]
Ej: docker compose exec --user node app-dev pnpm install
```

**Servicio**: `app-dev` (desarrollo con hot-reload)

**Regla**: TODO agente y subagente debe ejecutar comandos dentro del contenedor Docker, usando el usuario `node`.

---

## 🛠️ Stack Tecnológico

| Categoría       | Tecnología       | Versión |
| --------------- | ---------------- | ------- |
| Runtime         | Node.js          | 22.x    |
| Package Manager | pnpm             | 10.x    |
| Framework       | NestJS           | 11.x    |
| Lenguaje        | TypeScript       | 5.x     |
| Base de Datos   | PostgreSQL       | 16      |
| Contenedores    | Docker + Compose | latest  |

---

## 📋 Configuración del Proyecto

### Archivos de Configuración

| Archivo                  | Propósito                                                  |
| ------------------------ | ---------------------------------------------------------- |
| `.prettierrc`            | Formateo de código (quotes, trailing commas, line endings) |
| `eslint.config.mjs`      | Linting + reglas de TypeScript/NestJS                      |
| `tsconfig.json`          | Compilación TypeScript (strict mode, path aliases `@/*`)   |
| `.editorconfig`          | Consistencia entre editores                                |
| `lint-staged.config.mjs` | Linting solo en archivos staged                            |
| `.husky/pre-commit`      | Hook de Git que corre tests + lint-staged                  |

### Path Aliases

El proyecto usa `@/*` para imports limpios:

```typescript
// ✅ Correcto
import { UserService } from '@/user/user.service';

// ❌ Evitar
import { UserService } from '../../user/user.service';
```

### Algunos Scripts Disponibles

```bash
pnpm build          # Compilar TypeScript
pnpm format         # Formatear con Prettier
pnpm start          # Iniciar NestJS
pnpm start:dev      # Desarrollo con hot-reload
pnpm test           # Ejecutar tests
pnpm test:cov       # Coverage
pnpm run lint       # ESLint con fix
```

---

## 🔧 hooks de Git (Husky)

### Flujo de un commit

git commit, Husky (pre-commit), pnpm test, pnpm lint-staged y Commit confirmado

---

## 📝 Conventional Commits

El proyecto usa Conventional Commits con este formato:

```
<tipo>(<alcance>): <descripción>
```

### Tipos permitidos

| Tipo       | Descripción                                 |
| ---------- | ------------------------------------------- |
| `feat`     | Nueva funcionalidad                         |
| `fix`      | Corrección de bug                           |
| `chore`    | Tareas de mantenimiento (deps, config)      |
| `docs`     | Solo documentación                          |
| `refactor` | Refactorización sin cambio de funcionalidad |
| `test`     | Agregar o corregir tests                    |
| `style`    | Cambios de formato (no lógica)              |
| `perf`     | Mejora de rendimiento                       |
| `ci`       | Cambios en CI/CD                            |

---

## 🔗 Skills del Proyecto

El proyecto usa un sistema de skills configurado en `.atl/skill-registry.md`.

**Skills disponibles**:

- `issue-creation` - Creación de issues con templates
- `branch-pr` - Flujo de PRs vinculados a issues
- `judgment-day` - Revisión adversarial
- `skill-registry` - Actualizar registry de skills

Para más información, ver `.atl/skill-registry.md`.

---

## Reglas de Código

### Arquitectura: Hexagonal Modular

El proyecto sigue **Arquitectura Hexagonal** con organización modular:

```
src/
├── modules/           # Cada dominio (user, schedule, etc.)
│   ├── application/   # Casos de uso, DTOs (orquestación)
│   ├── domain/        # Entidades, value objects, interfaces (contratos), servicios
│   └── infrastructure# Controllers, repositories (implementaciones)
├── shared/           # Código compartido (guards, decorators, filters)
└── config/          # Configuración global
```

**Principios**:

- **Domain** es el núcleo - no depende de nadie. Contiene entidades, interfaces (contratos) y servicios con lógica de negocio pura
- **Application** orquesta los casos de uso y tiene los DTOs
- **Infrastructure** implementa los contratos (repositories) y contiene los adaptadores de entrada (controllers)

**Principios**:

- Cada módulo es independiente y autocontenido
- Depende de abstracciones (interfaces), no de implementaciones
- Los controllers NO contienen lógica de negocio
- Los repositories implementan interfaces definidas en domain

---

### Patrones de Diseño

| Patrón                         | Uso                                                  |
| ------------------------------ | ---------------------------------------------------- |
| **Dependency Injection**       | NestJS usa inyección por constructor automáticamente |
| **Repository Pattern**         | Abstracción de la base de datos                      |
| **DTO (Data Transfer Object)** | Validación y transformación de datos                 |
| **Value Objects**              | Objetos inmutables con validación                    |
| **Service Layer**              | Lógica de negocio en services                        |

### Tokens de Inyección (Custom Providers)

Los tokens de inyección se definen **UNA sola vez** en el dominio y se re-exportan desde el service:

```typescript
// domain/tokens.ts
export const ACADEMIC_PERIOD_REPOSITORY = 'ACADEMIC_PERIOD_REPOSITORY';

// domain/services/academic-period.service.ts
import { ACADEMIC_PERIOD_REPOSITORY } from '@/modules/academic-period/domain/tokens';
export { ACADEMIC_PERIOD_REPOSITORY }; // Re-export para acceso público

// infrastructure/module/academic-period.module.ts
import {
  AcademicPeriodService,
  ACADEMIC_PERIOD_REPOSITORY,
} from '.../domain/services/academic-period.service';
```

**Por qué no usar strings directamente?**

- Errores de typo en runtime son difíciles de debuguear
- Refactoring seguro (rename en un lugar actualiza todos)
- Autocompletado en IDE
- Tipo-safe en TypeScript

---

### TDD

El proyecto usa **TDD** con Jest y NestJS Testing y todo agente y subagente debe seguir TDD:

**Archivos de test**:

- Unit tests: `*.spec.ts` junto al archivo que testean
- E2E tests: en `test/`

**Comandos**:

pnpm test # Ejecutar tests
pnpm test:watch # Modo watch
pnpm test:cov # Coverage

**Convenciones**:

- Tests primero (red-green-refactor)
- Nombre del test describe el comportamiento esperado
- Un test verifica una cosa
- Evitar mocks excesivos - preferir integración con repositorios reales en memoria

### ESLint Rules Activas

- `@typescript-eslint/no-explicit-any` → **error**
- `@typescript-eslint/no-floating-promises` → **error**
- `@typescript-eslint/no-unused-vars` → **error** (excepto `_`)
- `prefer-const` → **error**
- `no-var` → **error**
- `no-console` → **warn** (usar logger de NestJS)
- `no-debugger` → **error**

### TypeScript Strict

El proyecto usa `strict: true`. Se espera código type-safe.

---
