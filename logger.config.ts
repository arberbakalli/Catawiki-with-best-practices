// src/utils/logger.config.ts

import { Logger, LogLevel } from './src/utils/Logger';

/**
 * Configure logger based on environment
 */
export function configureLogger(): Logger {
  const logger = Logger.getInstance();

  // Determine log level based on environment
  const logLevel = getLogLevelFromEnvironment();
  logger.setLogLevel(logLevel);

  return logger;
}

/**
 * Get appropriate log level based on environment variables
 */
function getLogLevelFromEnvironment(): LogLevel {
  // 1. Check explicit LOG_LEVEL environment variable
  if (process.env.LOG_LEVEL) {
    const level = process.env.LOG_LEVEL.toUpperCase();
    if (level in LogLevel) {
      return LogLevel[level as keyof typeof LogLevel];
    }
  }

  // 2. Check if running in CI
  if (process.env.CI === 'true') {
    return LogLevel.INFO; // Less verbose in CI
  }

  // 3. Check if running in debug mode
  if (process.env.DEBUG === 'true' || process.env.PWDEBUG === '1') {
    return LogLevel.DEBUG; // Very verbose for debugging
  }

  // 4. Check NODE_ENV
  if (process.env.NODE_ENV === 'production') {
    return LogLevel.WARN; // Only warnings and errors in production
  }

  if (process.env.NODE_ENV === 'test') {
    return LogLevel.INFO; // Standard verbosity for tests
  }

  // 5. Default for development
  return LogLevel.DEBUG;
}

/**
 * Example usage in playwright.config.ts
 */
export function setupGlobalLogger(): void {
  const logger = configureLogger();

  logger.info('Logger configured', {
    level: LogLevel[logger.getLogLevel()],
    environment: process.env.NODE_ENV || 'development',
    ci: process.env.CI === 'true',
  });
}
