/**
 * Next.js Instrumentation
 * This file runs once when the server starts
 */

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateEnvironment } = await import("./lib/utils/env-validator");
    const { checkServiceHealth } = await import("./lib/utils/service-health");

    validateEnvironment();
    await checkServiceHealth();
  }
}
