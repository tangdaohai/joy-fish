import { IPlatform, PlatformInfo, ShareMessage, AdOptions } from '../IPlatform';

/**
 * Web/H5 平台实现
 * 用于开发阶段测试，不实现实际的平台功能
 */
export class WebPlatform implements IPlatform {
  private platformInfo: PlatformInfo = {
    name: 'Web',
    isWechat: false,
    isAlipay: false,
    isDouyin: false,
    isWeb: true,
    isIOS: false,
    isAndroid: false,
  };

  async init(): Promise<void> {
    console.log('[WebPlatform] 初始化完成');
    return Promise.resolve();
  }

  getPlatformInfo(): PlatformInfo {
    return this.platformInfo;
  }

  async showAd(options: AdOptions): Promise<void> {
    console.log('[WebPlatform] 显示广告（模拟）:', options.adId);
    // Web 环境不实际显示广告，仅做日志输出
    if (options.onSuccess) {
      setTimeout(() => options.onSuccess!(), 1000);
    }
    return Promise.resolve();
  }

  hideAd(adId: string): void {
    console.log('[WebPlatform] 隐藏广告:', adId);
  }

  async share(message: ShareMessage): Promise<void> {
    console.log('[WebPlatform] 分享:', message);
    // Web 环境下使用 navigator.share API（如果支持）
    if (navigator.share) {
      try {
        await navigator.share({
          title: message.title,
          text: message.description,
          url: window.location.href,
        });
      } catch (error) {
        console.error('[WebPlatform] 分享失败:', error);
      }
    } else {
      console.log('[WebPlatform] 当前浏览器不支持分享功能');
    }
  }

  checkUpdate?(): void {
    console.log('[WebPlatform] 检查版本更新');
    // Web 环境可以检查 service worker 更新等
  }
}
