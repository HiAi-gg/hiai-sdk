import pino, { type Logger, type LoggerOptions } from 'pino';
type LogFn = {
    (msg: string, obj?: unknown, ...args: unknown[]): void;
    (obj: Record<string, unknown>, msg?: string, ...args: unknown[]): void;
};
type FlexibleLogger = Omit<Logger, 'info' | 'error' | 'warn' | 'debug' | 'trace' | 'fatal'> & {
    info: LogFn;
    error: LogFn;
    warn: LogFn;
    debug: LogFn;
    trace: LogFn;
    fatal: LogFn;
};
export declare function createLogger(service: string, options?: LoggerOptions): FlexibleLogger;
export declare const apiLogger: FlexibleLogger;
export declare const generatorLogger: FlexibleLogger;
export declare const workerLogger: FlexibleLogger;
export declare function withCorrelationId(logger: pino.Logger, correlationId: string): pino.Logger<never, boolean>;
export { pino };
