import { IAdProvider, AdConfig, AdType, AdReward } from './IAdProvider';

/**
 * 广告管理器
 * 统一管理所有广告 SDK，提供简洁的广告操作接口
 */
export class AdManager {
  private static instance: AdManager | null = null;
  private adProviders: Map<string, IAdProvider> = new Map();
  private currentProvider: IAdProvider | null = null;
  private isInitialized: boolean = false;

  private constructor() {}

  public static getInstance(): AdManager {
    if (!this.instance) {
      this.instance = new AdManager();
    }
    return this.instance;
  }

  /**
   * 注册广告提供者
   */
  public registerProvider(name: string, provider: IAdProvider): void {
    this.adProviders.set(name, provider);
    console.log(`[AdManager] 注册广告提供者：${name}`);
  }

  /**
   * 设置当前使用的广告提供者
   */
  public setCurrentProvider(name: string): void {
    const provider = this.adProviders.get(name);
    if (provider) {
      this.currentProvider = provider;
      console.log(`[AdManager] 设置当前广告提供者：${name}`);
    } else {
      console.error(`[AdManager] 未找到广告提供者：${name}`);
    }
  }

  /**
   * 初始化广告 SDK
   */
  public async init(providerName?: string): Promise<void> {
    if (this.isInitialized) {
      console.log('[AdManager] 广告 SDK 已初始化');
      return;
    }

    try {
      // 如果指定了提供者，只初始化该提供者
      if (providerName) {
        const provider = this.adProviders.get(providerName);
        if (provider) {
          await provider.init();
          this.currentProvider = provider;
        }
      } else {
        // 否则初始化所有已注册的提供者
        for (const [name, provider] of this.adProviders.entries()) {
          try {
            await provider.init();
            console.log(`[AdManager] ${name} 广告 SDK 初始化完成`);
          } catch (error) {
            console.error(`[AdManager] ${name} 广告 SDK 初始化失败:`, error);
          }
        }
      }

      this.isInitialized = true;
      console.log('[AdManager] 广告 SDK 初始化完成');
    } catch (error) {
      console.error('[AdManager] 广告 SDK 初始化失败:', error);
      throw error;
    }
  }

  /**
   * 预加载广告
   */
  public async loadAd(config: AdConfig): Promise<void> {
    if (!this.currentProvider) {
      console.error('[AdManager] 当前没有设置广告提供者');
      return;
    }

    try {
      await this.currentProvider.loadAd(config);
      console.log(`[AdManager] 广告预加载成功：${config.adUnitId}`);
    } catch (error) {
      console.error(`[AdManager] 广告预加载失败：${config.adUnitId}`, error);
      throw error;
    }
  }

  /**
   * 显示广告
   */
  public async showAd(config: AdConfig, reward?: AdReward): Promise<void> {
    if (!this.currentProvider) {
      console.error('[AdManager] 当前没有设置广告提供者');
      return;
    }

    try {
      await this.currentProvider.showAd(config);
      console.log(`[AdManager] 广告显示成功：${config.adUnitId}`);
      
      // 如果是激励视频广告，发放奖励
      if (config.type === AdType.REWARDED && reward) {
        this.onReward(reward);
      }
    } catch (error) {
      console.error(`[AdManager] 广告显示失败：${config.adUnitId}`, error);
      throw error;
    }
  }

  /**
   * 隐藏广告
   */
  public hideAd(config: AdConfig): void {
    if (!this.currentProvider) {
      return;
    }
    this.currentProvider.hideAd(config);
  }

  /**
   * 销毁广告
   */
  public destroyAd(config: AdConfig): void {
    if (!this.currentProvider) {
      return;
    }
    this.currentProvider.destroyAd(config);
  }

  /**
   * 检查广告是否可用
   */
  public isAdReady(adUnitId: string): boolean {
    if (!this.currentProvider) {
      return false;
    }
    return this.currentProvider.isAdReady(adUnitId);
  }

  /**
   * 发放奖励（激励视频）
   */
  private onReward(reward: AdReward): void {
    console.log('[AdManager] 发放奖励:', reward);
    // TODO: 这里需要触发游戏内的奖励发放逻辑
    // 可以通过事件系统通知 GameManager 或其他模块
  }

  /**
   * 是否为国内平台（仅广告变现）
   */
  public isDomesticPlatform(): boolean {
    // @ts-ignore
    return window.wx !== undefined || window.my !== undefined || window.tt !== undefined;
  }

  /**
   * 是否为海外平台（可能需要混合变现）
   */
  public isOverseasPlatform(): boolean {
    // @ts-ignore
    return !this.isDomesticPlatform();
  }
}
