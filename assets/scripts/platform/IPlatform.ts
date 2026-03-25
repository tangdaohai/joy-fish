/**
 * 平台接口定义
 * 所有平台适配类都必须实现此接口
 */

export interface ShareMessage {
  title: string;
  description: string;
  imageUrl?: string;
  query?: string;
}

export interface AdOptions {
  adId: string;
  type?: 'banner' | 'interstitial' | 'rewarded';
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export interface PlatformInfo {
  name: string;
  isWechat: boolean;
  isAlipay: boolean;
  isDouyin: boolean;
  isWeb: boolean;
  isIOS: boolean;
  isAndroid: boolean;
}

export interface IPlatform {
  /**
   * 初始化平台 SDK
   */
  init(): Promise<void>;

  /**
   * 获取平台信息
   */
  getPlatformInfo(): PlatformInfo;

  /**
   * 显示广告
   */
  showAd(options: AdOptions): Promise<void>;

  /**
   * 隐藏广告
   */
  hideAd(adId: string): void;

  /**
   * 分享功能
   */
  share(message: ShareMessage): Promise<void>;

  /**
   * 登录（如果需要）
   */
  login?(): Promise<any>;

  /**
   * 获取用户信息（如果需要）
   */
  getUserInfo?(): Promise<any>;

  /**
   * 检查版本更新
   */
  checkUpdate?(): void;

  /**
   * 跳转到小程序（多平台间跳转）
   */
  navigateToMiniProgram?(appId: string, path?: string): void;
}
