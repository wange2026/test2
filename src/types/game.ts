export type GamePhase = 'idle' | 'heating' | 'dip' | 'blow' | 'mold' | 'cooling' | 'complete'

export interface SugarState {
  temperature: number
  viscosity: number
  color: string
}

export interface CandyShape {
  width: number
  height: number
  depth: number
  irregularity: number
  parts: CandyPart[]
}

export interface CandyPart {
  name: string
  x: number
  y: number
  width: number
  height: number
  type: 'head' | 'body' | 'arm' | 'leg' | 'tail' | 'ear' | 'nose' | 'other'
}

export interface TargetShape {
  name: string
  description: string
  idealWidth: number
  idealHeight: number
  idealDepth: number
  requiredParts: { type: CandyPart['type']; name: string; min: number; max: number }[]
  icon: string
}

export interface ScoreBreakdown {
  shapeAccuracy: number
  sizeProportion: number
  partsCompleteness: number
  surfaceSmoothness: number
  colorQuality: number
  total: number
  grade: string
}

export interface GameState {
  phase: GamePhase
  sugar: SugarState
  candy: CandyShape
  targetShape: TargetShape | null
  blowProgress: number
  moldProgress: number
  coolProgress: number
  isHeating: boolean
  hasSugarOnPipe: boolean
  score: ScoreBreakdown | null
  moldActions: number
  maxMoldActions: number
  blowPower: number
  blowCount: number
  maxBlows: number
}

export const TARGET_SHAPES: TargetShape[] = [
  {
    name: '小兔子',
    description: '可爱的长耳朵兔子',
    icon: '🐰',
    idealWidth: 60,
    idealHeight: 80,
    idealDepth: 50,
    requiredParts: [
      { type: 'head', name: '头部', min: 1, max: 1 },
      { type: 'body', name: '身体', min: 1, max: 1 },
      { type: 'ear', name: '耳朵', min: 2, max: 2 },
      { type: 'arm', name: '前爪', min: 2, max: 2 },
      { type: 'leg', name: '后腿', min: 2, max: 2 },
      { type: 'tail', name: '尾巴', min: 1, max: 1 }
    ]
  },
  {
    name: '小老虎',
    description: '威武的森林之王',
    icon: '🐯',
    idealWidth: 70,
    idealHeight: 75,
    idealDepth: 55,
    requiredParts: [
      { type: 'head', name: '头部', min: 1, max: 1 },
      { type: 'body', name: '身体', min: 1, max: 1 },
      { type: 'ear', name: '耳朵', min: 2, max: 2 },
      { type: 'arm', name: '前爪', min: 2, max: 2 },
      { type: 'leg', name: '后腿', min: 2, max: 2 },
      { type: 'tail', name: '尾巴', min: 1, max: 1 },
      { type: 'nose', name: '鼻子', min: 1, max: 1 }
    ]
  },
  {
    name: '小猪',
    description: '圆滚滚的可爱小猪',
    icon: '🐷',
    idealWidth: 65,
    idealHeight: 60,
    idealDepth: 55,
    requiredParts: [
      { type: 'head', name: '头部', min: 1, max: 1 },
      { type: 'body', name: '身体', min: 1, max: 1 },
      { type: 'ear', name: '耳朵', min: 2, max: 2 },
      { type: 'arm', name: '前腿', min: 2, max: 2 },
      { type: 'leg', name: '后腿', min: 2, max: 2 },
      { type: 'nose', name: '鼻子', min: 1, max: 1 },
      { type: 'tail', name: '尾巴', min: 1, max: 1 }
    ]
  },
  {
    name: '小老鼠',
    description: '机灵的小老鼠',
    icon: '🐭',
    idealWidth: 50,
    idealHeight: 55,
    idealDepth: 40,
    requiredParts: [
      { type: 'head', name: '头部', min: 1, max: 1 },
      { type: 'body', name: '身体', min: 1, max: 1 },
      { type: 'ear', name: '耳朵', min: 2, max: 2 },
      { type: 'arm', name: '前爪', min: 2, max: 2 },
      { type: 'leg', name: '后腿', min: 2, max: 2 },
      { type: 'tail', name: '尾巴', min: 1, max: 1 },
      { type: 'nose', name: '鼻子', min: 1, max: 1 }
    ]
  }
]

export const PART_COLORS: Record<CandyPart['type'], string> = {
  head: '#FFE4B5',
  body: '#FFDAB9',
  arm: '#FFE4C4',
  leg: '#FFE4C4',
  tail: '#F5DEB3',
  ear: '#FFEFD5',
  nose: '#CD853F',
  other: '#DEB887'
}
