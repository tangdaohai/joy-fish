import { _decorator, Component, director, Node, find } from 'cc';
import { PlatformFactory } from '../../platform/PlatformFactory';
import { IPlatform } from '../../platform/IPlatform';
import { AdManager } from '../../sdk/ads/AdManager';
import { LanguageManager } from '../../i18n/LanguageManager';
import { PlayerData } from '../player/PlayerData';

const { ccclass, property } = _decorator;

/**
 * 游戏管理器
 * 管理游戏全局状态和系统初始化
 */
@ccclass('GameManager')
export class GameManager extends Component {
  private static _instance: GameManager | null = null;
  
  // 单例访问
  public static get instance(): GameManager {
    if (!this._instance) {
      // 查找场景中是否已有 GameManager 节点
      const existingNode = find('GameManager');
      if (existingNode) {
        this._instance = existingNode.getComponent(GameManager);
      } else {
        // 创建新节点
        const node = new Node('GameManager');
        this._instance = node.addComponent(GameManager);
        director.addPersistRootNode(node);
      }
    }
    return this._instance!;
  }

  // 平台实例
  private platform: IPlatform | null = null;

  // 玩家数据
  private playerData: PlayerData | null = null;

  // 游戏状态
  private isGameInitialized: boolean = false;
  private isPaused: boolean = false;

  start() {
    this.initialize();
  }

  /**
   * 初始化所有系统
   */
  private async initialize(): Promise<void> {
    if (this.isGameInitialized) {
      return;
    }

    try {
      console.log('[GameManager] 开始初始化游戏系统...');

      // 初始化玩家数据
      this.initPlayerData();

      // 1. 初始化平台 SDK
      await this.initPlatform();

      // 2. 初始化广告 SDK
      await this.initAdSDK();

      // 3. 初始化国际化
      await this.initI18n();

      // 4. 初始化其他系统
      await this.initOtherSystems();

      this.isGameInitialized = true;
      console.log('[GameManager] 游戏系统初始化完成');

      // 5. 加载主场景
      this.loadMainScene();
    } catch (error) {
      console.error('[GameManager] 初始化失败:', error);
      throw error;
    }
  }

  /**
   * 初始化玩家数据
   */
  private initPlayerData(): void {
    this.playerData = PlayerData.load();
    console.log('[GameManager] 玩家数据初始化完成');
  }

  /**
   * 获取玩家数据
   */
  public getPlayerData(): PlayerData {
    if (!this.playerData) {
      console.warn('[GameManager] 玩家数据未初始化，正在加载默认数据');
      this.playerData = PlayerData.load();
    }
    return this.playerData;
  }

  /**
   * 初始化平台 SDK
   */
  private async initPlatform(): Promise<void> {
    console.log('[GameManager] 初始化平台 SDK...');
    this.platform = PlatformFactory.getPlatform();
    await this.platform.init();
    console.log('[GameManager] 平台 SDK 初始化完成，平台:', this.platform.getPlatformInfo().name);
  }

  /**
   * 初始化广告 SDK
   */
  private async initAdSDK(): Promise<void> {
    console.log('[GameManager] 初始化广告 SDK...');
    const adManager = AdManager.getInstance();
    
    // TODO: 注册具体的广告提供者
    // adManager.registerProvider('wechat', new WechatAdProvider());
    // adManager.registerProvider('douyin', new DouyinAdProvider());
    
    // 根据平台设置当前广告提供者
    if (adManager.isDomesticPlatform()) {
      console.log('[GameManager] 检测到国内平台，使用广告变现模式');
      // adManager.setCurrentProvider('wechat'); // 或其他平台
    } else {
      console.log('[GameManager] 检测到海外平台，使用买断制模式');
      // 海外版本可能不需要广告，或使用不同的广告策略
    }

    await adManager.init();
    console.log('[GameManager] 广告 SDK 初始化完成');
  }

  /**
   * 初始化国际化
   */
  private async initI18n(): Promise<void> {
    console.log('[GameManager] 初始化国际化...');
    const languageManager = LanguageManager.getInstance();
    await languageManager.init();
    console.log('[GameManager] 国际化初始化完成，当前语言:', languageManager.getCurrentLanguage());
  }

  /**
   * 初始化其他系统
   */
  private async initOtherSystems(): Promise<void> {
    console.log('[GameManager] 初始化其他系统...');
    // TODO: 初始化音频管理器、数据管理器、统计 SDK 等
  }

  /**
   * 加载主场景
   */
  private loadMainScene(): void {
    console.log('[GameManager] 加载主场景...');
    // director.loadScene('main');
  }

  /**
   * 获取平台实例
   */
  public getPlatform(): IPlatform | null {
    return this.platform;
  }

  /**
   * 检查是否是国内平台（广告变现）
   */
  public isDomesticPlatform(): boolean {
    return this.platform?.getPlatformInfo().isWechat || 
           this.platform?.getPlatformInfo().isAlipay || 
           this.platform?.getPlatformInfo().isDouyin;
  }

  /**
   * 检查是否是海外平台（买断制）
   */
  public isOverseasPlatform(): boolean {
    return !this.isDomesticPlatform();
  }

  /**
   * 游戏暂停
   */
  public pauseGame(): void {
    if (!this.isPaused) {
      this.isPaused = true;
      director.pause();
      console.log('[GameManager] 游戏已暂停');
    }
  }

  /**
   * 游戏恢复
   */
  public resumeGame(): void {
    if (this.isPaused) {
      this.isPaused = false;
      director.resume();
      console.log('[GameManager] 游戏已恢复');
    }
  }

  /**
   * 获取游戏状态
   */
  public isGameRunning(): boolean {
    return this.isGameInitialized && !this.isPaused;
  }
}
