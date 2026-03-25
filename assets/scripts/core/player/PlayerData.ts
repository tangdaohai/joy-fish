import { StorageUtil } from '../../utils/StorageUtil';
import { GameConfig } from '../../constants/GameConfig';

/**
 * 玩家数据类
 * 管理玩家的金币、等级、经验等信息
 */
export class PlayerData {
  /** 玩家 ID */
  public playerId: string;
  
  /** 当前金币数量 */
  public gold: number;
  
  /** 玩家等级 */
  public level: number;
  
  /** 当前经验值 */
  public exp: number;
  
  /** 下一级所需经验值 */
  public maxExp: number;
  
  /** 累计捕获鱼类数量 */
  public totalCatch: number;
  
  /** 最高得分记录 */
  public bestScore: number;
  
  /** 当前炮台等级 */
  public cannonLevel: number;

  constructor() {
    this.playerId = this.generatePlayerId();
    this.gold = GameConfig.INITIAL_GOLD;
    this.level = 1;
    this.exp = 0;
    this.maxExp = 100;
    this.totalCatch = 0;
    this.bestScore = 0;
    this.cannonLevel = GameConfig.MIN_CANNON_LEVEL;
  }

  /**
   * 生成玩家 ID
   */
  private generatePlayerId(): string {
    return 'player_' + Date.now().toString(36);
  }

  /**
   * 增加金币
   */
  public addGold(amount: number): void {
    this.gold += amount;
    if (this.gold < 0) {
      this.gold = 0;
    }
  }

  /**
   * 消耗金币
   */
  public consumeGold(amount: number): boolean {
    if (this.gold >= amount) {
      this.gold -= amount;
      return true;
    }
    return false;
  }

  /**
   * 检查是否有足够的金币
   */
  public hasEnoughGold(amount: number): boolean {
    return this.gold >= amount;
  }

  /**
   * 增加经验值
   */
  public addExp(amount: number): boolean {
    this.exp += amount;
    
    // 检查是否升级
    if (this.exp >= this.maxExp) {
      this.levelUp();
      return true;
    }
    return false;
  }

  /**
   * 升级
   */
  private levelUp(): void {
    this.level++;
    this.exp -= this.maxExp;
    this.maxExp = Math.floor(this.maxExp * 1.2);
    console.log(`[PlayerData] 升级到 ${this.level} 级`);
  }

  /**
   * 升级炮台
   */
  public upgradeCannon(): boolean {
    if (this.cannonLevel >= GameConfig.MAX_CANNON_LEVEL) {
      return false;
    }

    const cost = this.cannonLevel * GameConfig.CANNON_UPGRADE_COST_MULTIPLIER;
    if (this.consumeGold(cost)) {
      this.cannonLevel++;
      console.log(`[PlayerData] 炮台升级到 ${this.cannonLevel} 级`);
      return true;
    }
    return false;
  }

  /**
   * 获取炮台升级费用
   */
  public getCannonUpgradeCost(): number {
    if (this.cannonLevel >= GameConfig.MAX_CANNON_LEVEL) {
      return -1;
    }
    return this.cannonLevel * GameConfig.CANNON_UPGRADE_COST_MULTIPLIER;
  }

  /**
   * 记录捕获
   */
  public recordCatch(catchCount: number, score: number): void {
    this.totalCatch += catchCount;
    if (score > this.bestScore) {
      this.bestScore = score;
    }
  }

  /**
   * 保存数据
   */
  public save(): void {
    StorageUtil.save(GameConfig.STORAGE_PLAYER_DATA, {
      playerId: this.playerId,
      gold: this.gold,
      level: this.level,
      exp: this.exp,
      maxExp: this.maxExp,
      totalCatch: this.totalCatch,
      bestScore: this.bestScore,
      cannonLevel: this.cannonLevel,
    });
  }

  /**
   * 加载数据
   */
  public static load(): PlayerData {
    const data = StorageUtil.load<any>(GameConfig.STORAGE_PLAYER_DATA);
    const playerData = new PlayerData();

    if (data) {
      playerData.playerId = data.playerId || playerData.playerId;
      playerData.gold = data.gold || GameConfig.INITIAL_GOLD;
      playerData.level = data.level || 1;
      playerData.exp = data.exp || 0;
      playerData.maxExp = data.maxExp || 100;
      playerData.totalCatch = data.totalCatch || 0;
      playerData.bestScore = data.bestScore || 0;
      playerData.cannonLevel = data.cannonLevel || GameConfig.MIN_CANNON_LEVEL;
    }

    return playerData;
  }

  /**
   * 检查是否需要破产补助
   */
  public checkBankruptcy(): boolean {
    if (this.gold < GameConfig.BANKRUPTCY_THRESHOLD) {
      this.addGold(GameConfig.BANKRUPTCY_GOLD);
      console.log(`[PlayerData] 获得破产补助：${GameConfig.BANKRUPTCY_GOLD} 金币`);
      return true;
    }
    return false;
  }
}
