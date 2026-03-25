import { _decorator, Component, Node, Vec3, EventTouch, input, Input, UITransform, Canvas, Button, Color, EventKeyboard, KeyCode, EventMouse, Touch, Event, Sprite, Vec2, Rect, sys } from 'cc';
import { BulletManager } from '../bullet/BulletManager';
import { PlayerData } from '../player/PlayerData';
import { GameConfig } from '../../constants/GameConfig';
import { FishManager } from '../fish/FishManager';

const { ccclass, property } = _decorator;

/**
 * 炮台组件
 * 管理炮台的旋转、射击和升级
 */
@ccclass('Cannon')
export class Cannon extends Component {
  @property(Node)
  public barrelNode: Node | null = null; // 炮管节点（用于旋转）

  @property(Node)
  public autoButton: Node | null = null; // 自动按钮节点

  @property
  public bulletCost: number = 1; // 每次射击消耗的金币

  @property
  public autoShootInterval: number = 0.5; // 自动发射间隔（秒）

  private currentLevel: number = 1;
  private currentRotation: number = 0;
  private playerData: PlayerData | null = null;
  private bulletManager: BulletManager | null = null;
  private uiTransform: UITransform | null = null;
  
  private autoShootEnabled: boolean = false; // 默认关闭自动发射
  private autoShootTimer: number = 0;
  private isAutoButtonHighlighted: boolean = true;

  start() {
    // 注册触摸事件
    this.registerInput();
    
    // 获取必要的组件
    this.bulletManager = this.node.getComponentInChildren(BulletManager);
    
    // 如果 BulletManager 存在，将其移到与 Cannon 同级（即 GameRoot 的子节点）
    if (this.bulletManager) {
      this.bulletManager.node.parent = this.node.parent; // 设置为与 Cannon 同级
    }
    
    // 获取 UITransform 组件
    this.uiTransform = this.findUITransform();
    
    // 检查 Barrel 节点配置（静默检查）
    if (this.barrelNode) {
      this.barrelNode.getComponent('cc.Sprite');
    }
    
    // 初始化自动按钮
    this.initAutoButton();
  }

  /**
   * 初始化自动按钮
   */
  private initAutoButton(): void {
    if (!this.autoButton) {
      return;
    }

    const button = this.autoButton.getComponent(Button);
    if (!button) {
      return;
    }

    // 注册按钮点击事件
    this.autoButton.on(Node.EventType.TOUCH_END, this.onAutoButtonClick, this);
    
    // 设置初始高亮状态
    this.isAutoButtonHighlighted = this.autoShootEnabled;
    this.updateAutoButtonVisual();
  }

  /**
   * 自动按钮点击事件
   */
  private onAutoButtonClick(event?: EventTouch): void {
    this.autoShootEnabled = !this.autoShootEnabled;
    this.updateAutoButtonVisual();
  }

  /**
   * 更新自动按钮视觉效果
   */
  private updateAutoButtonVisual(): void {
    if (!this.autoButton) return;

    const sprite = this.autoButton.getComponent(Sprite);
    if (!sprite) return;

    if (this.autoShootEnabled) {
      // 开启状态 - 高亮（金色）
      sprite.color = new Color(255, 215, 0, 255); // 金色
      this.isAutoButtonHighlighted = true;
    } else {
      // 关闭状态 - 灰色
      sprite.color = new Color(128, 128, 128, 255); // 灰色
      this.isAutoButtonHighlighted = false;
    }
  }

  update(deltaTime: number) {
    // 自动发射逻辑
    if (this.autoShootEnabled && this.bulletManager) {
      this.autoShootTimer += deltaTime;
      if (this.autoShootTimer >= this.autoShootInterval) {
        this.autoShootTimer = 0;
        this.shootBullet();
      }
    }
  }

  /**
   * 发射子弹
   */
  private shootBullet(): void {
    if (!this.playerData) {
      console.warn('[Cannon] 玩家数据未初始化');
      return;
    }

    if (this.playerData.gold < this.bulletCost) {
      console.log('[Cannon] 金币不足，无法发射子弹');
      return;
    }

    // 扣除金币
    if (!this.playerData.consumeGold(this.bulletCost)) {
      console.log('[Cannon] 金币不足，无法发射子弹');
      return;
    }

    // 获取炮管或炮台位置作为子弹起始位置
    const cannonPos = this.node.position;
    const barrelPos = this.barrelNode ? this.barrelNode.getPosition() : cannonPos;
    
    // 计算炮管世界坐标（如果炮管存在）
    let worldBarrelPos: Vec3;
    if (this.barrelNode) {
      worldBarrelPos = this.barrelNode.getWorldPosition();
    } else {
      worldBarrelPos = this.node.getWorldPosition();
    }
    
    // 计算相对于 BulletManager 的本地坐标
    const managerLocalPosition = this.bulletManager.node.worldPosition ?
      worldBarrelPos.clone().subtract(this.bulletManager.node.worldPosition) :
      worldBarrelPos;

    // 计算发射方向（基于当前炮台旋转角度）
    // 将角度从度转换为弧度
    // 注意：由于炮台角度已经经过了-90度的偏移，所以直接使用currentRotation即可
    const radians = (this.currentRotation + 90) * Math.PI / 180;
    // 使用正确的三角函数计算方向向量，确保与炮台旋转方向一致
    const shootDirection = new Vec3(
      Math.cos(radians),
      Math.sin(radians),
      0
    ).normalize();

    // 计算稍微向前偏移的发射位置，避免在初始位置就与鱼碰撞
    const offsetDistance = 30; // 偏移30个单位
    const offsetPosition = new Vec3(
      shootDirection.x * offsetDistance,
      shootDirection.y * offsetDistance,
      0
    );
    const adjustedStartPosition = managerLocalPosition.clone().add(offsetPosition);

    // 发射子弹
    const damage = this.currentLevel;
    const multiplier = 1 + this.currentLevel * 0.1;
    this.bulletManager.shoot(
      adjustedStartPosition,
      shootDirection,
      damage,
      multiplier
    );
  }

  /**
   * 手动发射子弹（触摸结束）
   * 仅在未开启自动发射时触发
   */
  private onTouchEnd(event: EventTouch): void {
    // 如果开启了自动发射，则不响应手动发射
    if (this.autoShootEnabled) {
      return;
    }
    
    this.shootBullet();
  }

  /**
   * 触摸移动 - 旋转炮台
   */
  private onTouchMove(event: EventTouch): void {
    if (!this.barrelNode) {
      return;
    }
    
    // 检查 UITransform 组件是否存在
    if (!this.uiTransform) {
      this.uiTransform = this.findUITransform();
      
      if (!this.uiTransform) {
        console.warn('[Cannon] UITransform 组件不存在，无法旋转炮台');
        return;
      }
    }

    const touchPos = event.getUILocation();
    
    const worldPos = this.uiTransform.convertToNodeSpaceAR(
      new Vec3(touchPos.x, touchPos.y, 0)
    );

    const cannonPos = this.node.position;
    const dx = worldPos.x - cannonPos.x;
    const dy = worldPos.y - cannonPos.y;
    
    // 计算旋转角度
    // atan2 返回从 X 轴正方向到点 (dx,dy) 的角度
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    // 转换为炮台的旋转角度（朝上为 0°）
    angle = angle - 90;
    
    // 限制角度范围（炮台只能在上半圆旋转：-90° 到 90°）
    if (angle > 90) {
      angle = 90;
    } else if (angle < -90) {
      angle = -90;
    }
    
    this.currentRotation = angle;
    this.barrelNode.setRotationFromEuler(0, 0, angle);
  }

  /**
   * 点击屏幕任意位置 - 炮台对准点击位置（仅用于 PC 鼠标事件）
   */
  private onScreenClick(event: EventMouse): void {
    if (!this.barrelNode) {
      return;
    }
    
    // 只处理鼠标事件，避免与触摸事件冲突
    if (!(event instanceof EventMouse)) {
      return;
    }
    
    // 检查是否点击在自动按钮上，如果是则不处理
    if (this.autoButton) {
      const buttonUITransform = this.autoButton.getComponent(UITransform);
      
      if (buttonUITransform) {
        // 将点击位置转换为相对于按钮的本地坐标
        const clickPos = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
        
        // 检查点击是否在按钮范围内
        const buttonRect = buttonUITransform.getBoundingBoxToWorld();
        const clickPos2D = new Vec2(clickPos.x, clickPos.y);
        const isClickOnButton = buttonRect.contains(clickPos2D);
        if (isClickOnButton) {
          return; // 点击在按钮上，不旋转炮台
        }
      }
    }
    
    // 检查 UITransform 组件是否存在
    if (!this.uiTransform) {
      this.uiTransform = this.findUITransform();
      
      if (!this.uiTransform) {
        console.warn('[Cannon] UITransform 组件不存在，无法旋转炮台');
        return;
      }
    }

    // 获取点击位置
    const uiLocation = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
    
    // 转换为节点本地坐标
    const worldPos = this.uiTransform.convertToNodeSpaceAR(uiLocation);

    const cannonPos = this.node.position;
    const dx = worldPos.x - cannonPos.x;
    const dy = worldPos.y - cannonPos.y;
    
    // 计算旋转角度
    // atan2 返回从 X 轴正方向到点 (dx,dy) 的角度
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    // 转换为炮台的旋转角度（朝上为 0°）
    angle = angle - 90;
    
    // 限制角度范围（炮台只能在上半圆旋转：-90° 到 90°）
    if (angle > 90) {
      angle = 90;
    } else if (angle < -90) {
      angle = -90;
    }
    
    this.currentRotation = angle;
    this.barrelNode.setRotationFromEuler(0, 0, angle);
    
    // 如果未开启自动发射，点击时立即发射一颗子弹
    if (!this.autoShootEnabled) {
      this.shootBullet();
    }
  }

  /**
   * 注册输入事件
   * 根据平台类型注册不同的输入事件
   * 移动端：触摸移动旋转，触摸结束发射
   * PC 端：鼠标点击对准并发射
   */
  private registerInput(): void {
    // 触摸移动 - 旋转炮台（所有平台都注册）
    input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    
    // 根据平台判断使用适当的事件
    if (sys.isMobile) {
      // 移动端：使用触摸事件
      input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
      console.log('[Cannon] 已注册移动端触摸事件');
    } else {
      // Web/PC 端：使用鼠标事件
      input.on(Input.EventType.MOUSE_DOWN, this.onScreenClick, this);
      console.log('[Cannon] 已注册 PC 端鼠标事件');
    }
  }


  /**
   * 销毁时清理
   */
  onDestroy(): void {
    input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    
    // 根据平台清理相应的事件监听器
    if (sys.isMobile) {
      // 移动端：清理触摸事件
      input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    } else {
      // Web 端：清理鼠标事件
      input.off(Input.EventType.MOUSE_DOWN, this.onScreenClick, this);
    }
    
    if (this.autoButton) {
      this.autoButton.off(Node.EventType.TOUCH_END, this.onAutoButtonClick, this);
    }
  }

  /**
   * 初始化炮台
   */
  public init(playerData: PlayerData): void {
    this.playerData = playerData;
    this.currentLevel = playerData.cannonLevel;
    this.updateBulletCost();
    
    // 如果找到了 BulletManager，设置 FishManager 和 PlayerData
    if (this.bulletManager) {
      // 从父节点获取 FishManager
      const fishManager = this.node.parent?.getComponentInChildren(FishManager);
      if (fishManager) {
        this.bulletManager.setFishManager(fishManager);
      }
      
      // 设置 PlayerData
      this.bulletManager.setPlayerData(playerData);
    }
    
    console.log(`[Cannon] 炮台等级：${this.currentLevel}, 子弹消耗：${this.bulletCost}`);
  }

  /**
   * 查找 UITransform 组件
   */
  private findUITransform(): UITransform | null {
    // 优先使用当前节点的 UITransform
    const selfTransform = this.node.getComponent(UITransform);
    if (selfTransform) {
      return selfTransform;
    }
    
    // 向上查找父节点
    let parent = this.node.parent;
    while (parent) {
      const parentTransform = parent.getComponent(UITransform);
      if (parentTransform) {
        return parentTransform;
      }
      parent = parent.parent;
    }
    
    // 最后尝试获取 Canvas 的 UITransform
    const canvas = this.node.parent?.parent; // Canvas 通常是爷爷节点
    if (canvas) {
      return canvas.getComponent(UITransform);
    }
    
    return null;
  }

  /**
   * 升级炮台
   */
  public upgrade(): boolean {
    if (!this.playerData) {
      return false;
    }
    
    const success = this.playerData.upgradeCannon();
    
    if (success) {
      this.currentLevel = this.playerData.cannonLevel;
      this.updateBulletCost();
      return true;
    } else {
      return false;
    }
  }

  /**
   * 更新子弹消耗
   */
  private updateBulletCost(): void {
    this.bulletCost = this.currentLevel;
  }

  /**
   * 获取当前等级
   */
  public getCurrentLevel(): number {
    return this.currentLevel;
  }

  /**
   * 获取当前旋转角度
   */
  public getCurrentRotation(): number {
    return this.currentRotation;
  }

  /**
   * 获取升级所需金币
   */
  public getUpgradeCost(): number {
    if (!this.playerData) {
      return -1; // 表示无法升级或未初始化
    }
    
    // 如果当前等级已经是最大等级，返回-1
    if (this.currentLevel >= GameConfig.MAX_CANNON_LEVEL) {
      return -1;
    }
    
    // 返回升级所需的金币
    return this.playerData.getCannonUpgradeCost();
  }

  /**
   * 是否开启自动发射
   */
  public isAutoShootEnabled(): boolean {
    return this.autoShootEnabled;
  }
}
