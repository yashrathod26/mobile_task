import { env } from '@/core/config/env';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
}

const LOG_PREFIX = '[Amrut]';

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 500;

  private shouldLog(): boolean {
    return env.ENABLE_LOGGING || __DEV__;
  }

  private write(level: LogLevel, message: string, context?: Record<string, unknown>) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    if (!this.shouldLog()) return;

    const formatted = `${LOG_PREFIX} [${level.toUpperCase()}] ${message}`;
    switch (level) {
      case 'debug':
        console.debug(formatted, context ?? '');
        break;
      case 'info':
        console.info(formatted, context ?? '');
        break;
      case 'warn':
        console.warn(formatted, context ?? '');
        break;
      case 'error':
        console.error(formatted, context ?? '');
        break;
    }
  }

  debug(message: string, context?: Record<string, unknown>) {
    this.write('debug', message, context);
  }

  info(message: string, context?: Record<string, unknown>) {
    this.write('info', message, context);
  }

  warn(message: string, context?: Record<string, unknown>) {
    this.write('warn', message, context);
  }

  error(message: string, context?: Record<string, unknown>) {
    this.write('error', message, context);
  }

  getRecentLogs(count = 50): LogEntry[] {
    return this.logs.slice(-count);
  }
}

export const logger = new Logger();
