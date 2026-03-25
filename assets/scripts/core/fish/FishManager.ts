import { _decorator, Component, Node, Prefab, instantiate, Vec3, math, UITransform } from 'cc';
import { Fish } from './Fish';
import { FishConfig, FishType, FishConfigData } from './FishConfig';

const { ccclass, property } = _decorator;

/**
 * 鱼类管理器
 * 管理所有鱼的生成、回收和状态更新
 */
@ccclass('FishManager')
export class FishManager extends Component {
  @property([Prefab])
  public fishPrefabs: Prefab[] = []; // 鱼类预制体数组

  @property
  public spawnInterval: number = 2; // 生成间隔（秒）

  private fishPool: Map<FishType, Fish[]> = new Map();
  private activeFishes: Fish[] = [];
  private spawnTimer: number = 0;
  private screenWidth: number = 0;
  private screenHeight: number = 0;

  start() {
    this.initializeFishPool();
    
    // 获取父节点的实际尺寸作为屏幕尺寸
    if (this.node.parent) {
      const parentUITransform = this.node.parent.getComponent(UITransform);
      if (parentUITransform) {
        this.screenWidth = parentUITransform.width;
        this.screenHeight = parentUITransform.height;
      } else {
        // 如果父节点没有 UITransform，使用默认值
        this.screenWidth = 800;
        this.screenHeight = 600;
      }
    } else {
      // 如果没有父节点，使用默认值
      this.screenWidth = 800;
      this.screenHeight = 600;
    }
  }

  update(deltaTime: number) {
    this.spawnTimer += deltaTime;
    
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnFish();
    }

    this.updateFishes(deltaTime);
  }

  /**
   * 初始化鱼池（对象池）
   */
  private initializeFishPool(): void {
    const config = FishConfig.getInstance();
    const allConfigs = config.getAllConfigs();

    for (const [type, _] of allConfigs.entries()) {
      this.fishPool.set(type as FishType, []);
    }

    // console.log('[FishManager] 鱼池初始化完成');
  }

  /**
   * 生成鱼
   */
  private spawnFish(): void {
    const config = FishConfig.getInstance();
    const fishType = config.getRandomFishType();
    const fishConfig = config.getFishConfig(fishType);

    // 从对象池获取或创建新鱼
    let fish = this.getFishFromPool(fishType);
    if (!fish) {
      fish = this.createFish(fishType, fishConfig);
    } else {
      fish.reset();
    }

    // 设置位置
    this.setupFishPosition(fish, fishConfig);

    // 激活鱼
    fish.node.active = true;
    this.activeFishes.push(fish);

    // console.log(`[FishManager] 生成鱼：${fishConfig.name}, 类型：${FishType[fishType]}`);
  }

  /**
   * 从池中获取鱼
   */
  private getFishFromPool(type: FishType): Fish | null {
    const pool = this.fishPool.get(type);
    if (pool && pool.length > 0) {
      return pool.pop()!;
    }
    return null;
  }

  /**
   * 创建新的鱼
   */
  private createFish(type: FishType, config: FishConfigData): Fish {
    // 查找对应的预制体
    const prefabIndex = type - 1;
    if (prefabIndex < 0 || prefabIndex >= this.fishPrefabs.length) {
      console.error(`[FishManager] 未找到类型 ${type} 的预制体`);
      return null!;
    }

    const prefab = this.fishPrefabs[prefabIndex];
    const node = instantiate(prefab);
    node.parent = this.node;

    const fish = node.getComponent(Fish);
    if (!fish) {
      console.error('[FishManager] 预制体上没有 Fish 组件');
      return null!;
    }

    fish.init(config);
    return fish;
  }

  /**
   * 设置鱼的位置
   */
  private setupFishPosition(fish: Fish, config: FishConfigData): void {
    // 随机选择从左或从右出现
    const fromLeft = Math.random() > 0.5;
    
    // 根据实际屏幕尺寸计算生成位置
    // 让鱼从屏幕外一点点开始游入，确保完全可见
    const halfScreenWidth = this.screenWidth / 2;
    const halfScreenHeight = this.screenHeight / 2;
    
    // 从屏幕边缘稍微外面一点开始，确保鱼完全进入屏幕后再开始移动
    const x = fromLeft ? -halfScreenWidth - 50 : halfScreenWidth + 50;
    const y = math.randomRange(-halfScreenHeight + 50, halfScreenHeight - 50); // 在屏幕范围内，但留出边距
    
    fish.node.setPosition(x, y, 0);
    fish.setDirection(fromLeft);
    
    // console.log(`[FishManager] 鱼生成位置：(${x}, ${y}), 方向：${fromLeft ? '左→右' : '右→左'}`);
  }

  /**
   * 更新所有鱼
   */
  private updateFishes(deltaTime: number): void {
    for (let i = this.activeFishes.length - 1; i >= 0; i--) {
      const fish = this.activeFishes[i];
      
      if (!fish || !fish.node.active) {
        continue;
      }

      // 检查是否超出边界
      if (fish.checkBoundary(this.screenWidth, this.screenHeight)) {
        this.recycleFish(fish);
        this.activeFishes.splice(i, 1);
        continue;
      }

      // 检查是否死亡
      if (!fish.getIsAlive()) {
        this.recycleFish(fish);
        this.activeFishes.splice(i, 1);
      }
    }
  }

  /**
   * 回收鱼到对象池
   */
  private recycleFish(fish: Fish): void {
    const pool = this.fishPool.get(fish.fishType);
    if (pool) {
      fish.node.active = false;
      pool.push(fish);
    }
  }

  /**
   * 击中鱼
   */
  public hitFish(position: Vec3, damage: number): Fish | null {
    // 简单的圆形碰撞检测
    const hitRadius = 50; // 命中判定半径

    for (const fish of this.activeFishes) {
      if (!fish || !fish.getIsAlive()) continue;

      const fishPos = fish.node.position;
      const distance = Vec3.distance(position, fishPos);

      if (distance <= hitRadius) {
        const isDead = fish.hit(damage);
        
        if (isDead) {
          // console.log(`[FishManager] 捕获成功！奖励：${fish.reward}`);
          // 延迟回收，播放死亡动画
          setTimeout(() => {
            this.recycleFish(fish);
            const index = this.activeFishes.indexOf(fish);
            if (index >= 0) {
              this.activeFishes.splice(index, 1);
            }
          }, 500);
        }
        
        return fish;
      }
    }

    return null;
  }

  /**
   * 用子弹击中鱼（更精确的碰撞检测）
   */
  public hitFishWithBullet(bulletPosition: Vec3, damage: number): Fish | null {
    // 简单的圆形碰撞检测
    const hitRadius = 30; // 子弹命中判定半径，稍微小一点

    for (const fish of this.activeFishes) {
      if (!fish || !fish.getIsAlive()) continue;

      const fishPos = fish.node.position;
      const distance = Vec3.distance(bulletPosition, fishPos);

      if (distance <= hitRadius) {
        const isDead = fish.hit(damage);
        
        if (isDead) {
          // 延迟回收，播放死亡动画
          setTimeout(() => {
            this.recycleFish(fish);
            const index = this.activeFishes.indexOf(fish);
            if (index >= 0) {
              this.activeFishes.splice(index, 1);
            }
          }, 500);
        }
        
        return fish;
      }
    }

    return null;
  }

  /**
   * 获取活跃鱼的数量
   */
  public getActiveFishCount(): number {
    return this.activeFishes.length;
  }

  /**
   * 获取所有活跃的鱼节点
   */
  public getActiveFishNodes(): Node[] {
    return this.activeFishes.map(fish => fish.node);
  }

  /**
   * 清除所有鱼
   */
  public clearAllFishes(): void {
    // 回收所有活跃的鱼
    for (const fish of this.activeFishes) {
      if (fish && fish.node.active) {
        this.recycleFish(fish);
      }
    }
    this.activeFishes = [];

    // 清空所有对象池
    for (const [_, pool] of this.fishPool.entries()) {
      for (const fish of pool) {
        if (fish && fish.node.parent) {
          fish.node.removeFromParent();
          fish.node.destroy();
        }
      }
      pool.length = 0;
    }
  }
}
