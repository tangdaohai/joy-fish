/**
 * 游戏配置常量
 * 包含所有游戏相关的配置参数
 */

export class GameConfig {
  // ==================== 游戏基础配置 ====================
  /** 游戏帧率 */
  public static readonly FPS: number = 60;
  
  /** 是否显示调试信息 */
  public static readonly DEBUG_MODE: boolean = true;
  
  /** 游戏版本 */
  public static readonly VERSION: string = '1.0.0';

  // ==================== 炮台配置 ====================
  /** 最小炮台等级 */
  public static readonly MIN_CANNON_LEVEL: number = 1;
  
  /** 最大炮台等级 */
  public static readonly MAX_CANNON_LEVEL: number = 7;
  
  /** 炮台升级金币消耗系数 */
  public static readonly CANNON_UPGRADE_COST_MULTIPLIER: number = 100;

  // ==================== 子弹配置 ====================
  /** 子弹最小倍率 */
  public static readonly BULLET_MIN_MULTIPLIER: number = 1;
  
  /** 子弹最大倍率 */
  public static readonly BULLET_MAX_MULTIPLIER: number = 100;
  
  /** 子弹飞行速度 */
  public static readonly BULLET_SPEED: number = 500;

  // ==================== 鱼类配置 ====================
  /** 鱼的最小游动速度 */
  public static readonly FISH_MIN_SPEED: number = 50;
  
  /** 鱼的最大游动速度 */
  public static readonly FISH_MAX_SPEED: number = 200;
  
  /** 鱼群生成间隔（秒） */
  public static readonly FISH_SPAWN_INTERVAL: number = 2;
  
  /** 单次生成鱼的数量范围 */
  public static readonly FISH_SPAWN_COUNT_RANGE: [number, number] = [1, 3];

  // ==================== 概率配置 ====================
  /** 基础捕获概率 */
  public static readonly BASE_CATCH_RATE: number = 0.3;
  
  /** 最小捕获概率 */
  public static readonly MIN_CATCH_RATE: number = 0.1;
  
  /** 最大捕获概率 */
  public static readonly MAX_CATCH_RATE: number = 0.9;

  // ==================== 金币配置 ====================
  /** 初始金币数量 */
  public static readonly INITIAL_GOLD: number = 10000;
  
  /** 每日签到奖励金币 */
  public static readonly DAILY_REWARD_GOLD: number = 1000;
  
  /** 破产补助金币 */
  public static readonly BANKRUPTCY_GOLD: number = 5000;
  
  /** 破产线（低于此值触发破产补助） */
  public static readonly BANKRUPTCY_THRESHOLD: number = 1000;

  // ==================== 广告配置 ====================
  /** 激励视频奖励倍数 */
  public static readonly REWARDED_AD_BONUS_MULTIPLIER: number = 2;
  
  /** 两次激励视频广告的最小间隔（秒） */
  public static readonly REWARDED_AD_INTERVAL: number = 30;
  
  /** 插屏广告出现的最小局数间隔 */
  public static readonly INTERSTITIAL_AD_GAME_INTERVAL: number = 3;

  // ==================== 音效配置 ====================
  /** 背景音乐音量 */
  public static readonly BGM_VOLUME: number = 0.5;
  
  /** 音效音量 */
  public static readonly SFX_VOLUME: number = 0.8;

  // ==================== 存储键名 ====================
  /** 玩家数据存储键 */
  public static readonly STORAGE_PLAYER_DATA: string = 'player_data';
  
  /** 游戏设置存储键 */
  public static readonly STORAGE_GAME_SETTINGS: string = 'game_settings';
  
  /** 成就数据存储键 */
  public static readonly STORAGE_ACHIEVEMENTS: string = 'achievements';

  // ==================== 平台特定配置 ====================
  /** 微信小程序分享标题 */
  public static readonly WECHAT_SHARE_TITLE: string = '欢乐捕鱼，一起来玩吧！';
  
  /** 微信小程序分享描述 */
  public static readonly WECHAT_SHARE_DESC: string = '超好玩的单机捕鱼游戏，海量金币等你来拿！';
}
