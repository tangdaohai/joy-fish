import { GameConfig } from '../constants/GameConfig';

/**
 * 日志级别
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

/**
 * 日志工具类
 * 统一管理游戏日志输出，支持按级别过滤
 */
export class Logger {
  private static level: LogLevel = GameConfig.DEBUG_MODE ? LogLevel.DEBUG : LogLevel.WARN;
  private static prefix: string = '[Game]';

  /**
   * 设置日志级别
   */
  public static setLevel(level: LogLevel): void {
    this.level = level;
  }

  /**
   * 设置日志前缀
   */
  public static setPrefix(prefix: string): void {
    this.prefix = prefix;
  }

  /**
   * 调试日志
   */
  public static debug(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.debug(`${this.prefix}[DEBUG]`, message, ...args);
    }
  }

  /**
   * 信息日志
   */
  public static info(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.INFO) {
      console.info(`${this.prefix}[INFO]`, message, ...args);
    }
  }

  /**
   * 警告日志
   */
  public static warn(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`${this.prefix}[WARN]`, message, ...args);
    }
  }

  /**
   * 错误日志
   */
  public static error(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(`${this.prefix}[ERROR]`, message, ...args);
    }
  }

  /**
   * 追踪日志（带堆栈）
   */
  public static trace(message: string): void {
    if (this.level <= LogLevel.DEBUG) {
      console.log(`${this.prefix}[TRACE]`, message);
      console.trace();
    }
  }

  /**
   * 性能开始（仅支持部分环境）
   */
  public static profile(label: string): void {
    if (this.level <= LogLevel.DEBUG) {
      // @ts-ignore
      if (console.profile) {
        // @ts-ignore
        console.profile(`${this.prefix}${label}`);
      } else {
        console.log(`${this.prefix}[PROFILE START]`, label);
      }
    }
  }

  /**
   * 性能结束（仅支持部分环境）
   */
  public static profileEnd(label: string): void {
    if (this.level <= LogLevel.DEBUG) {
      // @ts-ignore
      if (console.profileEnd) {
        // @ts-ignore
        console.profileEnd(`${this.prefix}${label}`);
      } else {
        console.log(`${this.prefix}[PROFILE END]`, label);
      }
    }
  }

  /**
   * 计时开始
   */
  public static time(label: string): void {
    if (this.level <= LogLevel.DEBUG) {
      console.time(`${this.prefix}${label}`);
    }
  }

  /**
   * 计时结束
   */
  public static timeEnd(label: string): void {
    if (this.level <= LogLevel.DEBUG) {
      console.timeEnd(`${this.prefix}${label}`);
    }
  }
}
