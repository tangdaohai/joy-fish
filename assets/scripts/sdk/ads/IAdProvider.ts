/**
 * 广告提供者接口
 * 所有广告 SDK 都需要实现此接口
 */

export enum AdType {
  /** 横幅广告 */
  BANNER = 'banner',
  /** 插屏广告 */
  INTERSTITIAL = 'interstitial',
  /** 激励视频广告 */
  REWARDED = 'rewarded',
}

export interface AdConfig {
  adUnitId: string;
  type: AdType;
  platform: string; // 'wechat' | 'alipay' | 'douyin' | 'admob'
}

export interface AdReward {
  amount: number;
  currency?: string; // 奖励类型，如 'gold', 'diamond'
}

export interface IAdProvider {
  /**
   * 初始化广告 SDK
   */
  init(): Promise<void>;

  /**
   * 预加载广告
   */
  loadAd(adConfig: AdConfig): Promise<void>;

  /**
   * 显示广告
   */
  showAd(adConfig: AdConfig): Promise<void>;

  /**
   * 隐藏广告（主要用于横幅广告）
   */
  hideAd(adConfig: AdConfig): void;

  /**
   * 销毁广告
   */
  destroyAd(adConfig: AdConfig): void;

  /**
   * 检查广告是否已加载
   */
  isAdReady(adUnitId: string): boolean;
}

/**
 * 广告事件回调
 */
export interface AdEventCallbacks {
  onLoad?: () => void;
  onError?: (error: Error) => void;
  onShow?: () => void;
  onHide?: () => void;
  onClick?: () => void;
  onReward?: (reward: AdReward) => void;
}
