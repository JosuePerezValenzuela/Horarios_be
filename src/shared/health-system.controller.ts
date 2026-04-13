import { Controller, Get } from '@nestjs/common';

/**
 * Controller para health checks y recursos del sistema.
 * Se monta SIN el global prefix (`api/v1`) para que esté disponible en `/health` y `/favicon.ico`.
 *
 * Uso típico:
 * - `/health` → Liveness/readiness probes de Kubernetes
 * - `/favicon.ico` → Evita 404s en navegadores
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

  @Get('favicon.ico')
  favicon(): void {
    // No content - el navegador cachea esto
  }
}
