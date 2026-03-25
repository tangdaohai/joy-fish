import { _decorator, Component, Node, Label, UITransform, Color, Vec3 } from 'cc';
import { GameManager } from './GameManager';
import { PlayerData } from '../player/PlayerData';
import { FishManager } from '../fish/FishManager';
import { BulletManager } from '../bullet/BulletManager';
import { Cannon } from '../cannon/Cannon';
import { t } from '../../i18n/LanguageManager';

const { ccclass, property } = _decorator;

/**
 * 主游戏场景控制器
 * 管理游戏主界面的所有逻辑
 */
@ccclass('MainGame')
export class MainGame extends Component {
  @property(Label)
  public goldLabel: Label | null = null;

  @property(Label)
  public levelLabel: Label | null = null;

  @property(Label)
  public scoreLabel: Label | null = null;

  @property(Node)
  public cannonNode: Node | null = null;

  @property(Node)
  public fishManagerNode: Node | null = null;

  @property(Node)
  public bulletManagerNode: Node | null = null;

  private playerData: PlayerData | null = null;
  private fishManager: FishManager | null = null;
  private bulletManager: BulletManager | null = null;
  private cannon: Cannon | null = null;
  private currentScore: number = 0;
  private lastGoldAmount: number = 0; // 用于检测金币变化

  start() {
    this.initialize();
    // 输出 GameRoot 的宽度和高度
    const uiTransform = this.node.getComponent(UITransform);
    if (uiTransform) {
      console.log(`[MainGame] GameRoot 尺寸: 宽=${uiTransform.width}, 高=${uiTransform.height}`);
    }
  }

  update(deltaTime: number) {
    // 检测金币变化并更新 UI
    if (this.playerData && this.playerData.gold !== this.lastGoldAmount) {
      this.updateGoldUI();
      this.lastGoldAmount = this.playerData.gold;
    }
  }

  /**
   * 初始化游戏
   */
  private initialize(): void {
    // 1. 获取玩家数据
    this.playerData = GameManager.instance.getPlayerData();
    
    // 2. 检查是否需要破产补助
    if (this.playerData && this.playerData.checkBankruptcy()) {
      this.showMessage(t('message.bankruptcy', { amount: '5000' }));
    }

    // 3. 获取组件
    if (this.fishManagerNode) {
      this.fishManager = this.fishManagerNode.getComponent(FishManager);
      // 暂时注释掉鱼的初始化，以便专注于子弹逻辑
      // if (this.fishManager && this.playerData) {
      //   this.fishManager.init(this.playerData);
      // }
    }
    
    if (this.bulletManagerNode) {
      this.bulletManager = this.bulletManagerNode.getComponent(BulletManager);
    }
    
    if (this.cannonNode) {
      this.cannon = this.cannonNode.getComponent(Cannon);
      if (this.playerData) {
        this.cannon.init(this.playerData);
      }
    }

    // 4. 更新 UI
    this.updateUI();
    
    // 5. 记录初始金币值用于后续检测变化
    if (this.playerData) {
      this.lastGoldAmount = this.playerData.gold;
      this.updateGoldUI();
    }

    // 6. 显示欢迎信息
    setTimeout(() => {
      this.showMessage(t('message.welcome'));
    }, 500);
  }

  /**
   * 更新金币显示
   */
  private updateGoldUI(): void {
    if (!this.playerData || !this.goldLabel) return;
    this.goldLabel.string = `${this.playerData.gold}`;
  }

  /**
   * 更新 UI 显示
   */
  private updateUI(): void {
    if (!this.playerData) return;

    // 更新金币显示
    if (this.goldLabel) {
      this.goldLabel.string = `${this.playerData.gold}`;
    }

    // 更新等级显示
    if (this.levelLabel) {
      this.levelLabel.string = `Lv.${this.playerData.level}`;
    }

    // 更新分数显示
    if (this.scoreLabel) {
      this.scoreLabel.string = `${this.currentScore}`;
    }
  }

  /**
   * 鱼被捕获时的处理
   */
  public onFishCaught(fishType: number, reward: number): void {
    if (!this.playerData) return;

    // 增加金币
    this.playerData.addGold(reward);
    
    // 增加分数
    this.currentScore += reward;
    
    // 增加经验值
    const expGain = Math.floor(reward / 10);
    const isLevelUp = this.playerData.addExp(expGain);
    
    // 记录捕获
    this.playerData.recordCatch(1, this.currentScore);

    // 更新 UI
    this.updateUI();

    // 显示奖励提示
    this.showReward(reward);

    // 升级提示
    if (isLevelUp) {
      this.showMessage(t('message.level_up'));
    }

    // 保存数据
    this.playerData.save();
  }

  /**
   * 显示奖励
   */
  private showReward(amount: number): void {
    // TODO: 创建漂浮文字效果
  }

  /**
   * 显示消息提示
   */
  private showMessage(message: string): void {
    // TODO: 实现消息提示功能
    console.log(message);
  }

  /**
   * 升级炮台
   */
  public upgradeCannon(): void {
    if (!this.cannon || !this.playerData) return;

    const cost = this.cannon.getUpgradeCost();
    if (cost <= 0) {
      this.showMessage('炮台已满级');
      return;
    }

    if (this.cannon.upgrade()) {
      this.showMessage(`炮台升级成功！当前等级：${this.cannon.getCurrentLevel()}`);
      this.updateUI();
    } else {
      this.showMessage('金币不足');
    }
  }

  /**
   * 切换子弹倍率
   */
  public changeBulletMultiplier(): void {
    // TODO: 实现倍率切换功能
  }

  /**
   * 暂停游戏
   */
  public pauseGame(): void {
    GameManager.instance.pauseGame();
  }

  /**
   * 恢复游戏
   */
  public resumeGame(): void {
    GameManager.instance.resumeGame();
  }

  /**
   * 返回主菜单
   */
  public backToMenu(): void {
    // 保存数据
    if (this.playerData) {
      this.playerData.save();
    }
    
    // TODO: 返回主菜单场景
  }

  onDestroy() {
    // 保存数据
    if (this.playerData) {
      this.playerData.save();
    }
  }
}
