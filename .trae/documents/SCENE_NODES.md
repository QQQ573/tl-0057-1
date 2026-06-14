# 场景节点树文档

本文档详细描述了 Cocos Creator 3.x 项目中的场景节点树结构、组件配置和资源引用。

## 项目概述

- **项目名称**：华莱士后厨隐患排查
- **引擎版本**：Cocos Creator 3.x
- **语言**：TypeScript
- **目标平台**：Web (HTML5)

---

## 场景列表

| 场景名称 | 文件名 | 描述 |
|---------|--------|------|
| MainScene | `MainScene.fire` | 主菜单场景 |
| GameScene | `GameScene.fire` | 游戏主场景 |
| ResultScene | `ResultScene.fire` | 整改清单场景 |

---

## MainScene 节点树

```
MainScene
├── Canvas                                    # 画布根节点
│   ├── BackgroundNode                        # 背景容器
│   │   └── BackgroundSprite                  # 背景渐变精灵
│   │       └── 填充模式: Trimmed, 颜色: #1A237E → #3949AB 渐变
│   │
│   ├── LogoContainer                         # Logo 区域
│   │   ├── LogoSprite                        # 游戏 Logo
│   │   │   └── 引用: textures/logo.png
│   │   └── BadgeLabel                        # 培训标签
│   │       └── 文本: "食品安全培训"
│   │
│   ├── TitleContainer                        # 标题区域
│   │   ├── TitleLabel                         # 主标题
│   │   │   └── 文本: "华莱士后厨隐患排查"
│   │   │   └── 字体: SourceHanSansCN Bold, 48px, #1A237E
│   │   │
│   │   └── SubtitleLabel                      # 副标题
│   │       └── 文本: "模拟市监局突击检查，排查后厨安全隐患"
│   │       └── 字体: SourceHanSansCN, 24px, #666666
│   │
│   ├── ViolationTypeContainer                # 违规类型展示
│   │   ├── TypeItem_1                        # 交叉污染
│   │   │   ├── TypeIcon                      # 图标
│   │   │   └── TypeLabel                     # 文本: "交叉污染"
│   │   │
│   │   ├── TypeItem_2                        # 温度失控
│   │   ├── TypeItem_3                        # 清洁缺失
│   │   └── TypeItem_4                        # 虫害风险
│   │
│   ├── ButtonContainer                        # 按钮区域
│   │   ├── StartButton                        # 开始按钮
│   │   │   ├── ButtonBg (Sprite)             # 按钮背景
│   │   │   │   └── 颜色: #1A237E
│   │   │   ├── ButtonIcon (Sprite)           # 按钮图标
│   │   │   └── ButtonLabel (Label)          # 文本: "开始检查"
│   │   │       └── 字体: SourceHanSansCN, 32px, #FFFFFF
│   │   │
│   │   ├── LevelSelectButton                  # 关卡选择按钮
│   │   │   └── 文本: "关卡选择"
│   │   │
│   │   └── SettingsButton                     # 设置按钮
│   │       └── 文本: "游戏设置"
│   │
│   ├── InstructionPanel                       # 说明面板
│   │   ├── PanelBg (Sprite)                  # 面板背景
│   │   │   └── 颜色: #E8EAF6, 圆角: 12px
│   │   ├── PanelTitle (Label)                # 面板标题
│   │   │   └── 文本: "游戏说明"
│   │   └── InstructionList (Label)           # 说明列表
│   │       ├── "🔍 点击厨房中的可疑区域"
│   │       ├── "⚠️ 选择正确的违规类型"
│   │       ├── "⏱️ 在限定时间内找出所有隐患"
│   │       └── "📱 支持双指缩放查看细节"
│   │
│   └── FooterContainer                        # 页脚区域
│       └── CopyrightLabel                     # 版权信息
│           └── 文本: "© 2024 食品安全培训"
│
├── GameManagerNode                            # 游戏管理器节点
│   └── GameManager (Component)                # 游戏主控制器脚本
│       └── 配置:
│           - gameSceneName: "GameScene"
│           - resultSceneName: "ResultScene"
│
└── AudioManagerNode                           # 音频管理器节点
    └── AudioSource (Component)                # 音频源组件
        └── 配置:
            - music: textures/bgm_menu.mp3
            - sfx: textures/sfx_button.mp3
```

### MainScene 组件配置

| 节点路径 | 组件类型 | 脚本文件 | 关键配置 |
|---------|---------|----------|---------|
| Canvas | Canvas | - | 设计分辨率: 750x1334 |
| GameManagerNode | GameManager | `assets/scripts/game/GameManager.ts` | - |
| StartButton | Button | - | Transition: COLOR, Duration: 0.2 |
| LevelSelectButton | Button | - | Transition: COLOR |

---

## GameScene 节点树

```
GameScene
├── Canvas                                    # 画布根节点
│   │
│   ├── TopBar                               # 顶部状态栏
│   │   ├── TopBarBg (Sprite)                # 状态栏背景
│   │   │   └── 颜色: rgba(26, 35, 126, 0.95)
│   │   │
│   │   ├── ScoreContainer                    # 得分容器
│   │   │   ├── ScoreIcon (Sprite)            # 得分图标
│   │   │   └── ScoreLabel (Label)            # 得分文本
│   │   │       └── 格式: "{score}"
│   │   │       └── 字体: Roboto Mono, 28px, #FFD600
│   │   │
│   │   ├── TimerContainer                    # 计时器容器
│   │   │   ├── TimerIcon (Sprite)            # 计时器图标
│   │   │   └── TimerLabel (Label)            # 计时器文本
│   │   │       └── 格式: "mm:ss"
│   │   │       └── 字体: Roboto Mono, 32px
│   │   │       └── 警告颜色: #E53935 (≤20s)
│   │   │
│   │   ├── ComboContainer                    # 连击容器
│   │   │   └── ComboLabel (Label)            # 连击文本
│   │   │       └── 格式: "🔥 连击 x{combo}"
│   │   │       └── 字体: SourceHanSansCN, 24px, #FFD600
│   │   │
│   │   └── ProgressContainer                 # 进度容器
│   │       └── ProgressLabel (Label)          # 进度文本
│   │           └── 格式: "已发现: {found}/{total}"
│   │
│   ├── GameArea                              # 游戏区域
│   │   │
│   │   ├── ScrollView                        # 可滚动视图
│   │   │   ├── View (Node)                   # 视口
│   │   │   │   └── Content (Node)            # 内容节点
│   │   │   │       │
│   │   │   │       ├── BackgroundLayer       # 背景层
│   │   │   │       │   └── BackgroundSprite
│   │   │   │       │       └── 引用: textures/kitchen_level{n}.png
│   │   │   │       │
│   │   │   │       ├── LayerContainer        # 分层容器
│   │   │   │       │   ├── Layer_1            # 基础设备层
│   │   │   │       │   │   └── 引用: textures/kitchen_base_{n}.png
│   │   │   │       │   ├── Layer_2            # 厨具层
│   │   │   │       │   │   └── 引用: textures/kitchen_equipment_{n}.png
│   │   │   │       │   └── Layer_3            # 细节层
│   │   │   │       │       └── 引用: textures/kitchen_details_{n}.png
│   │   │   │       │
│   │   │   │       ├── DistractorContainer   # 干扰项容器
│   │   │   │       │   ├── OilBubbles         # 油锅冒泡动画
│   │   │   │       │   └── TemperatureDisplay # 温度显示屏
│   │   │   │       │
│   │   │   │       └── HotspotContainer       # 热区容器
│   │   │   │           ├── Hotspot_hs_{id}    # 热区节点 (动态创建)
│   │   │   │           │   ├── HotspotSprite   # 热区精灵
│   │   │   │           │   └── HighlightEffect # 高亮效果
│   │   │   │           │
│   │   │   │           └── ... (更多热区)
│   │   │   │
│   │   │   └── ScrollBar (Sprite)             # 滚动条
│   │   │
│   │   └── ZoomIndicator                      # 缩放指示器
│   │       └── 文本: "100%"
│   │
│   ├── BottomBar                              # 底部操作栏
│   │   ├── PauseButton                        # 暂停按钮
│   │   │   ├── ButtonBg (Sprite)
│   │   │   └── Icon (Sprite)
│   │   │
│   │   ├── HintButton                         # 提示按钮
│   │   │
│   │   └── ZoomResetButton                    # 缩放重置按钮
│   │       └── 图标: 重置图标
│   │
│   └── PopupContainer                          # 弹窗容器
│       │
│       ├── ViolationPopup                      # 违规类型选择弹窗
│       │   ├── PanelBg (Sprite)                # 面板背景
│       │   │   └── 颜色: #FFFFFF, 圆角: 16px
│       │   │   └── 阴影: rgba(0,0,0,0.3)
│       │   │
│       │   ├── TitleLabel                       # 标题
│       │   │   └── 文本: "请选择违规类型"
│       │   │
│       │   ├── OptionsGrid                     # 选项网格
│       │   │   ├── CrossContaminationBtn       # 交叉污染按钮
│       │   │   │   ├── ButtonBg (Sprite)        # 颜色: #E53935
│       │   │   │   ├── TypeIcon (Sprite)        # 图标
│       │   │   │   └── TypeLabel (Label)        # 文本
│       │   │   │
│       │   │   ├── TemperatureBtn               # 温度失控按钮
│       │   │   │   └── 颜色: #FB8C00
│       │   │   │
│       │   │   ├── CleaningBtn                  # 清洁缺失按钮
│       │   │   │   └── 颜色: #8E24AA
│       │   │   │
│       │   │   └── PestBtn                      # 虫害风险按钮
│       │   │       └── 颜色: #6D4C41
│       │   │
│       │   └── CloseButton                      # 关闭按钮
│       │       └── 文本: "取消"
│       │
│       ├── PausePopup                           # 暂停弹窗
│       │   ├── ResumeButton                      # 继续按钮
│       │   ├── RestartButton                     # 重新开始按钮
│       │   └── ExitButton                        # 退出按钮
│       │
│       └── CompletePopup                        # 关卡完成弹窗
│           ├── PanelBg (Sprite)                  # 面板背景
│           ├── StarsContainer                    # 星级容器
│           │   ├── Star_1 (Sprite)               # 星级 1
│           │   ├── Star_2 (Sprite)               # 星级 2
│           │   └── Star_3 (Sprite)               # 星级 3
│           │
│           ├── ScoreDisplay (Label)             # 最终得分
│           ├── TimeDisplay (Label)               # 用时
│           ├── FoundDisplay (Label)              # 发现数量
│           │
│           ├── RectificationButton               # 查看整改清单
│           │   └── 文本: "查看整改清单"
│           │
│           └── NextLevelButton                  # 下一关
│               └── 文本: "下一关"
│
├── ManagersNode                               # 管理器节点容器
│   ├── LevelManagerNode
│   │   └── LevelManager (Component)
│   │       └── `assets/scripts/game/LevelManager.ts`
│   │
│   ├── ScoreManagerNode
│   │   └── ScoreManager (Component)
│   │       └── `assets/scripts/game/ScoreManager.ts`
│   │
│   ├── TimerManagerNode
│   │   └── TimerManager (Component)
│   │       └── `assets/scripts/game/TimerManager.ts`
│   │       └── 引用:
│   │           - timerLabel: TopBar/TimerContainer/TimerLabel
│   │
│   └── HotspotSystemNode
│       └── HotspotSystem (Component)
│           └── `assets/scripts/game/HotspotSystem.ts`
│           └── 引用:
│               - hotspotContainer: GameArea/ScrollView/Content/HotspotContainer
│
├── InputHandlerNode                            # 输入处理节点
│   └── InputHandler (Component)
│       └── `assets/scripts/game/InputHandler.ts`
│       └── 引用:
│           - targetNode: GameArea
│
└── UIManagerNode                               # UI 管理节点
    └── UIManager (Component)
        └── `assets/scripts/ui/UIManager.ts`
        └── 引用:
            - scoreLabel: TopBar/ScoreContainer/ScoreLabel
            - timerLabel: TopBar/TimerContainer/TimerLabel
            - comboLabel: TopBar/ComboContainer/ComboLabel
            - progressLabel: TopBar/ProgressContainer/ProgressLabel
            - violationPopup: PopupContainer/ViolationPopup
            - pausePopup: PopupContainer/PausePopup
            - completePopup: PopupContainer/CompletePopup
            - popupContainer: PopupContainer
```

### GameScene 组件配置

| 节点路径 | 组件类型 | 脚本文件 | 关键配置 |
|---------|---------|----------|---------|
| GameArea | Node | - | Anchor: (0.5, 0.5) |
| ScrollView | ScrollView | - | Horizontal/Vertical: true, Inertia: true |
| TimerLabel | Label | TimerManager | - |
| ScoreLabel | Label | UIManager | - |
| HotspotContainer | Node | HotspotSystem | - |
| GameArea | Node | InputHandler | - |
| PopupContainer | Node | UIManager | - |

---

## ResultScene 节点树

```
ResultScene
├── Canvas                                    # 画布根节点
│   │
│   ├── Header                               # 页眉
│   │   ├── LogoSprite                        # Logo
│   │   ├── TitleLabel                        # 标题
│   │   │   └── 文本: "食品安全隐患整改清单"
│   │   │   └── 字体: SourceHanSansCN Bold, 36px
│   │   └── DateLabel                         # 日期
│   │       └── 格式: "YYYY年MM月DD日"
│   │
│   ├── ContentScrollView                     # 内容滚动视图
│   │   ├── ScrollView
│   │   │   ├── View (Node)
│   │   │   │   └── Content (Node)
│   │   │   │
│   │   │   └── ScrollBar (Sprite)
│   │   │
│   │   ├── HeaderSection                     # 头部信息区
│   │   │   ├── RestaurantNameLabel            # 餐厅名称
│   │   │   │   └── 文本: "华莱士 XX 店"
│   │   │   └── InspectorLabel                # 检查员
│   │   │       └── 文本: "检查员：XXX"
│   │   │
│   │   ├── ViolationList                     # 违规列表容器
│   │   │   │
│   │   │   ├── ViolationItem_1               # 违规项 1
│   │   │   │   ├── IndexLabel                 # 序号
│   │   │   │   ├── TypeIcon                   # 类型图标
│   │   │   │   ├── DescriptionLabel           # 描述
│   │   │   │   ├── TypeLabel                  # 类型名称
│   │   │   │   └── StatusIcon                 # 状态图标
│   │   │   │
│   │   │   ├── ViolationItem_2
│   │   │   └── ... (更多违规项)
│   │   │
│   │   └── SignatureSection                  # 签名区
│   │       ├── InspectorSignatureLabel
│   │       │   └── 文本: "检查员签字: ________"
│   │       └── ManagerSignatureLabel
│   │           └── 文本: "负责人签字: ________"
│   │
│   └── Footer                                # 页脚
│       ├── BackButton                         # 返回按钮
│       │   └── 文本: "返回"
│       ├── ShareButton                        # 分享按钮
│       │   └── 文本: "分享"
│       └── PrintButton                        # 打印按钮
│           └── 文本: "打印"
│
├── ResultSceneManagerNode                    # 结果场景管理器节点
│   └── ResultSceneManager (Component)
│       └── `assets/scripts/game/ResultSceneManager.ts`
│       └── 引用:
│           - violationListContainer: ContentScrollView/ViolationList
│           - scrollView: ContentScrollView
│           - violationItemPrefab: prefabs/ViolationItem
│           - titleLabel: Header/TitleLabel
│           - restaurantNameLabel: ContentScrollView/HeaderSection/RestaurantNameLabel
│           - dateLabel: Header/DateLabel
│
└── BackgroundNode                             # 背景节点
    └── BackgroundSprite (Sprite)
        └── 颜色: #FAFAFA
```

### ResultScene 组件配置

| 节点路径 | 组件类型 | 脚本文件 | 关键配置 |
|---------|---------|----------|---------|
| ContentScrollView | ScrollView | - | Vertical: true, Elastic: true |
| BackButton | Button | ResultSceneManager | onClick: goToMenu |
| ShareButton | Button | ResultSceneManager | onClick: shareResult |
| PrintButton | Button | ResultSceneManager | onClick: printResult |

---

## 题库 JSON 示例

详见 [levels.json](assets/data/levels.json)

### 热区配置示例

```json
{
  "id": "hs_1_1",
  "type": "rotated_rect",
  "center": [280, 180],
  "size": [100, 60],
  "rotation": 15,
  "violationType": "cleaning",
  "description": "油槽边缘碳化物堆积",
  "orderRequired": false
}
```

### 热区类型说明

| 类型 | 描述 | 适用场景 |
|------|------|----------|
| `rect` | 标准矩形 | 水平放置的设备 |
| `rotated_rect` | 旋转矩形 | 倾斜放置的设备或区域 |
| `polygon` | 多边形 | 复杂形状的违规区域 |

---

## 资源引用表

### 纹理资源

| 资源路径 | 类型 | 用途 |
|---------|------|------|
| `textures/logo.png` | PNG | 游戏 Logo |
| `textures/kitchen_level{n}.png` | PNG | 关卡背景图 |
| `textures/kitchen_base_{n}.png` | PNG | 基础设备层 |
| `textures/kitchen_equipment_{n}.png` | PNG | 厨具层 |
| `textures/kitchen_details_{n}.png` | PNG | 细节层 |
| `textures/icon_contamination.png` | PNG | 交叉污染图标 |
| `textures/icon_temperature.png` | PNG | 温度失控图标 |
| `textures/icon_cleaning.png` | PNG | 清洁缺失图标 |
| `textures/icon_pest.png` | PNG | 虫害风险图标 |

### 音频资源

| 资源路径 | 类型 | 用途 |
|---------|------|------|
| `audio/bgm_menu.mp3` | MP3 | 主菜单背景音乐 |
| `audio/bgm_game.mp3` | MP3 | 游戏背景音乐 |
| `audio/sfx_button.mp3` | MP3 | 按钮点击音效 |
| `audio/sfx_correct.mp3` | MP3 | 正确选择音效 |
| `audio/sfx_wrong.mp3` | MP3 | 错误选择音效 |
| `audio/sfx_levelup.mp3` | MP3 | 升级音效 |

### 预制体资源

| 资源路径 | 用途 |
|---------|------|
| `prefabs/ViolationItem.prefab` | 违规项预制体 |
| `prefabs/Star.prefab` | 星级预制体 |
| `prefabs/PopupBase.prefab` | 弹窗基类预制体 |

---

## 节点命名规范

| 前缀 | 用途 | 示例 |
|------|------|------|
| `Bg` | 背景节点 | `TopBarBg`, `PanelBg` |
| `Icon` | 图标节点 | `ScoreIcon`, `TimerIcon` |
| `Label` | 文本节点 | `TitleLabel`, `ScoreLabel` |
| `Btn` / `Button` | 按钮节点 | `StartButton`, `CrossContaminationBtn` |
| `Container` | 容器节点 | `ButtonContainer`, `PopupContainer` |
| `Hotspot_` | 热区节点 | `Hotspot_hs_1_1` |
| `Layer_` | 分层节点 | `Layer_1`, `Layer_2` |
| `Item_` | 列表项节点 | `ViolationItem_1` |

---

## 事件流

### 游戏主流程事件

```
[场景加载]
    ↓
[GameManager.startGame(levelIndex)]
    ↓
[LevelManager.loadLevel(levelIndex)]
    ↓
[EventBus.emit(LEVEL_START, level)]
    ↓
[TimerManager.start()]
[HotspotSystem.createHotspots(hotspots)]
    ↓
[玩家交互循环]
    ↓
[HotspotSystem.onHotspotClick]
    ↓
[UIManager.showViolationPopup]
    ↓
[玩家选择违规类型]
    ↓
[EventBus.emit(TYPE_SELECTED, violationType)]
    ↓
[GameManager.onTypeSelected]
    ↓
[ScoreManager.addScore / deductTime]
    ↓
[LevelManager.checkLevelComplete]
    ↓
[EventBus.emit(LEVEL_COMPLETE)]
    ↓
[UIManager.showCompletePopup]
```

### 事件列表

| 事件名称 | 参数 | 触发时机 |
|---------|------|---------|
| `LEVEL_START` | `LevelConfig` | 关卡开始 |
| `LEVEL_COMPLETE` | `{ level, foundCount, totalCount }` | 关卡完成 |
| `LEVEL_FAILED` | - | 时间耗尽 |
| `HOTSPOT_CLICKED` | `{ hotspotId, worldPosition }` | 热区被点击 |
| `HOTSPOT_FOUND` | `FoundViolation` | 热区被发现 |
| `WRONG_CLICK` | - | 错误点击 |
| `TYPE_SELECTED` | `ViolationType` | 违规类型被选择 |
| `SCORE_CHANGED` | `number` | 分数变化 |
| `TIME_CHANGED` | `number` | 时间变化 |
| `COMBO_CHANGED` | `number` | 连击变化 |
| `GAME_PAUSED` | - | 游戏暂停 |
| `GAME_RESUMED` | - | 游戏继续 |
| `ZOOM_CHANGED` | `number` | 缩放比例变化 |
