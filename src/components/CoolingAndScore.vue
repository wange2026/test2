<script setup lang="ts">
import { computed } from 'vue';
import { Snowflake, Star, RotateCcw, Trophy, Target, Ruler, Layers, Sparkles, Palette } from 'lucide-vue-next';
import type { CandyShape, TargetShape, ScoreBreakdown, CandyPart } from '../types/game';
import { PART_COLORS } from '../types/game';

interface Props {
  candy: CandyShape;
  targetShape: TargetShape | null;
  coolProgress: number;
  score: ScoreBreakdown | null;
  sugarColor: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  reset: [];
}>();

const gradeColor = computed(() => {
  if (!props.score) return 'text-gray-500';
  const grade = props.score.grade;
  if (grade.startsWith('S')) return 'text-yellow-500';
  if (grade.startsWith('A')) return 'text-green-500';
  if (grade.startsWith('B')) return 'text-blue-500';
  if (grade.startsWith('C')) return 'text-purple-500';
  if (grade === 'D') return 'text-orange-500';
  return 'text-red-500';
});

const gradeBg = computed(() => {
  if (!props.score) return 'from-gray-100 to-gray-200';
  const grade = props.score.grade;
  if (grade.startsWith('S')) return 'from-yellow-100 to-amber-200';
  if (grade.startsWith('A')) return 'from-green-100 to-emerald-200';
  if (grade.startsWith('B')) return 'from-blue-100 to-cyan-200';
  if (grade.startsWith('C')) return 'from-purple-100 to-pink-200';
  if (grade === 'D') return 'from-orange-100 to-amber-200';
  return 'from-red-100 to-rose-200';
});

const scoreItems = computed(() => {
  if (!props.score) return [];
  return [
    { name: '造型准确度', value: props.score.shapeAccuracy, icon: Target, color: 'text-red-500', bg: 'bg-red-500' },
    { name: '尺寸比例', value: props.score.sizeProportion, icon: Ruler, color: 'text-blue-500', bg: 'bg-blue-500' },
    { name: '部位完整性', value: props.score.partsCompleteness, icon: Layers, color: 'text-green-500', bg: 'bg-green-500' },
    { name: '表面光滑度', value: props.score.surfaceSmoothness, icon: Sparkles, color: 'text-purple-500', bg: 'bg-purple-500' },
    { name: '色泽品质', value: props.score.colorQuality, icon: Palette, color: 'text-amber-500', bg: 'bg-amber-500' }
  ];
});

function getPartStyle(part: CandyPart) {
  return {
    left: `${part.x}%`,
    top: `${part.y}%`,
    width: `${part.width}%`,
    height: `${part.height}%`,
    backgroundColor: PART_COLORS[part.type],
    border: '1px solid rgba(0,0,0,0.2)',
    borderRadius: part.type === 'head' ? '50%'
      : part.type === 'ear' ? '50% 50% 50% 50% / 60% 60% 40% 40%'
      : part.type === 'tail' ? '50% 50% 50% 50% / 30% 70% 70% 30%'
      : part.type === 'nose' ? '50%'
      : '30%'
  };
}
</script>

<template>
  <div class="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-6 border border-cyan-200 shadow-lg">
    <h3 class="text-lg font-bold text-cyan-800 mb-4 flex items-center gap-2">
      <Snowflake class="w-5 h-5 text-cyan-600" />
      {{ score ? '作品评分' : '冷却定型' }}
    </h3>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="relative">
        <div
          class="relative h-80 bg-gradient-to-b from-cyan-100 to-blue-100 rounded-xl overflow-hidden"
        >
          <div v-if="coolProgress < 100" class="absolute inset-0">
            <div v-for="i in 30" :key="i" class="absolute snowflake"
              :style="{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }"
            />
          </div>

          <div class="absolute inset-0 flex items-center justify-center">
            <div class="relative" :style="{ width: '80%', height: '80%' }">
              <div
                class="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
                :style="{
                  width: `${Math.max(40, candy.width * 0.9)}%`,
                  height: `${Math.max(40, candy.height * 0.9)}%`,
                  background: `radial-gradient(ellipse at 30% 30%, ${sugarColor}, ${sugarColor}dd)`,
                  opacity: 0.3,
                  filter: coolProgress >= 100 ? 'brightness(0.9)' : 'brightness(1.1)'
                }"
              />

              <div
                v-for="(part, index) in candy.parts"
                :key="index"
                class="absolute transition-all duration-500 flex items-center justify-center text-xs font-bold text-gray-700 shadow-md"
                :style="{
                  ...getPartStyle(part),
                  filter: coolProgress >= 100 ? 'brightness(0.95) saturate(0.9)' : 'brightness(1.05) saturate(1.1)'
                }"
              >
                <span class="truncate px-1">{{ part.name }}</span>
              </div>
            </div>
          </div>

          <div
            v-if="coolProgress < 100"
            class="absolute inset-0 pointer-events-none"
            :style="{
              background: `linear-gradient(to top, rgba(255,255,255,${coolProgress / 200}) 0%, transparent ${coolProgress}%)`
            }"
          />

          <div
            v-if="coolProgress >= 100"
            class="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent pointer-events-none"
          />
        </div>

        <div v-if="coolProgress < 100" class="mt-4 bg-white/60 rounded-xl p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="font-medium text-gray-700">冷却进度</span>
            <span class="text-lg font-bold text-cyan-600">
              {{ coolProgress.toFixed(0) }}%
            </span>
          </div>
          <div class="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-200 rounded-full"
              :style="{ width: `${coolProgress}%` }"
            />
          </div>
          <p class="text-xs text-gray-500 mt-2 text-center">
            糖人正在冷却定型中，请稍候...
          </p>
        </div>
      </div>

      <div v-if="score" class="space-y-4">
        <div
          class="bg-gradient-to-br rounded-2xl p-6 text-center"
          :class="gradeBg"
        >
          <div class="flex justify-center mb-2">
            <Trophy class="w-12 h-12" :class="gradeColor" />
          </div>
          <div
            class="text-6xl font-black mb-2"
            :class="gradeColor"
          >
            {{ score.grade }}
          </div>
          <div class="text-3xl font-bold text-gray-800 mb-1">
            {{ score.total }} 分
          </div>
          <div class="flex items-center justify-center gap-1 mb-3">
            <Star
              v-for="i in 5"
              :key="i"
              class="w-6 h-6"
              :class="i <= Math.ceil(score.total / 20) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'"
            />
          </div>
          <p v-if="targetShape" class="text-gray-600">
            造型：{{ targetShape.icon }} {{ targetShape.name }}
          </p>
        </div>

        <div class="bg-white/60 rounded-xl p-4 space-y-3">
          <h4 class="font-bold text-gray-700 mb-3">评分详情</h4>
          <div
            v-for="item in scoreItems"
            :key="item.name"
            class="space-y-1"
          >
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-sm text-gray-600">
                <component :is="item.icon" class="w-4 h-4" :class="item.color" />
                {{ item.name }}
              </span>
              <span class="font-bold" :class="item.color">
                {{ item.value }}
              </span>
            </div>
            <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                class="h-full transition-all duration-1000 rounded-full"
                :class="item.bg"
                :style="{ width: `${item.value}%` }"
              />
            </div>
          </div>
        </div>

        <div class="bg-white/60 rounded-xl p-4">
          <h4 class="font-bold text-gray-700 mb-2">评价</h4>
          <p class="text-gray-600 text-sm">
            <span v-if="score.total >= 90">太棒了！你的吹糖人技艺简直是大师级别！造型完美，比例精准，色泽诱人！</span>
            <span v-else-if="score.total >= 80">非常出色！你的作品非常优秀，只需要在细节上再打磨一下就完美了！</span>
            <span v-else-if="score.total >= 70">做得不错！继续练习，你会越来越好的！注意控制温度和吹气力度。</span>
            <span v-else-if="score.total >= 60">还可以，基本造型出来了。多加练习，注意各部位的比例和位置。</span>
            <span v-else>加油！多尝试几次，注意观察目标造型的特点，掌握好温度和时机。</span>
          </p>
        </div>

        <button
          class="w-full py-4 rounded-xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-orange-200 transform hover:scale-[1.02] active:scale-[0.98]"
          @click="emit('reset')"
        >
          <RotateCcw class="w-5 h-5" />
          再来一次
        </button>
      </div>

      <div v-else class="flex items-center justify-center">
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-100 flex items-center justify-center animate-pulse">
            <Snowflake class="w-8 h-8 text-cyan-500 animate-spin" style="animation-duration: 3s;" />
          </div>
          <p class="text-gray-600 text-lg">正在冷却定型...</p>
          <p class="text-gray-400 text-sm mt-1">请耐心等待糖人冷却</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.snowflake {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  position: absolute;
  top: -10px;
  animation: fall linear infinite;
  box-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
}

@keyframes fall {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(320px) rotate(360deg);
    opacity: 0.3;
  }
}
</style>
