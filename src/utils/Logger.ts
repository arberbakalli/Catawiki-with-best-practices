// src/utils/Logger.ts

/**
 * Logger utility for test automation
 * Provides structured logging with multiple levels and optional context
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

export interface LogContext {
  [key: string]: unknown;
}

export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;
  private prefix: string;

  private constructor(prefix = '[TEST]', logLevel = LogLevel.INFO) {
    this.prefix = prefix;
    this.logLevel = logLevel;
  }

  /**
   * Get singleton instance of Logger
   */
  static getInstance(prefix?: string, logLevel?: LogLevel): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(prefix, logLevel);
    }
    return Logger.instance;
  }

  /**
   * Create a child logger with a specific prefix
   */
  child(prefix: string): Logger {
    return new Logger(`${this.prefix}:${prefix}`, this.logLevel);
  }

  /**
   * Set the log level threshold
   */
  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  /**
   * Get current log level
   */
  getLogLevel(): LogLevel {
    return this.logLevel;
  }

  /**
   * Debug level logging - for detailed diagnostic information
   */
  debug(message: string, context?: LogContext): void {
    if (this.logLevel <= LogLevel.DEBUG) {
      this.log('DEBUG', message, context);
    }
  }

  /**
   * Info level logging - for general informational messages
   */
  info(message: string, context?: LogContext): void {
    if (this.logLevel <= LogLevel.INFO) {
      this.log('INFO', message, context);
    }
  }

  /**
   * Warn level logging - for potentially problematic situations
   */
  warn(message: string, context?: LogContext): void {
    if (this.logLevel <= LogLevel.WARN) {
      this.log('WARN', message, context);
    }
  }

  /**
   * Error level logging - for error events
   */
  error(message: string, error?: Error | unknown, context?: LogContext): void {
    if (this.logLevel <= LogLevel.ERROR) {
      const errorContext =
        error instanceof Error
          ? { message: error.message, stack: error.stack, ...context }
          : { error, ...context };
      this.log('ERROR', message, errorContext);
    }
  }

  /**
   * Internal logging method with consistent formatting
   */
  private log(level: string, message: string, context?: LogContext): void {
    const timestamp = new Date().toISOString();
    const formattedMessage = `${timestamp} ${this.prefix} [${level}] ${message}`;

    // Color codes for different log levels (works in most terminals)
    const colors = {
      DEBUG: '\x1b[36m', // Cyan
      INFO: '\x1b[32m', // Green
      WARN: '\x1b[33m', // Yellow
      ERROR: '\x1b[31m', // Red
      RESET: '\x1b[0m', // Reset
    };

    const coloredMessage = `${colors[level as keyof typeof colors] || ''}${formattedMessage}${colors.RESET}`;

    // Log to appropriate console method
    switch (level) {
      case 'ERROR':
        console.error(coloredMessage, context || '');
        break;
      case 'WARN':
        console.warn(coloredMessage, context || '');
        break;
      case 'DEBUG':
        console.debug(coloredMessage, context || '');
        break;
      default:
        console.log(coloredMessage, context || '');
    }
  }

  /**
   * Log test step (useful for test reporting)
   */
  step(stepNumber: number, description: string): void {
    this.info(`Step ${stepNumber}: ${description}`);
  }

  /**
   * Log test result
   */
  result(status: 'PASS' | 'FAIL' | 'SKIP', message: string, context?: LogContext): void {
    const statusEmoji = {
      PASS: '✅',
      FAIL: '❌',
      SKIP: '⏭️',
    };

    this.info(`${statusEmoji[status]} ${message}`, context);
  }
}

// Export default singleton instance
export const logger = Logger.getInstance();

// Export factory function for child loggers
export function createLogger(prefix: string): Logger {
  return Logger.getInstance().child(prefix);
}
