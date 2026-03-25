import { IPlatform } from './IPlatform';
import { WebPlatform } from './web/WebPlatform';

/**
 * 平台工厂类
 * 根据构建环境自动创建对应的平台实例
 */
export class PlatformFactory {
  private static instance: IPlatform | null = null;

  /**
   * 获取平台实例（单例模式）
   */
  public static getPlatform(): IPlatform {
    if (!this.instance) {
      this.instance = this.createPlatform();
    }
    return this.instance;
  }

  /**
   * 根据环境创建平台实例
   */
  private static createPlatform(): IPlatform {
    // 注意：这里需要根据实际构建条件判断
    // Cocos Creator 提供了 sys 对象来判断运行环境
    
    // @ts-ignore
    const isWechat = window.wx !== undefined;
    // @ts-ignore
    const isAlipay = window.my !== undefined;
    // @ts-ignore
    const isDouyin = window.tt !== undefined;

    if (isWechat) {
      console.log('当前平台：微信小程序');
      // return new WechatPlatform(); // 后续实现
    }

    if (isAlipay) {
      console.log('当前平台：支付宝小程序');
      // return new AlipayPlatform(); // 后续实现
    }

    if (isDouyin) {
      console.log('当前平台：抖音小程序');
      // return new DouyinPlatform(); // 后续实现
    }

    console.log('当前平台：Web/H5（测试环境）');
    return new WebPlatform();
  }

  /**
   * 重置平台实例（用于测试）
   */
  public static reset() {
    this.instance = null;
  }
}
