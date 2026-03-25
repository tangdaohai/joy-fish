import { Enum } from 'cc';
import { GameConfig } from '../../constants/GameConfig';

/**
 * 鱼的类型枚举
 */
export enum FishType {
  SMALL_FISH = 1,      // 小鱼（常见，低价值）
  MEDIUM_FISH = 2,     // 中型鱼（普通，中等价值）
  LARGE_FISH = 3,      // 大型鱼（稀有，高价值）
  BOSS_FISH = 4,       // BOSS 鱼（非常稀有，超高价值）
}

/**
 * 鱼的游动模式枚举
 */
export enum SwimPattern {
  STRAIGHT = 1,        // 直线游动
  CURVE = 2,           // 曲线游动
  ZIGZAG = 3,          // Z 字形游动
  CIRCLE = 4,          // 圆形游动
}

// 导出为 Cocos Inspector 可识别的格式
export const FishTypeValues = Enum({ ...FishType });
export const SwimPatternValues = Enum({ ...SwimPattern });

/**
 * 鱼类配置接口
 */
export interface FishConfigData {
  type: FishType;
  name: string;
  speed: number;              // 游动速度
  reward: number;             // 基础奖励金币
  catchRateDenominator: number; // 捕获概率分母（如设为10，则概率为1/10）
  maxHealth: number;          // 最大血量
  swimPattern: SwimPattern;   // 游动模式
  scale: number;              // 缩放比例
  spawnWeight: number;        // 生成权重（越高越容易出现）
}

/**
 * 鱼类配置管理器
 * 管理所有鱼类的配置数据
 */
export class FishConfig {
  private static instance: FishConfig | null = null;
  private configs: Map<number, FishConfigData> = new Map();

  private constructor() {
    this.initializeConfigs();
  }

  public static getInstance(): FishConfig {
    if (!this.instance) {
      this.instance = new FishConfig();
    }
    return this.instance;
  }

  /**
   * 初始化鱼类配置
   */
  private initializeConfigs(): void {
    // 小鱼配置 - 小丑鱼
    this.configs.set(FishType.SMALL_FISH, {
      type: FishType.SMALL_FISH,
      name: 'Clownfish',
      speed: 150,
      reward: 10,
      catchRateDenominator: 3,    // 捕获概率为 1/3
      maxHealth: 1,
      swimPattern: SwimPattern.STRAIGHT,
      scale: 0.8,
      spawnWeight: 50,
    });

    // 中型鱼配置 - 热带鱼
    this.configs.set(FishType.MEDIUM_FISH, {
      type: FishType.MEDIUM_FISH,
      name: 'TropicalFish',
      speed: 100,
      reward: 25,
      catchRateDenominator: 5,    // 捕获概率为 1/5
      maxHealth: 3,
      swimPattern: SwimPattern.CURVE,
      scale: 1.0,
      spawnWeight: 30,
    });

    // 大型鱼配置 - 鲨鱼
    this.configs.set(FishType.LARGE_FISH, {
      type: FishType.LARGE_FISH,
      name: 'Shark',
      speed: 60,
      reward: 100,
      catchRateDenominator: 10,   // 捕获概率为 1/10
      maxHealth: 10,
      swimPattern: SwimPattern.ZIGZAG,
      scale: 1.5,
      spawnWeight: 15,
    });

    // BOSS 鱼配置 - 鲸鱼
    this.configs.set(FishType.BOSS_FISH, {
      type: FishType.BOSS_FISH,
      name: 'Whale',
      speed: 40,
      reward: 500,
      catchRateDenominator: 20,   // 捕获概率为 1/20
      maxHealth: 30,
      swimPattern: SwimPattern.STRAIGHT,
      scale: 2.5,
      spawnWeight: 5,
    });
  }

  /**
   * 获取鱼类配置
   */
  public getFishConfig(type: FishType): FishConfigData {
    const config = this.configs.get(type);
    if (!config) {
      throw new Error(`未知的鱼类类型：${type}`);
    }
    return config;
  }

  /**
   * 根据权重随机选择鱼类类型
   */
  public getRandomFishType(): FishType {
    const totalWeight = 0;
    const weights: number[] = [];
    const types: FishType[] = [];

    // 收集所有鱼类类型和权重
    for (const [type, config] of this.configs.entries()) {
      types.push(type);
      weights.push(config.spawnWeight);
    }

    // 计算总权重
    const sum = weights.reduce((a, b) => a + b, 0);
    
    // 随机选择一个值
    let random = Math.random() * sum;
    
    // 根据权重选择鱼类
    for (let i = 0; i < weights.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return types[i];
      }
    }

    return types[types.length - 1];
  }

  /**
   * 获取所有鱼类配置
   */
  public getAllConfigs(): Map<number, FishConfigData> {
    return new Map(this.configs);
  }
}
