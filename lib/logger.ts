type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: any;
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  correlationId?: string;
  error?: Error;
}

class Logger {
  private correlationId?: string;

  constructor(correlationId?: string) {
    this.correlationId = correlationId;
  }

  private log(level: LogLevel, message: string, context?: LogContext, error?: Error) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      correlationId: this.correlationId,
    };

    if (error) {
      entry.error = error;
      entry.context = {
        ...context,
        errorMessage: error.message,
        errorStack: error.stack,
      };
    }

    // In production, send to logging service (DataDog, LogDNA, etc.)
    // For now, console output with proper formatting
    const logMessage = `[${entry.timestamp}] [${level.toUpperCase()}]${
      entry.correlationId ? ` [${entry.correlationId}]` : ''
    } ${message}`;

    const contextStr = entry.context ? `\n${JSON.stringify(entry.context, null, 2)}` : '';

    switch (level) {
      case 'debug':
        console.debug(logMessage + contextStr);
        break;
      case 'info':
        console.info(logMessage + contextStr);
        break;
      case 'warn':
        console.warn(logMessage + contextStr);
        break;
      case 'error':
        console.error(logMessage + contextStr);
        if (error?.stack) {
          console.error(error.stack);
        }
        break;
    }
  }

  debug(message: string, context?: LogContext) {
    this.log('debug', message, context);
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: LogContext) {
    this.log('error', message, context, error);
  }

  withCorrelationId(correlationId: string): Logger {
    return new Logger(correlationId);
  }
}

// Default logger instance
export const logger = new Logger();

// Create a logger with correlation ID (useful for request tracing)
export function createLogger(correlationId?: string): Logger {
  return new Logger(correlationId);
}
