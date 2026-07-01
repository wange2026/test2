## 1. 架构设计
```mermaid
graph TD
    A["用户界面层 (Vue 3 Components)"] --> B["状态管理层 (Vue Composition API)"]
    B --> C["游戏逻辑层 (Composables)"]
    C --> D["动画效果层 (CSS + JS)"]
    D --> E["渲染层 (DOM + Canvas)"]
```

## 2. 技术描述
- **前端框架**：Vue 3 + TypeScript + Vite
- **状态管理**：Vue Composition API (ref, reactive, computed)
- **样式方案**：Tailwind CSS 3 + 自定义CSS变量
- **动画方案**：CSS Animations + Transitions + JavaScript 动画控制
- **图形渲染**：DOM元素 + Canvas (用于糖体捏制变形)
- **字体**：Google Fonts (ZCOOL KuaiLe, Noto Serif SC)

## 3. 目录结构
```
src/
├── components/
│   ├── GameWorkbench.vue    # 游戏工作台主组件
│   ├── SugarPot.vue         # 糖锅组件
│   ├── BlowPipe.vue         # 吹管组件
│   ├── SugarBody.vue        # 糖体组件
│   ├── MoldingArea.vue      # 捏制区域组件
│   ├── StatusPanel.vue      # 状态面板组件
│   └── ScorePanel.vue       # 评分面板组件
├── composables/
│   ├── useGameState.ts      # 游戏状态管理
│   ├── useHeating.ts        # 加热逻辑
│   ├── useBlowing.ts        # 吹气逻辑
│   ├── useMolding.ts        # 捏制逻辑
│   └── useScoring.ts        # 评分逻辑
├── types/
│   └── game.ts              # 类型定义
├── utils/
│   └── animation.ts         # 动画工具函数
├── App.vue
├── main.ts
└── style.css
```

## 4. 类型定义
```typescript
// 游戏阶段
type GamePhase = 'idle' | 'heating' | 'collecting' | 'blowing' | 'molding' | 'cooling' | 'scoring'

// 糖稀状态
interface SugarState {
  temperature: number      // 温度 0-100
  amount: number           // 糖量 0-100
  size: number             // 糖体大小 0-100
  hardness: number         // 硬度 0-100
  shape: Point[]           // 糖体形状轮廓点
}

// 评分结果
interface ScoreResult {
  shapeScore: number       // 造型分
  sizeScore: number        // 大小分
  temperatureScore: number // 温度控制分
  speedScore: number       // 速度分
  totalScore: number       // 总分
  stars: number            // 星级 1-5
}

// 造型模板
interface ShapeTemplate {
  name: string
  points: Point[]
  difficulty: number
}
```

## 5. 游戏状态流转
```mermaid
stateDiagram-v2
    [*] --> idle: 游戏开始
    idle --> heating: 点击加热
    heating --> collecting: 温度合适+点击取糖
    collecting --> blowing: 取糖完成
    blowing --> molding: 大小合适+点击定型
    molding --> cooling: 时间到
    cooling --> scoring: 冷却完成
    scoring --> idle: 重新开始
```

## 6. 核心数据流向
1. 用户操作 → 组件事件 → composable逻辑 → 更新响应式状态 → 视图自动更新
2. 动画帧循环 → 更新糖体属性 → 触发CSS变量变化 → 视觉效果更新
3. 捏制操作 → Canvas绘制 → 形状点收集 → 评分算法计算匹配度
