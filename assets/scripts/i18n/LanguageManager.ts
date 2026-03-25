import { _decorator, resources, TextAsset } from 'cc';

/**
 * 支持的语言类型
 */
export enum LanguageType {
  SIMPLIFIED_CHINESE = 'zh_CN',      // 简体中文
  TRADITIONAL_CHINESE = 'zh_TW',     // 繁体中文
  ENGLISH = 'en_US',                 // 英文
  JAPANESE = 'ja_JP',                // 日文
  KOREAN = 'ko_KR',                  // 韩文
}

/**
 * 语言配置接口
 */
export interface LanguageConfig {
  [key: string]: string;
}

/**
 * 语言管理器
 * 统一管理多语言资源，支持运行时动态切换
 */
export class LanguageManager {
  private static instance: LanguageManager | null = null;
  private currentLanguage: LanguageType = LanguageType.SIMPLIFIED_CHINESE;
  private languageData: Map<LanguageType, LanguageConfig> = new Map();
  private isInitialized: boolean = false;

  private constructor() {}

  public static getInstance(): LanguageManager {
    if (!this.instance) {
      this.instance = new LanguageManager();
    }
    return this.instance;
  }

  /**
   * 初始化语言管理器
   */
  public async init(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // 检测系统语言
      this.detectSystemLanguage();
      
      // 加载所有语言配置文件
      await this.loadAllLanguages();
      
      this.isInitialized = true;
      console.log('[LanguageManager] 初始化完成，当前语言:', this.currentLanguage);
    } catch (error) {
      console.error('[LanguageManager] 初始化失败:', error);
      throw error;
    }
  }

  /**
   * 检测系统语言
   */
  private detectSystemLanguage(): void {
    // @ts-ignore
    const systemLang = window.navigator ? navigator.language : 'zh-CN';
    
    if (systemLang.includes('zh-CN') || systemLang.includes('zh-Hans')) {
      this.currentLanguage = LanguageType.SIMPLIFIED_CHINESE;
    } else if (systemLang.includes('zh-TW') || systemLang.includes('zh-HK')) {
      this.currentLanguage = LanguageType.TRADITIONAL_CHINESE;
    } else if (systemLang.includes('en')) {
      this.currentLanguage = LanguageType.ENGLISH;
    } else if (systemLang.includes('ja')) {
      this.currentLanguage = LanguageType.JAPANESE;
    } else if (systemLang.includes('ko')) {
      this.currentLanguage = LanguageType.KOREAN;
    } else {
      // 默认使用英文
      this.currentLanguage = LanguageType.ENGLISH;
    }
  }

  /**
   * 加载所有语言配置文件
   */
  private async loadAllLanguages(): Promise<void> {
    const languages = Object.keys(LanguageType) as LanguageType[];
    
    for (const lang of languages) {
      try {
        await this.loadLanguage(lang);
      } catch (error) {
        console.warn(`[LanguageManager] 加载语言文件失败 ${lang}:`, error);
      }
    }
  }

  /**
   * 加载指定语言配置文件
   */
  private async loadLanguage(language: LanguageType): Promise<void> {
    return new Promise((resolve, reject) => {
      resources.load(`data/i18n/${language}.json`, TextAsset, (err, asset) => {
        if (err) {
          // 如果文件不存在，使用空配置
          console.warn(`[LanguageManager] 语言文件不存在：${language}`);
          this.languageData.set(language, {});
          resolve();
        } else {
          try {
            const config = JSON.parse(asset.text);
            this.languageData.set(language, config);
            console.log(`[LanguageManager] 语言文件加载成功：${language}`);
            resolve();
          } catch (error) {
            console.error(`[LanguageManager] 解析语言文件失败：${language}`, error);
            reject(error);
          }
        }
      });
    });
  }

  /**
   * 设置当前语言
   */
  public setLanguage(language: LanguageType): void {
    if (this.languageData.has(language)) {
      this.currentLanguage = language;
      console.log('[LanguageManager] 语言已切换:', language);
      // TODO: 触发 UI 更新事件
    } else {
      console.error('[LanguageManager] 不支持的语言:', language);
    }
  }

  /**
   * 获取翻译文本
   * @param key 翻译键
   * @param params 可选的参数替换
   */
  public t(key: string, params?: Record<string, string>): string {
    const config = this.languageData.get(this.currentLanguage);
    if (!config) {
      return key;
    }

    let text = config[key] || key;

    // 参数替换
    if (params) {
      for (const paramKey in params) {
        if (params.hasOwnProperty(paramKey)) {
          text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), params[paramKey]);
        }
      }
    }

    return text;
  }

  /**
   * 获取当前语言类型
   */
  public getCurrentLanguage(): LanguageType {
    return this.currentLanguage;
  }

  /**
   * 获取所有支持的语言
   */
  public getSupportedLanguages(): LanguageType[] {
    return Array.from(this.languageData.keys());
  }

  /**
   * 检查是否支持某种语言
   */
  public isSupported(language: LanguageType): boolean {
    return this.languageData.has(language);
  }
}

// 便捷的翻译函数
export function t(key: string, params?: Record<string, string>): string {
  return LanguageManager.getInstance().t(key, params);
}
