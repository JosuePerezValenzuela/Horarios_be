#!/usr/bin/env node

/**
 * Healthcheck Script for Container
 *
 * Este script verifica que la aplicación NestJS esté funcionando correctamente.
 * Usado por Docker HEALTHCHECK y Docker Compose healthcheck.
 *
 * Uso:
 *   node healthcheck.js
 *
 * Exit codes:
 *   0 = Healthy
 *   1 = Unhealthy
 */

const http = require('http');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';
const TIMEOUT = 5000; // 5 segundos timeout

// Realizar request HTTP al endpoint de health
function checkHealth() {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: HOST,
        port: PORT,
        path: '/api/v1/health',
        method: 'GET',
        timeout: TIMEOUT,
      },
      res => {
        // Aceptar cualquier código 2xx como healthy
        if (res.statusCode >= 200 && res.statusCode < 300) {
          let body = '';
          res.on('data', chunk => (body += chunk));
          res.on('end', () => {
            try {
              const health = JSON.parse(body);
              console.log(`[${new Date().toISOString()}] Health check passed:`, health);
              resolve(true);
            } catch {
              // Si no es JSON, pero es 2xx, considerar healthy
              console.log(`[${new Date().toISOString()}] Health check passed (non-JSON response)`);
              resolve(true);
            }
          });
        } else {
          console.error(
            `[${new Date().toISOString()}] Health check failed: HTTP ${res.statusCode}`,
          );
          reject(new Error(`HTTP ${res.statusCode}`));
        }
      },
    );

    req.on('error', err => {
      console.error(`[${new Date().toISOString()}] Health check error:`, err.message);
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy();
      console.error(`[${new Date().toISOString()}] Health check timeout after ${TIMEOUT}ms`);
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

// Función principal
async function main() {
  try {
    await checkHealth();
    process.exit(0); // Healthy
  } catch (error) {
    // Intentar fallback al endpoint raíz
    console.log(`[${new Date().toISOString()}] Trying fallback to root endpoint...`);

    try {
      await new Promise((resolve, reject) => {
        const req = http.request(
          {
            hostname: HOST,
            port: PORT,
path: '/api/v1/health',
        method: 'GET',
        timeout: TIMEOUT
      },
      (res) => {
        // Aceptar cualquier código 2xx como healthy (incluye 404 si existe el route)
        if (res.statusCode >= 200 && res.statusCode < 400) {
            console.log(
              `[${new Date().toISOString()}] Fallback health check passed: HTTP ${res.statusCode}`,
            );
            resolve(true);
          },
        );

        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Request timeout'));
        });

        req.end();
      });

      process.exit(0); // Healthy (fallback)
    } catch (fallbackError) {
      console.error(
        `[${new Date().toISOString()}] Health check failed completely:`,
        fallbackError.message,
      );
      process.exit(1); // Unhealthy
    }
  }
}

// Ejecutar
main();
