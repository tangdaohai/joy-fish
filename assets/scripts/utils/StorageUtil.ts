import { Logger } from './Logger';

/**
 * 存储工具类
 * 提供统一的数据持久化接口，支持本地存储和平台云存储
 */
export class StorageUtil {
  private static prefix: string = 'JoyFish_';

  /**
   * 保存数据到本地存储
   */
  public static save(key: string, value: any): void {
    try {
      const fullKey = this.prefix + key;
      const stringValue = JSON.stringify(value);
      
      if (this.isMiniProgram()) {
        // 小程序环境使用同步 API
        // @ts-ignore
        if (window.wx) {
          // @ts-ignore
          wx.setStorageSync(fullKey, stringValue);
        // @ts-ignore
        } else if (window.my) {
          // @ts-ignore
          my.setStorageSync({ key: fullKey, data: stringValue });
        // @ts-ignore
        } else if (window.tt) {
          // @ts-ignore
          tt.setStorageSync(fullKey, stringValue);
        }
      } else {
        // Web 环境
        localStorage.setItem(fullKey, stringValue);
      }
      
      Logger.debug('Storage: 保存成功', key);
    } catch (error) {
      Logger.error('Storage: 保存失败', key, error);
      throw error;
    }
  }

  /**
   * 从本地存储加载数据
   */
  public static load<T>(key: string, defaultValue?: T): T | null {
    try {
      const fullKey = this.prefix + key;
      let value: string | null = null;

      if (this.isMiniProgram()) {
        // 小程序环境
        // @ts-ignore
        if (window.wx) {
          // @ts-ignore
          value = wx.getStorageSync(fullKey);
        // @ts-ignore
        } else if (window.my) {
          // @ts-ignore
          const result = my.getStorageSync({ key: fullKey });
          value = result.data || null;
        // @ts-ignore
        } else if (window.tt) {
          // @ts-ignore
          value = tt.getStorageSync(fullKey);
        }
      } else {
        // Web 环境
        value = localStorage.getItem(fullKey);
      }

      if (value === null || value === undefined) {
        return defaultValue !== undefined ? defaultValue : null;
      }

      const parsed = JSON.parse(value) as T;
      Logger.debug('Storage: 加载成功', key);
      return parsed;
    } catch (error) {
      Logger.error('Storage: 加载失败', key, error);
      return defaultValue !== undefined ? defaultValue : null;
    }
  }

  /**
   * 删除存储数据
   */
  public static remove(key: string): void {
    try {
      const fullKey = this.prefix + key;

      if (this.isMiniProgram()) {
        // @ts-ignore
        if (window.wx) {
          // @ts-ignore
          wx.removeStorageSync(fullKey);
        // @ts-ignore
        } else if (window.my) {
          // @ts-ignore
          my.removeStorageSync({ key: fullKey });
        // @ts-ignore
        } else if (window.tt) {
          // @ts-ignore
          tt.removeStorageSync(fullKey);
        }
      } else {
        localStorage.removeItem(fullKey);
      }

      Logger.debug('Storage: 删除成功', key);
    } catch (error) {
      Logger.error('Storage: 删除失败', key, error);
    }
  }

  /**
   * 清空所有存储数据
   */
  public static clear(): void {
    try {
      if (this.isMiniProgram()) {
        // @ts-ignore
        if (window.wx) {
          // @ts-ignore
          wx.clearStorageSync();
        // @ts-ignore
        } else if (window.my) {
          // @ts-ignore
          my.clearStorageSync();
        // @ts-ignore
        } else if (window.tt) {
          // @ts-ignore
          tt.clearStorageSync();
        }
      } else {
        localStorage.clear();
      }

      Logger.info('Storage: 已清空所有数据');
    } catch (error) {
      Logger.error('Storage: 清空失败', error);
    }
  }

  /**
   * 检查是否为小程序环境
   */
  private static isMiniProgram(): boolean {
    // @ts-ignore
    return window.wx !== undefined || window.my !== undefined || window.tt !== undefined;
  }

  /**
   * 获取存储配额信息（仅 Web 环境）
   */
  public static async getQuotaInfo(): Promise<{ usage: number; quota: number } | null> {
    if (this.isMiniProgram()) {
      return null;
    }

    try {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        return {
          usage: estimate.usage || 0,
          quota: estimate.quota || 0,
        };
      }
      return null;
    } catch (error) {
      Logger.warn('Storage: 无法获取配额信息', error);
      return null;
    }
  }
}
