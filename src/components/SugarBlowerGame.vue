<script setup lang="ts">
import { onUnmounted, computed } from 'vue';
import { Play, RotateCcw, Info, ChevronRight, Candy } from 'lucide-vue-next';
import { useGameState } from '../composables/useGameState';
import { TARGET_SHAPES } from '../types/game';
import type { TargetShape, CandyPart } from '../types/game';
import SugarPot from './SugarPot.vue';
import BlowingPipe from './BlowingPipe.vue';
import MoldingStation from './MoldingStation.vue';
import CoolingAndScore from './CoolingAndScore.vue';

const {
  state,
  canStart,
  canDip,
  canBlow,
  canMold,
  canCool,
  temperatureStatus,
  sugarColor,
  selectTargetShape,
  startGame,
  toggleHeating,
  dipPipe,
  blow,
  moldPart,
  removePart,
  startCooling,
  resetGame,
  cleanup
} = useGameState();

const phaseInfo = computed(() => {
  const phases = [
    { key: 'idle', name: '准备', step: 0 },
    { key: 'heating', name: '加热糖稀', step: 1 },
    { key: 'dip', name: '取糖', step: 2 },
    { key: 'blow', name: '吹气膨胀', step: 3 },
    { key: 'mold', name: '捏制造型', step: 4 },
    { key: 'cooling', name: '冷却定型', step: 5 },
    { key: 'complete', name: '完成', step: 6 }
  ];
  return phases.find(p => p.key === state.phase) || phases[0];
});

const phaseSteps = [
  { key: 'heating', name: '加热', icon: '🔥' },
  { key: 'dip', name: '取糖', icon: '🥄' },
  { key: 'blow', name: '吹气', icon: '💨' },
  { key: 'mold', name: '捏制', icon: '✋' },
  { key: 'cooling', name: '冷却', icon: '❄️' }
];

function isStepCompleted(stepKey: string): boolean {
  const phaseOrder = ['idle', 'heating', 'dip', 'blow', 'mold', 'cooling', 'complete'];
  const currentIndex = phaseOrder.indexOf(state.phase);
  const stepIndex = phaseOrder.indexOf(stepKey);
  return stepIndex < currentIndex;
}

function isStepActive(stepKey: string): boolean {
  return state.phase === stepKey;
}

function onSelectShape(shape: TargetShape) {
  selectTargetShape(shape);
}

function handleMoldPart(partType: CandyPart['type'], x: number, y: number, width: number, height: number) {
  moldPart(partType, x, y, width, height);
}

function handleBlow(power: number) {
  blow(power);
}

onUnmounted(() => {
  cleanup();
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
    <header class="bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-xl">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Candy class="w-7 h-7" />
            </div>
            <div>
              <h1 class="text-2xl font-bold">吹糖人工坊</h1>
              <p class="text-amber-100 text-sm">传统技艺 · 匠心制作</p>
            </div>
          </div>

          <button
            v-if="state.phase !== 'idle' && state.phase !== 'cooling'"
            class="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-colors flex items-center gap-2"
            @click="resetGame"
          >
            <RotateCcw class="w-4 h-4" />
            重新开始
          </button>
        </div>

        <div v-if="state.phase !== 'idle'" class="mt-6">
          <div class="flex items-center justify-center gap-1">
            <template v-for="(step, index) in phaseSteps" :key="step.key">
              <div
                class="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300"
                :class="{
                  'bg-white text-amber-600 shadow-lg scale-105': isStepActive(step.key),
                  'bg-green-400 text-white': isStepCompleted(step.key),
                  'bg-white/20 text-white/60': !isStepActive(step.key) && !isStepCompleted(step.key)
                }"
              >
                <span class="text-lg">{{ step.icon }}</span>
                <span class="text-sm font-medium hidden sm:inline">{{ step.name }}</span>
              </div>
              <ChevronRight
                v-if="index < phaseSteps.length - 1"
                class="w-5 h-5 text-white/40"
              />
            </template>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <div v-if="state.phase === 'idle'" class="max-w-4xl mx-auto">
        <div class="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div class="bg-gradient-to-r from-amber-500 to-orange-500 p-8 text-white text-center">
            <div class="w-24 h-24 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Candy class="w-14 h-14" />
            </div>
            <h2 class="text-3xl font-bold mb-2">欢迎来到吹糖人工坊</h2>
            <p class="text-amber-100">体验传统吹糖人技艺，制作属于你的糖人作品</p>
          </div>

          <div class="p-8">
            <div class="bg-amber-50 rounded-2xl p-6 mb-8">
              <h3 class="font-bold text-lg text-amber-800 mb-4 flex items-center gap-2">
                <Info class="w-5 h-5" />
                制作流程
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div class="bg-white rounded-xl p-4 text-center shadow-sm">
                  <div class="text-3xl mb-2">🔥</div>
                  <div class="font-bold text-amber-700">加热糖稀</div>
                  <div class="text-xs text-gray-500 mt-1">控制温度在100-160°C</div>
                </div>
                <div class="bg-white rounded-xl p-4 text-center shadow-sm">
                  <div class="text-3xl mb-2">🥄</div>
                  <div class="font-bold text-amber-700">取糖</div>
                  <div class="text-xs text-gray-500 mt-1">用吹管蘸取适量糖稀</div>
                </div>
                <div class="bg-white rounded-xl p-4 text-center shadow-sm">
                  <div class="text-3xl mb-2">💨</div>
                  <div class="font-bold text-amber-700">吹气膨胀</div>
                  <div class="text-xs text-gray-500 mt-1">控制力度吹制糖体</div>
                </div>
                <div class="bg-white rounded-xl p-4 text-center shadow-sm">
                  <div class="text-3xl mb-2">✋</div>
                  <div class="font-bold text-amber-700">捏制造型</div>
                  <div class="text-xs text-gray-500 mt-1">快速捏出各部位形状</div>
                </div>
                <div class="bg-white rounded-xl p-4 text-center shadow-sm">
                  <div class="text-3xl mb-2">❄️</div>
                  <div class="font-bold text-amber-700">冷却定型</div>
                  <div class="text-xs text-gray-500 mt-1">等待糖人冷却硬化</div>
                </div>
              </div>
            </div>

            <h3 class="font-bold text-lg text-gray-800 mb-4">选择你要制作的造型</h3>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <button
                v-for="shape in TARGET_SHAPES"
                :key="shape.name"
                class="p-6 rounded-2xl border-2 transition-all duration-300 hover:shadow-lg"
                :class="{
                  'border-amber-500 bg-amber-50 shadow-lg scale-105': state.targetShape?.name === shape.name,
                  'border-gray-200 bg-white hover:border-amber-300': state.targetShape?.name !== shape.name
                }"
                @click="onSelectShape(shape)"
              >
                <div class="text-5xl mb-2">{{ shape.icon }}</div>
                <div class="font-bold text-gray-800">{{ shape.name }}</div>
                <div class="text-xs text-gray-500 mt-1">{{ shape.description }}</div>
              </button>
            </div>

            <div class="flex justify-center">
              <button
                class="px-12 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xl font-bold rounded-2xl shadow-lg shadow-orange-200 transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center gap-3"
                :class="{ 'opacity-50 cursor-not-allowed': !canStart }"
                :disabled="!canStart"
                @click="startGame"
              >
                <Play class="w-6 h-6" />
                开始制作
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="state.phase === 'heating' || state.phase === 'dip'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SugarPot
          :sugar="state.sugar"
          :is-heating="state.isHeating"
          :can-dip="canDip"
          :temperature-status="temperatureStatus"
          @toggle-heating="toggleHeating"
          @dip="dipPipe"
        />

        <div class="bg-white rounded-2xl p-6 shadow-lg">
          <h3 class="text-lg font-bold text-gray-800 mb-4">当前任务</h3>
          <div
            v-if="state.targetShape"
            class="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 mb-6"
          >
            <div class="flex items-center gap-4">
              <span class="text-6xl">{{ state.targetShape.icon }}</span>
              <div>
                <p class="text-2xl font-bold text-amber-800">{{ state.targetShape.name }}</p>
                <p class="text-gray-600">{{ state.targetShape.description }}</p>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
              <div class="text-2xl">💡</div>
              <div>
                <p class="font-medium text-blue-800">操作提示</p>
                <p class="text-sm text-blue-600 mt-1">
                  {{ state.sugar.temperature < 100
                    ? '点击「开始加热」按钮，将糖稀加热到100-160°C之间。注意观察温度，不要太热！'
                    : state.sugar.temperature <= 160
                      ? '温度完美！现在点击「取糖」按钮，用吹管蘸取适量糖稀。'
                      : '温度太高了！请等待糖稀冷却到160°C以下再取糖，否则糖体容易断裂。'
                  }}
                </p>
              </div>
            </div>

            <div class="p-4 bg-gray-50 rounded-xl">
              <p class="text-sm text-gray-600">
                <span class="font-medium">温度指南：</span>
                糖稀的最佳温度是100-160°C。温度过低，糖稀太硬无法塑形；温度过高，糖稀会变焦变色，影响成品质量。
              </p>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="state.phase === 'blow'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BlowingPipe
          :has-sugar-on-pipe="state.hasSugarOnPipe"
          :can-blow="canBlow"
          :candy="state.candy"
          :blow-count="state.blowCount"
          :max-blows="state.maxBlows"
          :blow-progress="state.blowProgress"
          :sugar-color="sugarColor"
          @blow="handleBlow"
        />

        <div class="space-y-6">
          <div class="bg-white rounded-2xl p-6 shadow-lg">
            <h3 class="text-lg font-bold text-gray-800 mb-4">当前任务</h3>
            <div
              v-if="state.targetShape"
              class="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 mb-4"
            >
              <div class="flex items-center gap-3">
                <span class="text-4xl">{{ state.targetShape.icon }}</span>
                <div>
                  <p class="font-bold text-blue-800">{{ state.targetShape.name }}</p>
                  <p class="text-sm text-gray-600">{{ state.targetShape.description }}</p>
                </div>
              </div>
            </div>

            <div class="p-4 bg-blue-50 rounded-xl">
              <p class="font-medium text-blue-800 mb-2">🎯 目标尺寸</p>
              <div class="grid grid-cols-3 gap-2 text-center text-sm">
                <div class="bg-white rounded-lg p-2">
                  <div class="text-gray-500">宽度</div>
                  <div class="font-bold text-blue-600">{{ state.targetShape.idealWidth }}</div>
                </div>
                <div class="bg-white rounded-lg p-2">
                  <div class="text-gray-500">高度</div>
                  <div class="font-bold text-blue-600">{{ state.targetShape.idealHeight }}</div>
                </div>
                <div class="bg-white rounded-lg p-2">
                  <div class="text-gray-500">深度</div>
                  <div class="font-bold text-blue-600">{{ state.targetShape.idealDepth }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-6 shadow-lg">
            <h4 class="font-bold text-gray-800 mb-3">💡 操作提示</h4>
            <div class="space-y-3 text-sm text-gray-600">
              <p>• 调整「吹气力度」来控制糖体膨胀速度</p>
              <p>• <span class="text-blue-600 font-medium">轻柔吹气</span>：糖体膨胀慢，形状更均匀</p>
              <p>• <span class="text-red-600 font-medium">强劲吹气</span>：糖体膨胀快，效率更高</p>
              <p>• 注意不要吹太大，否则糖体可能会破！</p>
              <p>• 完成 {{ state.maxBlows }} 次吹气后进入捏制阶段</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="state.phase === 'mold'">
        <MoldingStation
          :candy="state.candy"
          :target-shape="state.targetShape"
          :can-mold="canMold"
          :can-cool="canCool"
          :mold-actions="state.moldActions"
          :max-mold-actions="state.maxMoldActions"
          :mold-progress="state.moldProgress"
          :sugar-color="sugarColor"
          @mold-part="handleMoldPart"
          @remove-part="removePart"
          @start-cooling="startCooling"
        />
      </div>

      <div v-else-if="state.phase === 'cooling' || state.phase === 'complete'">
        <CoolingAndScore
          :candy="state.candy"
          :target-shape="state.targetShape"
          :cool-progress="state.coolProgress"
          :score="state.score"
          :sugar-color="sugarColor"
          @reset="resetGame"
        />
      </div>
    </main>

    <footer class="mt-12 py-8 border-t border-amber-200 bg-white/50">
      <div class="max-w-7xl mx-auto px-4 text-center">
        <p class="text-amber-700 font-medium">🍬 吹糖人工坊 · 传承千年技艺</p>
        <p class="text-sm text-gray-500 mt-2">体验传统手工艺的魅力，制作独一无二的糖人作品</p>
      </div>
    </footer>
  </div>
</template>
