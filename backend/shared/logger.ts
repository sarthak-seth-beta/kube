interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  service: string;
  workerId: string;
  [key: string]: any;
}

export class Logger {
  private workerId: string;
  private service: string;

  constructor(service: string, workerId: string = 'local') {
    this.service = service;
    this.workerId = workerId;
  }

  private createLogEntry(level: string, message: string, meta?: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.service,
      workerId: this.workerId,
      ...meta
    };
  }

  info(message: string, meta?: any): void {
    const logEntry = this.createLogEntry('INFO', message, meta);
    console.log(JSON.stringify(logEntry));
  }

  error(message: string, meta?: any): void {
    const logEntry = this.createLogEntry('ERROR', message, meta);
    console.error(JSON.stringify(logEntry));
  }

  warn(message: string, meta?: any): void {
    const logEntry = this.createLogEntry('WARN', message, meta);
    console.warn(JSON.stringify(logEntry));
  }

  debug(message: string, meta?: any): void {
    const logEntry = this.createLogEntry('DEBUG', message, meta);
    console.debug(JSON.stringify(logEntry));
  }

  setWorkerId(workerId: string): void {
    this.workerId = workerId;
  }
}
