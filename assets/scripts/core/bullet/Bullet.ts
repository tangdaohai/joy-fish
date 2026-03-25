import { _decorator, Component, Node, Vec3 } from 'cc';
import { GameConfig } from '../../constants/GameConfig';

const { ccclass, property, requireComponent } = _decorator;

/**
 * 子弹组件
 * 管理子弹的飞行和碰撞
 */
@ccclass('Bullet')
export class Bullet extends Component {
  @property
  public speed: number = GameConfig.BULLET_SPEED;

  @property
  public damage: number = 1;

  @property
  public multiplier: number = 1;

  private moveDirection: Vec3 = new Vec3(0, 1, 0);
  private isAlive: boolean = true;

  onLoad() {
    this.isAlive = true;
    this.enabled = true; // 确保组件启用
  }

  /**
   * 初始化子弹
   */
  public init(direction: Vec3, damage: number, multiplier: number): void {
    this.moveDirection.set(direction);
    this.moveDirection.normalize();
    this.damage = damage;
    this.multiplier = multiplier;
    
    // 根据方向旋转子弹
    const angle = Math.atan2(this.moveDirection.y, this.moveDirection.x) * 180 / Math.PI - 90;
    this.node.setRotationFromEuler(0, 0, angle);
  }

  /**
   * 获取移动方向
   */
  public getMoveDirection(): Vec3 {
    return this.moveDirection;
  }

  update(deltaTime: number) {
    if (!this.isAlive) return;

    // 移动子弹
    const moveDistance = this.speed * deltaTime;
    const newPos = this.node.position.clone();
    newPos.add3f(
      this.moveDirection.x * moveDistance,
      this.moveDirection.y * moveDistance,
      0
    );
    this.node.setPosition(newPos);
  }

  /**
   * X 轴反射（反弹）
   */
  public reflectX(): void {
    this.moveDirection.x *= -1;
    // 更新子弹的旋转角度以匹配新的方向
    const angle = Math.atan2(this.moveDirection.y, this.moveDirection.x) * 180 / Math.PI - 90;
    this.node.setRotationFromEuler(0, 0, angle);
  }

  /**
   * Y 轴反射（反弹）
   */
  public reflectY(): void {
    this.moveDirection.y *= -1;
    // 更新子弹的旋转角度以匹配新的方向
    const angle = Math.atan2(this.moveDirection.y, this.moveDirection.x) * 180 / Math.PI - 90;
    this.node.setRotationFromEuler(0, 0, angle);
  }

  /**
   * 停用子弹（回收到对象池）
   */
  public deactivate(): void {
    this.isAlive = false;
    this.enabled = false; // 禁用组件以立即停止 update 调用
    this.node.active = false;
  }

  /**
   * 获取是否存活
   */
  public getIsAlive(): boolean {
    return this.isAlive;
  }

  /**
   * 获取伤害
   */
  public getDamage(): number {
    return this.damage * this.multiplier;
  }

  /**
   * 重置子弹
   */
  public reset(): void {
    this.isAlive = true;
  }
}
