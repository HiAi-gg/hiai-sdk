import { createRequire } from 'node:module';
import pino, { type Logger, type LoggerOptions } from 'pino';

function resolvePinoPretty(): string | undefined {
  try {
    return createRequire(import.meta.url).resolve('pino-pretty');
  } catch {
    return undefined;
  }
}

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

export function createLogger(service: string, options?: LoggerOptions): FlexibleLogger {
  const isDev = process.env.NODE_ENV !== 'production';
  const prettyTarget = isDev ? resolvePinoPretty() : undefined;

  const logger = pino({
    level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
    name: service,
    transport: prettyTarget
      ? {
          target: prettyTarget,
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
          },
        }
      : undefined,
    base: { service },
    ...options,
  });

  const handler = {
    get(target: Logger, prop: string | symbol, receiver: unknown) {
      const original = Reflect.get(target, prop, receiver);
      if (
        typeof original === 'function' &&
        ['info', 'error', 'warn', 'debug', 'trace', 'fatal'].includes(prop as string)
      ) {
        return (...args: unknown[]) => {
          if (args.length >= 2 && typeof args[0] === 'string' && typeof args[1] === 'object' && args[1] !== null) {
            const [msg, obj, ...rest] = args;
            return (original as (...a: unknown[]) => unknown).call(target, obj, msg, ...rest);
          }
          return (original as (...a: unknown[]) => unknown).apply(target, args);
        };
      }
      return original;
    },
  };

  return new Proxy(logger, handler) as unknown as FlexibleLogger;
}

export const apiLogger = createLogger('api');
export const generatorLogger = createLogger('generator');
export const workerLogger = createLogger('worker');

export function withCorrelationId(logger: pino.Logger, correlationId: string) {
  return logger.child({ correlationId });
}

export { pino };
