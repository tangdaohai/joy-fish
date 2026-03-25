import { _decorator, Component, Node, Prefab, instantiate, Vec3, Sprite, Color, UITransform } from 'cc';
import { Bullet } from './Bullet';
import { FishManager } from '../fish/FishManager';
import { PlayerData } from '../player/PlayerData';
import { Fish } from '../fish/Fish';

const { ccclass, property } = _decorator;

/**
 * 子弹管理器
 * 管理子弹的生成、回收和状态更新
 */
@ccclass('BulletManager')
export class BulletManager extends Component {
  @property(Prefab)
  public bulletPrefab: Prefab | null = null;
  
  @property
  public poolSize: number = 10; // 对象池大小
  
  @property
  public bulletSpeed: number = 200; // 子弹速度

  private bulletPool: Bullet[] = [];
  private activeBullets: Bullet[] = [];
  private fishManager: FishManager | null = null;
  private playerData: PlayerData | null = null;

  start() {
    // 初始化子弹对象池
    for (let i = 0; i < this.poolSize; i++) {
      const bulletNode = new Node('Bullet_' + i);
      
      // 添加 UITransform
      const uiTransform = bulletNode.addComponent(UITransform);
      uiTransform.setContentSize(25, 25);
      
      // 添加 Sprite
      const sprite = bulletNode.addComponent(Sprite);
      sprite.color = new Color(255, 230, 109, 255);
      
      // 添加 Bullet 组件
      const bulletComp = bulletNode.addComponent(Bullet);
      bulletComp.speed = this.bulletSpeed;
      
      bulletNode.active = false;
      this.node.addChild(bulletNode);
    }
  }

  update(deltaTime: number) {
    // 更新所有活跃的子弹
    for (let i = this.activeBullets.length - 1; i >= 0; i--) {
      const bullet = this.activeBullets[i];

      if (bullet && bullet.node.active) {
        // 更新子弹位置
        const moveDistance = bullet.speed * deltaTime;
        const newPosition = bullet.node.position.clone();
        const moveDirection = bullet.getMoveDirection();
        newPosition.add3f(
          moveDirection.x * moveDistance,
          moveDirection.y * moveDistance,
          0
        );
        bullet.node.setPosition(newPosition);

        // 检查边界碰撞
        let halfScreenWidth = 400;  // 默认宽度
        let halfScreenHeight = 300; // 默认高度
        
        // 使用 BulletManager 节点的父节点作为边界参考（通常是 GameRoot）
        const parent = this.node.parent;
        if (parent) {
          const parentUITransform = parent.getComponent(UITransform);
          if (parentUITransform) {
            halfScreenWidth = parentUITransform.width / 2;
            halfScreenHeight = parentUITransform.height / 2;
          }
        }

        const bulletPosition = bullet.node.position;
        
        if (
          bulletPosition.x < -halfScreenWidth ||
          bulletPosition.x > halfScreenWidth ||
          bulletPosition.y < -halfScreenHeight ||
          bulletPosition.y > halfScreenHeight
        ) {
          // 计算反弹方向
          const currentDirection = bullet.getMoveDirection();
          let newDirection = currentDirection.clone();
          
          // 检查是哪个边界被触碰，并相应地反转方向向量的分量
          if (bulletPosition.x <= -halfScreenWidth || bulletPosition.x >= halfScreenWidth) {
            // 左右边界碰撞，反转 x 分量
            newDirection.x *= -1;
          }
          if (bulletPosition.y <= -halfScreenHeight || bulletPosition.y >= halfScreenHeight) {
            // 上下边界碰撞，反转 y 分量
            newDirection.y *= -1;
          }
          
          // 归一化新方向向量
          newDirection.normalize();
          
          // 更新子弹方向
          bullet.init(newDirection, bullet.damage, bullet.multiplier);
          
          // 计算反弹后的新位置，确保不会卡在边界外
          let newPosition = bullet.node.position.clone();
          if (bulletPosition.x <= -halfScreenWidth) {
            newPosition.x = -halfScreenWidth + 1; // 微调位置防止持续触发碰撞
          } else if (bulletPosition.x >= halfScreenWidth) {
            newPosition.x = halfScreenWidth - 1;
          }
          if (bulletPosition.y <= -halfScreenHeight) {
            newPosition.y = -halfScreenHeight + 1;
          } else if (bulletPosition.y >= halfScreenHeight) {
            newPosition.y = halfScreenHeight - 1;
          }
          
          bullet.node.setPosition(newPosition);
        
          continue; // 继续处理，而不是销毁子弹
        }

        // 检查与鱼的碰撞
        this.checkFishCollision(bullet);
      } else {
        // 如果子弹不活跃，从活跃列表中移除
        this.activeBullets.splice(i, 1);
      }
    }
  }

  /**
   * 设置 FishManager
   */
  public setFishManager(fishManager: FishManager): void {
    this.fishManager = fishManager;
  }

  /**
   * 设置 PlayerData
   */
  public setPlayerData(playerData: PlayerData): void {
    this.playerData = playerData;
  }

  /**
   * 发射子弹
   */
  public shoot(startPosition: Vec3, direction: Vec3, damage: number, multiplier: number): void {
    // 从对象池获取或创建新子弹
    let bullet = this.getBulletFromPool();
    if (!bullet) {
      bullet = this.createBullet();
    } else {
      bullet.reset();
    }

    if (!bullet) return;

    // 设置位置和初始化
    bullet.node.setPosition(startPosition);
    bullet.init(direction, damage, multiplier);
    bullet.node.active = true;

    this.activeBullets.push(bullet);
  }

  /**
   * 从池中获取子弹
   */
  private getBulletFromPool(): Bullet | null {
    if (this.bulletPool.length > 0) {
      return this.bulletPool.pop()!;
    }
    return null;
  }

  /**
   * 创建新子弹
   */
  private createBullet(): Bullet {
    if (!this.bulletPrefab) {
      console.error('[BulletManager] 子弹预制体未设置');
      return null!;
    }

    const node = instantiate(this.bulletPrefab);
    node.parent = this.node;

    const bullet = node.getComponent(Bullet);
    if (!bullet) {
      console.error('[BulletManager] 预制体上没有 Bullet 组件');
      return null!;
    }

    return bullet;
  }

  /**
   * 更新所有子弹
   */
  private updateBullets(deltaTime: number): void {
    for (let i = this.activeBullets.length - 1; i >= 0; i--) {
      const bullet = this.activeBullets[i];
      
      if (!bullet || !bullet.node.active) {
        this.activeBullets.splice(i, 1);
        continue;
      }

      // 检查是否超出边界并处理反弹
      const pos = bullet.node.position;
      const boundaryWidth = 400;
      const boundaryHeight = 600;
      
      // 检查边界并处理反弹
      let shouldCheckCollision = true;
      if (Math.abs(pos.x) >= boundaryWidth) {
        // X轴反弹
        bullet.reflectX();
        shouldCheckCollision = false; // 反弹时不检测碰撞
      } else if (Math.abs(pos.y) >= boundaryHeight) {
        // Y轴反弹
        bullet.reflectY();
        shouldCheckCollision = false; // 反弹时不检测碰撞
      }

      // 如果没有发生边界反弹，检查与鱼的碰撞
      if (shouldCheckCollision && this.fishManager) {
        const hitFish = this.fishManager.hitFishWithBullet(bullet.node.position, bullet.getDamage());
        if (hitFish) {
          // 根据捕获概率判断是否成功捕获
          const catchProbability = hitFish.getCatchProbability();
          const randomValue = Math.random(); // 生成 0-1 之间的随机数
          
          console.log(`[BulletManager] 子弹击中鱼！类型：${hitFish.fishType}, 伤害：${bullet.getDamage()}, 捕获概率：${catchProbability}, 随机值：${randomValue}`);
          
          if (randomValue <= catchProbability) {
            // 捕获成功
            console.log(`[BulletManager] 捕获成功！奖励：${hitFish.reward}`);
            
            // 增加金币
            if (this.playerData) {
              this.playerData.addGold(hitFish.reward);
            }
            
            // 移除鱼
            hitFish.die();
          } else {
            // 捕获失败
            console.log(`[BulletManager] 捕获失败！鱼逃脱了`);
          }
          
          // 无论是否捕获成功，子弹都应该消失
          bullet.deactivate();
          this.recycleBullet(bullet);
          this.activeBullets.splice(i, 1);
          continue; // 继续下一个子弹
        }
      }

      if (!bullet.getIsAlive()) {
        this.recycleBullet(bullet);
        this.activeBullets.splice(i, 1);
      }
    }
  }

  /**
   * 回收子弹到对象池
   */
  private recycleBullet(bullet: Bullet): void {
    bullet.node.active = false;
    this.bulletPool.push(bullet);
  }

  /**
   * 清除所有子弹
   */
  public clearAllBullets(): void {
    for (const bullet of this.activeBullets) {
      this.recycleBullet(bullet);
    }
    this.activeBullets = [];
  }

  /**
   * 获取活跃子弹数量
   */
  public getActiveBulletCount(): number {
    return this.activeBullets.length;
  }

  /**
   * 检查子弹与鱼的碰撞
   */
  private checkFishCollision(bullet: Bullet): void {
    if (!this.fishManager) {
      return;
    }

    const bulletPosition = bullet.node.worldPosition;
    const fishNodes = this.fishManager.getActiveFishNodes(); // 获取活跃的鱼节点

    for (let i = 0; i < fishNodes.length; i++) {
      const fishNode = fishNodes[i];
      if (!fishNode || !fishNode.active) {
        continue;
      }

      // 计算子弹和鱼之间的距离
      const fishPosition = fishNode.worldPosition;
      const distance = Vec3.distance(bulletPosition, fishPosition);
      
      // 设置碰撞阈值（可以根据鱼的大小进行调整）
      const collisionThreshold = 40; // 默认阈值
      
      if (distance < collisionThreshold) {
        // 发生碰撞
        console.log(`[BulletManager] 子弹与鱼碰撞，位置: (${bulletPosition.x.toFixed(2)}, ${bulletPosition.y.toFixed(2)})`);
        
        // 获取鱼的配置信息 - 用于概率判断和奖励计算
        const fishComp = fishNode.getComponent(Fish);
        if (!fishComp) {
          continue; // 如果获取不到鱼组件，跳过
        }
        
        // 从鱼的配置中获取捕获概率分母
        const fishConfig = fishComp.getConfig();
        if (!fishConfig) {
          continue; // 如果获取不到配置，跳过
        }
        
        // 实现击中概率判断 - 根据捕鱼类游戏捕获判定与概率配置规范
        // 使用配置的捕获概率分母，实际概率为 1/catchRateDenominator
        const captureProbabilityDenominator = fishConfig.catchRateDenominator;
        const randomValue = Math.floor(Math.random() * captureProbabilityDenominator) + 1;
        const isCaptured = randomValue === 1; // 只有当随机数等于1时才捕获成功
        
        if (isCaptured) {
          // 捕获成功 - 使用配置的奖励值，确保为整数
          if (this.playerData) {
            // 根据配置的奖励值和子弹倍率计算最终奖励
            const baseReward = fishConfig.reward; // 从配置中获取基础奖励
            const finalReward = Math.floor(baseReward * bullet.multiplier); // 使用 Math.floor 确保整数奖励
            this.playerData.addGold(finalReward);
            console.log(`[BulletManager] 捕获成功! 获得金币: ${finalReward}`);
          }
          
          // 立即回收子弹 - 遵循子弹行为规范
          bullet.deactivate();
          this.bulletPool.push(bullet);
          
          // 从活跃列表中移除子弹
          const index = this.activeBullets.indexOf(bullet);
          if (index !== -1) {
            this.activeBullets.splice(index, 1);
          }
          
          // 通知鱼被捕获（处理捕获逻辑）
          fishComp.onCaptured(); // 调用鱼被捕获的处理方法
        } else {
          // 捕获失败 - 鱼保持存活状态继续游动
          // 根据规范，不显示血条，不播放受击反馈
        
          // 子弹仍然需要消失
          bullet.deactivate();
          this.bulletPool.push(bullet);
          
          // 从活跃列表中移除子弹
          const index = this.activeBullets.indexOf(bullet);
          if (index !== -1) {
            this.activeBullets.splice(index, 1);
          }
        }
        
        break; // 一个子弹只处理一次碰撞
      }
    }
  }
}
