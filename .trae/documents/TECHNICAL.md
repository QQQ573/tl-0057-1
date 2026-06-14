# 技术架构文档 - 华莱士后厨隐患排查游戏

## 1. 项目概述

### 1.1 技术栈
- **游戏引擎**：Cocos Creator 3.x
- **编程语言**：TypeScript
- **构建目标**：Web (HTML5)
- **部署方式**：Docker Compose

### 1.2 项目结构
```
tl-0057-1/
├── assets/                    # Cocos Creator 资源目录
│   ├── scenes/               # 场景文件
│   │   ├── MainScene.fire   # 主场景
│   │   ├── GameScene.fire   # 游戏场景
│   │   └── ResultScene.fire # 结果场景
│   ├── scripts/             # TypeScript 脚本
│   │   ├── core/            # 核心模块
│   │   ├── ui/              # UI 组件
│   │   └── game/            # 游戏逻辑
│   ├── prefabs/             # 预制体
│   ├── textures/            # 图片资源
│   └── data/                # 配置数据
│       └── levels.json      # 关卡配置
├── build/                    # 构建输出目录
├── docker/                   # Docker 相关
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
├── .trae/
│   └── documents/
│       ├── PRD.md
│       └── TECHNICAL.md
└── project.json              # Cocos Creator 项目配置
```

---

## 2. 核心模块架构

### 2.1 模块依赖关系
```
┌─────────────────────────────────────────────────────┐
│                    GameManager                       │
│              (游戏主控制器)                           │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────┐│
│  │ LevelManager │  │ ScoreManager │  │ UIManager  ││
│  │  (关卡管理)   │  │   (得分管理)  │  │  (界面管理) ││
│  └──────────────┘  └──────────────┘  └────────────┘│
│                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────┐│
│  │HotspotSystem │  │InputHandler  │  │AudioManager││
│  │   (热区系统)  │  │  (输入处理)   │  │ (音频管理)  ││
│  └──────────────┘  └──────────────┘  └────────────┘│
│                                                      │
└─────────────────────────────────────────────────────┘
```

### 2.2 核心类设计

#### GameManager
```typescript
// 职责：游戏主控制器，协调各子系统
// 接口：
// - startGame(): void
// - pauseGame(): void
// - resumeGame(): void
// - loadLevel(levelId: number): void
// - endLevel(): void
// - showRectificationList(): void
```

#### LevelManager
```typescript
// 职责：关卡加载、配置解析
// 接口：
// - loadLevelConfig(levelId: number): LevelConfig
// - getCurrentLevel(): LevelConfig
// - getHotspots(): Hotspot[]
// - checkLevelComplete(): boolean
// - validateSequentialHotspots(): boolean
```

#### HotspotSystem
```typescript
// 职责：热区渲染、点击检测
// 接口：
// - createHotspot(config: HotspotConfig): HotspotNode
// - checkPointInHotspot(point: Vec2): Hotspot | null
// - checkPointInRotatedRect(point: Vec2, rect: RotatedRect): boolean
// - highlightHotspot(hotspot: Hotspot): void
// - markAsFound(hotspot: Hotspot): void
```

#### ScoreManager
```typescript
// 职责：得分、时间、连击管理
// 接口：
// - addScore(points: number): void
// - deductTime(seconds: number): void
// - incrementCombo(): void
// - resetCombo(): void
// - getComboBonus(): number
```

#### InputHandler
```typescript
// 职责：统一处理鼠标/触摸输入
// 接口：
// - setupInput(): void
// - handleClick(point: Vec2): void
// - handlePinchZoom(scale: number): void
// - handleDoubleTap(): void
```

---

## 3. 热区系统详细设计

### 3.1 旋转矩形碰撞检测算法

```
点 P 是否在旋转矩形 R 内：
1. 将点 P 变换到矩形局部坐标系（反向旋转矩形角度）
2. 变换后点 P' = (P - center).rotate(-rotation) + center
3. 检查 P' 是否在以 center 为中心的 [-width/2, width/2] x [-height/2, height/2] 范围内
```

### 3.2 热区数据结构
```typescript
enum ViolationType {
    CROSS_CONTAMINATION = "cross_contamination",
    TEMPERATURE = "temperature",
    CLEANING = "cleaning",
    PEST = "pest"
}

interface HotspotConfig {
    id: string;
    type: "rect" | "rotated_rect" | "polygon";
    center: [number, number];
    size: [number, number];      // [width, height]
    rotation: number;           // 角度（度）
    points?: [number, number][]; // 多边形顶点（相对于中心）
    violationType: ViolationType;
    description: string;
    orderRequired?: boolean;    // 是否需要按顺序点击
}

interface LevelConfig {
    id: number;
    name: string;
    timeLimit: number;
    backgroundImage: string;
    hotspots: HotspotConfig[];
    distractors: DistractorConfig[];
}
```

### 3.3 碰撞检测实现
```typescript
export function pointInRotatedRect(
    point: Vec2,
    center: Vec2,
    size: Vec2,
    rotation: number
): boolean {
    const rad = -rotation * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const dx = point.x - center.x;
    const dy = point.y - center.y;

    const localX = dx * cos - dy * sin + center.x;
    const localY = dx * sin + dy * cos + center.y;

    const halfW = size.x / 2;
    const halfH = size.y / 2;

    return (
        localX >= center.x - halfW && localX <= center.x + halfW &&
        localY >= center.y - halfH && localY <= center.y + halfH
    );
}
```

---

## 4. 题库 JSON 配置格式

### 4.1 完整题库结构
```json
{
  "gameName": "华莱士后厨隐患排查",
  "version": "1.0.0",
  "levels": [
    {
      "id": 1,
      "name": "原料储存区",
      "description": "检查冷藏柜和原料存放区域的卫生情况",
      "timeLimit": 120,
      "backgroundImage": "textures/kitchen_level1",
      "layered": true,
      "layers": [
        "textures/kitchen_base",
        "textures/kitchen_equipment",
        "textures/kitchen_details"
      ],
      "hotspots": [
        {
          "id": "hs_1_1",
          "type": "rotated_rect",
          "center": [320, 240],
          "size": [80, 50],
          "rotation": 15,
          "violationType": "cleaning",
          "description": "油槽边缘碳化物堆积",
          "orderRequired": false
        },
        {
          "id": "hs_1_2",
          "type": "rect",
          "center": [500, 300],
          "size": [100, 60],
          "rotation": 0,
          "violationType": "cross_contamination",
          "description": "生熟砧板混放",
          "orderRequired": false
        }
      ],
      "distractors": [
        {
          "id": "dis_1_1",
          "position": [200, 400],
          "type": "animation",
          "animationName": "bubbling_oil"
        }
      ]
    }
  ],
  "violationTypes": {
    "cross_contamination": {
      "name": "交叉污染",
      "icon": "textures/icon_contamination",
      "color": "#E53935",
      "penalty": 5
    },
    "temperature": {
      "name": "温度失控",
      "icon": "textures/icon_temperature",
      "color": "#FB8C00",
      "penalty": 5
    },
    "cleaning": {
      "name": "清洁缺失",
      "icon": "textures/icon_cleaning",
      "color": "#8E24AA",
      "penalty": 5
    },
    "pest": {
      "name": "虫害风险",
      "icon": "textures/icon_pest",
      "color": "#6D4C41",
      "penalty": 5
    }
  },
  "rectificationTemplate": {
    "title": "食品安全隐患整改清单",
    "items": [
      "立即清理油槽边缘碳化物，使用专业清洁剂进行深度清洁",
      "生熟食品分开处理，更换独立砧板并标注清楚",
      "检查制冷设备温度显示器，确保冷藏温度低于4℃",
      "联系专业消杀公司进行虫害防治",
      "清理洗手池周边杂物，保持洗手设施清洁可用"
    ]
  }
}
```

---

## 5. 场景节点树结构

### 5.1 MainScene (主菜单场景)
```
MainScene
├── Canvas
│   ├── Background (Sprite - 渐变背景)
│   ├── TitleLabel (Label - 游戏标题)
│   ├── SubtitleLabel (Label - 副标题)
│   ├── StartButton (Button - 开始按钮)
│   │   └── ButtonLabel (Label - "开始检查")
│   ├── LevelSelectButton (Button - 关卡选择)
│   │   └── ButtonLabel (Label - "关卡选择")
│   └── SettingsButton (Button - 设置)
│       └── ButtonIcon (Sprite - 设置图标)
└── AudioManager (Node - 音频节点)
```

### 5.2 GameScene (游戏场景)
```
GameScene
├── Canvas
│   ├── TopBar (Node - 顶部状态栏)
│   │   ├── ScoreLabel (Label - 当前得分)
│   │   ├── TimerLabel (Label - 剩余时间)
│   │   ├── ComboLabel (Label - 连击显示)
│   │   └── ProgressLabel (Label - 发现进度)
│   │
│   ├── GameArea (Node - 游戏区域)
│   │   ├── ScrollView (ScrollView - 可缩放容器)
│   │   │   ├── Viewport (Node)
│   │   │   │   └── Content (Node)
│   │   │   │       ├── BackgroundImage (Sprite - 厨房俯视图)
│   │   │   │       ├── LayerContainer (Node - 分层容器)
│   │   │   │       │   ├── Layer1 (Sprite - 基础层)
│   │   │   │       │   ├── Layer2 (Sprite - 设备层)
│   │   │   │       │   └── Layer3 (Sprite - 细节层)
│   │   │   │       └── HotspotContainer (Node - 热区容器)
│   │   │   │           ├── Hotspot_001 (Node - 热区1)
│   │   │   │           │   └── HighlightEffect (Sprite - 高亮效果)
│   │   │   │           ├── Hotspot_002 (Node - 热区2)
│   │   │   │           └── ... (更多热区)
│   │   │   └── HotspotMask (Mask - 热区遮罩)
│   │   │
│   │   └── ZoomIndicator (Sprite - 缩放指示)
│   │
│   ├── BottomBar (Node - 底部操作栏)
│   │   ├── PauseButton (Button - 暂停)
│   │   ├── HintButton (Button - 提示)
│   │   └── ZoomButton (Button - 缩放重置)
│   │
│   └── PopupContainer (Node - 弹窗容器)
│       ├── ViolationSelectPopup (Node - 违规类型选择弹窗)
│       │   ├── PanelBg (Sprite - 面板背景)
│       │   ├── TitleLabel (Label - "请选择违规类型")
│       │   ├── OptionGrid (Node - 选项网格)
│       │   │   ├── CrossContaminationBtn (Button)
│       │   │   ├── TemperatureBtn (Button)
│       │   │   ├── CleaningBtn (Button)
│       │   │   └── PestBtn (Button)
│       │   └── CloseButton (Button - 取消)
│       │
│       ├── PausePopup (Node - 暂停弹窗)
│       │   ├── ResumeButton (Button - 继续)
│       │   ├── RestartButton (Button - 重新开始)
│       │   └── ExitButton (Button - 退出)
│       │
│       └── LevelCompletePopup (Node - 关卡完成弹窗)
│           ├── StarContainer (Node - 星级展示)
│           ├── ScoreDisplay (Label - 最终得分)
│           ├── TimeDisplay (Label - 用时)
│           ├── RectificationButton (Button - 查看整改清单)
│           └── NextLevelButton (Button - 下一关)
│
├── HotspotSystem (Node - 热区系统脚本)
├── InputHandler (Node - 输入处理脚本)
├── ScoreManager (Node - 得分管理脚本)
├── TimerManager (Node - 计时器脚本)
└── AudioManager (Node - 音频管理脚本)
```

### 5.3 ResultScene (整改清单场景)
```
ResultScene
├── Canvas
├── Header (Node - 页眉)
│   ├── LogoImage (Sprite - Logo)
│   ├── TitleLabel (Label - "整改清单")
│   └── DateLabel (Label - 日期)
│
├── Content (ScrollView - 可滚动内容)
│   ├── Header
│   │   ├── RestaurantName (Label - "华莱士 XX 店")
│   │   └── InspectorLabel (Label - "检查员：XXX")
│   │
│   ├── ViolationList (Node - 违规列表)
│   │   ├── ViolationItem_001 (Node)
│   │   │   ├── IndexLabel (Label - "1")
│   │   │   ├── TypeIcon (Sprite - 类型图标)
│   │   │   ├── DescriptionLabel (Label - 描述)
│   │   │   ├── TypeLabel (Label - 违规类型)
│   │   │   └── LocationLabel (Label - 位置)
│   │   ├── ViolationItem_002 (Node)
│   │   └── ... (更多违规项)
│   │
│   └── SignatureSection (Node - 签名区)
│       ├── InspectorSignature (Label)
│       └── ManagerSignature (Label)
│
├── Footer (Node - 页脚)
│   ├── BackButton (Button - 返回)
│   ├── ShareButton (Button - 分享)
│   └── PrintButton (Button - 打印)
│
└── RectificationTemplate (DataAsset - 整改模板数据)
```

---

## 6. 输入处理设计

### 6.1 双指缩放实现
```typescript
export class InputHandler extends Component {
    private minScale = 0.5;
    private maxScale = 3.0;
    private currentScale = 1.0;
    private initialDistance = 0;
    private isPinching = false;

    private onTouchStart(touches: Touch[]): void {
        if (touches.length === 2) {
            this.isPinching = true;
            this.initialDistance = this.getDistance(touches[0], touches[1]);
        }
    }

    private onTouchMove(touches: Touch[]): void {
        if (this.isPinching && touches.length === 2) {
            const currentDistance = this.getDistance(touches[0], touches[1]);
            const scaleFactor = currentDistance / this.initialDistance;
            const newScale = this.currentScale * scaleFactor;

            if (newScale >= this.minScale && newScale <= this.maxScale) {
                this.gameArea.setScale(newScale, newScale);
            }
        }
    }

    private onTouchEnd(touches: Touch[]): void {
        if (touches.length < 2) {
            this.isPinching = false;
            this.currentScale = this.gameArea.scale.x;
        }
    }

    private onMouseWheel(delta: number): void {
        const newScale = this.currentScale - delta * 0.001;
        if (newScale >= this.minScale && newScale <= this.maxScale) {
            this.currentScale = newScale;
            this.gameArea.setScale(this.currentScale, this.currentScale);
        }
    }
}
```

### 6.2 缩放动画曲线
```typescript
const zoomAnimation = {
    duration: 0.3,
    easing: 'cubicOut',
    onStart: () => this.zoomIndicator.active = true,
    onComplete: () => this.zoomIndicator.active = false
};
```

---

## 7. Docker 部署配置

### 7.1 docker-compose.yml
```yaml
version: '3.8'

services:
  web:
    build:
      context: .
      dockerfile: docker/Dockerfile
    ports:
      - "8080:80"
    volumes:
      - ./build:/usr/share/nginx/html:ro
    environment:
      - NGINX_HOST=localhost
      - NGINX_PORT=80
    restart: unless-stopped
    networks:
      - game-network

networks:
  game-network:
    driver: bridge
```

### 7.2 nginx.conf
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # 缓存策略
    location ~* \.(png|jpg|jpeg|gif|ico|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location ~* \.(js|css)$ {
        expires 1M;
        add_header Cache-Control "public";
    }

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 8. 性能优化策略

### 8.1 资源加载
- 使用 Cocos Creator 内置资源管理器进行动态加载
- 图片采用 SpriteAtlas 打包
- 场景切换使用异步加载

### 8.2 热区优化
- 热区使用 Mask 组件代替实体精灵
- 批量渲染使用 Batcher2D
- 点击检测使用四叉树优化

### 8.3 内存管理
- 场景销毁时释放所有动态资源
- 使用对象池管理频繁创建的对象

---

## 9. 场景节点树文档示例

### 9.1 关卡配置 JSON 示例

```json
{
  "id": 3,
  "name": "展示柜台",
  "description": "检查展示柜和温度监控设备",
  "timeLimit": 90,
  "backgroundImage": "textures/kitchen_level3",
  "hotspots": [
    {
      "id": "hs_3_1",
      "type": "rotated_rect",
      "center": [250, 180],
      "size": [120, 80],
      "rotation": -10,
      "violationType": "temperature",
      "description": "肯德基展柜温度标签模糊",
      "orderRequired": false
    },
    {
      "id": "hs_3_2",
      "type": "rect",
      "center": [450, 320],
      "size": [60, 100],
      "rotation": 0,
      "violationType": "cleaning",
      "description": "展示柜玻璃有污渍",
      "orderRequired": false
    }
  ],
  "distractors": [
    {
      "id": "dis_3_1",
      "position": [380, 250],
      "type": "visual",
      "description": "正常工作的温度显示屏"
    }
  ]
}
```

### 9.2 节点命名规范
- 场景节点：PascalCase (如 `LevelSelectButton`)
- 热区节点：`Hotspot_{levelId}_{index}` (如 `Hotspot_1_1`)
- UI 组件：`类型_描述` (如 `ScoreLabel`, `TimerLabel`)
- 分层图片：`Layer_{level}_{index}` (如 `Layer_1_1`)
