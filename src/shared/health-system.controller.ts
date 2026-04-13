import { Controller, Get } from '@nestjs/common';

/**
 * Controller para health checks.
 * Se monta SIN el global prefix (`api/v1`) para que esté disponible en `/health`.
 *
 * Uso típico:
 * - `/health` → Liveness/readiness probes de Kubernetes
 */
@Controller()
export class HealthSystemController {
  @Get('health')
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
