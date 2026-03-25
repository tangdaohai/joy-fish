import { _decorator, Component, Node, Sprite, Vec3, math, Color, Enum } from 'cc';
import { FishConfigData, FishType, SwimPattern } from './FishConfig';

const { ccclass, property, requireComponent } = _decorator;

// 在类外部定义枚举的导出，让 Cocos Inspector 能识别
const FishTypeValues = Enum({ ...FishType });
const SwimPatternValues = Enum({ ...SwimPattern });

/**
 * 鱼类组件
 * 管理单条鱼的行为和状态
 */
@ccclass('Fish')
@requireComponent(Sprite)
export class Fish extends Component {
  @property({
    type: FishTypeValues,
    visible: true,
    displayName: '鱼的类型',
    tooltip: '选择鱼的种类：小丑鱼、热带鱼、鲨鱼、鲸鱼'
  })
  public fishType: FishType = FishType.SMALL_FISH;

  @property({
    visible: true,
    displayName: '游动速度',
    tooltip: '每秒移动的像素距离，值越大游得越快'
  })
  public speed: number = 100;

  @property({
    visible: true,
    displayName: '金币奖励',
    tooltip: '捕获这条鱼后获得的金币数量'
  })
  public reward: number = 10;

  @property({
    min: 0,
    max: 1,
    step: 0.05,
    visible: true,
    displayName: '捕获概率',
    tooltip: '基础捕获成功率，范围 0-1，值越大越容易捕获'
  })
  public catchRate: number = 0.5;

  @property({
    min: 1,
    visible: true,
    displayName: '捕获概率分母',
    tooltip: '捕获概率的分母，如设为10，则概率为1/10'
  })
  public catchRateDenominator: number = 5;

  @property({
    min: 1,
    visible: true,
    displayName: '最大血量',
    tooltip: '鱼的生命值，需要攻击这么多次才能捕获'
  })
  public maxHealth: number = 1;

  @property({
    type: SwimPatternValues,
    visible: true,
    displayName: '游动模式',
    tooltip: '选择鱼的游动方式：直线、曲线（正弦波）、Z 字形、圆形'
  })
  public swimPattern: SwimPattern = SwimPattern.STRAIGHT;

  // 当前状态
  private currentHealth: number = 1;
  private isAlive: boolean = true;
  private moveDirection: Vec3 = new Vec3(1, 0, 0);
  private moveTimer: number = 0;
  private startPos: Vec3 = new Vec3();
  private config: FishConfigData | null = null; // 保存配置信息

  onLoad() {
    this.currentHealth = this.maxHealth;
    this.isAlive = true;
    this.startPos.set(this.node.position);
  }

  /**
   * 初始化鱼
   */
  public init(config: FishConfigData): void {
    this.fishType = config.type;
    this.speed = config.speed;
    this.reward = config.reward;
    this.catchRateDenominator = config.catchRateDenominator;
    this.maxHealth = config.maxHealth;
    this.swimPattern = config.swimPattern;
    this.currentHealth = config.maxHealth;
    
    // 保存配置信息
    this.config = config;
    
    // 设置缩放
    this.node.setScale(config.scale, config.scale, 1);
    
    console.log(`[Fish] 初始化 ${config.name}, 类型：${FishType[this.fishType]}`);
  }

  update(deltaTime: number) {
    if (!this.isAlive) return;

    this.moveTimer += deltaTime;
    this.updateMovement(deltaTime);
  }

  /**
   * 更新移动逻辑
   */
  private updateMovement(deltaTime: number): void {
    const moveDistance = this.speed * deltaTime;
    
    switch (this.swimPattern) {
      case SwimPattern.STRAIGHT:
        this.moveStraight(moveDistance);
        break;
      
      case SwimPattern.CURVE:
        this.moveCurve(moveDistance);
        break;
      
      case SwimPattern.ZIGZAG:
        this.moveZigZag(moveDistance);
        break;
      
      case SwimPattern.CIRCLE:
        this.moveCircle(moveDistance);
        break;
    }
  }

  /**
   * 直线移动
   */
  private moveStraight(distance: number): void {
    const newPos = this.node.position.clone();
    newPos.add3f(this.moveDirection.x * distance, 0, 0);
    this.node.setPosition(newPos);
  }

  /**
   * 曲线移动（正弦波）
   */
  private moveCurve(distance: number): void {
    const newPos = this.node.position.clone();
    newPos.add3f(this.moveDirection.x * distance, 0, 0);
    
    // 添加正弦波上下浮动
    const offsetY = Math.sin(this.moveTimer * 2) * 30;
    newPos.y = this.startPos.y + offsetY;
    
    this.node.setPosition(newPos);
  }

  /**
   * Z 字形移动
   */
  private moveZigZag(distance: number): void {
    const newPos = this.node.position.clone();
    newPos.add3f(this.moveDirection.x * distance, 0, 0);
    
    // Z 字形偏移
    const period = 3; // 周期
    const amplitude = 50; // 振幅
    const offsetY = Math.sin(this.moveTimer * period) * amplitude;
    newPos.y = this.startPos.y + offsetY;
    
    this.node.setPosition(newPos);
  }

  /**
   * 圆形移动
   */
  private moveCircle(distance: number): void {
    const angle = this.moveTimer * 0.5;
    const radius = 100;
    
    const newPos = this.node.position.clone();
    newPos.x += distance;
    newPos.y = this.startPos.y + Math.sin(angle) * radius;
    
    this.node.setPosition(newPos);
  }

  /**
   * 设置移动方向
   */
  public setDirection(leftToRight: boolean): void {
    this.moveDirection.set(leftToRight ? 1 : -1, 0, 0);
    
    // 根据方向翻转精灵
    const sprite = this.node.getComponent(Sprite);
    if (sprite) {
      this.node.setScale(
        leftToRight ? Math.abs(this.node.scale.x) : -Math.abs(this.node.scale.x),
        this.node.scale.y,
        1
      );
    }
  }

  /**
   * 被击中
   */
  public hit(damage: number): boolean {
    if (!this.isAlive) return false;

    // 直接死亡，无需考虑伤害值
    this.die();
    return true;
  }

  /**
   * 死亡
   */
  public die(): void {
    this.isAlive = false;
    this.node.active = false;
    console.log(`[Fish] 鱼死亡，类型：${FishType[this.fishType]}, 奖励：${this.reward}`);
  }

  /**
   * 受伤闪烁效果
   */
  private flashEffect(): void {
    // 移除受伤闪烁效果，因为我们现在直接死亡
  }

  /**
   * 检查是否超出屏幕边界
   */
  public checkBoundary(screenWidth: number, screenHeight: number): boolean {
    const pos = this.node.position;
    const halfWidth = screenWidth / 2 + 100; // 留一些缓冲
    const halfHeight = screenHeight / 2 + 100; // 留一些缓冲
    
    // 检查水平边界
    if (this.moveDirection.x > 0 && pos.x > halfWidth) {
      return true;
    }
    if (this.moveDirection.x < 0 && pos.x < -halfWidth) {
      return true;
    }
    
    // 检查垂直边界
    if (pos.y > halfHeight || pos.y < -halfHeight) {
      return true;
    }
    
    return false;
  }

  /**
   * 重置鱼的状态
   */
  public reset(): void {
    this.currentHealth = this.maxHealth;
    this.isAlive = true;
    this.moveTimer = 0;
    this.node.active = true;
  }

  /**
   * 获取是否存活
   */
  public getIsAlive(): boolean {
    return this.isAlive;
  }

  /**
   * 获取剩余血量
   */
  public getCurrentHealth(): number {
    return this.currentHealth;
  }

  /**
   * 获取捕获概率
   */
  public getCatchProbability(): number {
    // 从配置中获取分母，计算实际概率
    // 如果没有配置则返回默认值 0.5 (1/2)
    return 1 / (this.catchRateDenominator || 2);
  }

  /**
   * 鱼被捕获 - 根据捕鱼类游戏捕获判定与概率配置规范
   * 捕获成功时立即移除鱼节点（无受击动画/无红闪）
   */
  public onCaptured(): void {
    this.currentHealth = 0; // 设置生命值为0
    this.isAlive = false;   // 标记为死亡状态
    
    // 注意：根据规范，此处不显示血条，不播放受击反馈
    // 鱼会由 FishManager 负责回收
  }

  /**
   * 获取鱼的配置信息
   * 用于外部获取鱼的属性（如奖励、捕获概率等）
   */
  public getConfig(): FishConfigData | null {
    return this.config;
  }
}
