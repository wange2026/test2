<script setup lang="ts">
import { ref, computed } from 'vue';
import { Hand, Trash2, Check, AlertCircle } from 'lucide-vue-next';
import type { CandyShape, CandyPart, TargetShape } from '../types/game';
import { PART_COLORS } from '../types/game';

interface Props {
  candy: CandyShape;
  targetShape: TargetShape | null;
  canMold: boolean;
  canCool: boolean;
  moldActions: number;
  maxMoldActions: number;
  moldProgress: number;
  sugarColor: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  moldPart: [partType: CandyPart['type'], x: number, y: number, width: number, height: number];
  removePart: [index: number];
  startCooling: [];
}>();

const selectedPartType = ref<CandyPart['type']>('head');
const selectedPartSize = ref(30);
const hoveredPartIndex = ref<number | null>(null);

const partTypes: { type: CandyPart['type']; name: string; icon: string }[] = [
  { type: 'head', name: '头部', icon: '⭕' },
  { type: 'body', name: '身体', icon: '🟠' },
  { type: 'ear', name: '耳朵', icon: '👂' },
  { type: 'arm', name: '前爪', icon: '💪' },
  { type: 'leg', name: '后腿', icon: '🦵' },
  { type: 'tail', name: '尾巴', icon: '🌀' },
  { type: 'nose', name: '鼻子', icon: '👃' },
  { type: 'other', name: '装饰', icon: '✨' }
];

const requiredPartsStatus = computed(() => {
  if (!props.targetShape) return [];
  return props.targetShape.requiredParts.map(req => {
    const existing = props.candy.parts.filter(p => p.type === req.type).length;
    return {
      ...req,
      current: existing,
      status: existing >= req.min && existing <= req.max ? 'complete' : existing > 0 ? 'partial' : 'missing'
    };
  });
});

const remainingActions = computed(() => props.maxMoldActions - props.moldActions);

function getPartCount(type: CandyPart['type']): number {
  return props.candy.parts.filter(p => p.type === type).length;
}

function canAddPart(type: CandyPart['type']): boolean {
  if (!props.canMold) return false;
  if (remainingActions.value <= 0) return false;
  const req = props.targetShape?.requiredParts.find(p => p.type === type);
  if (req) {
    const existing = getPartCount(type);
    return existing < req.max;
  }
  return true;
}

function onCanvasClick(e: MouseEvent) {
  if (!props.canMold || !canAddPart(selectedPartType.value)) return;

  const canvas = e.currentTarget as HTMLElement;
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;

  const width = selectedPartSize.value;
  const height = selectedPartSize.value * (selectedPartType.value === 'tail' ? 1.5 : selectedPartType.value === 'ear' ? 1.3 : 1);

  emit('moldPart', selectedPartType.value, x - width / 2, y - height / 2, width, height);
}

function getPartStyle(part: CandyPart) {
  return {
    left: `${part.x}%`,
    top: `${part.y}%`,
    width: `${part.width}%`,
    height: `${part.height}%`,
    backgroundColor: PART_COLORS[part.type],
    border: hoveredPartIndex.value === props.candy.parts.indexOf(part)
      ? '2px solid #ef4444'
      : '1px solid rgba(0,0,0,0.2)',
    borderRadius: part.type === 'head' ? '50%'
      : part.type === 'ear' ? '50% 50% 50% 50% / 60% 60% 40% 40%'
      : part.type === 'tail' ? '50% 50% 50% 50% / 30% 70% 70% 30%'
      : part.type === 'nose' ? '50%'
      : '30%'
  };
}
</script>

<template>
  <div class="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 shadow-lg">
    <h3 class="text-lg font-bold text-purple-800 mb-4 flex items-center gap-2">
      <Hand class="w-5 h-5 text-purple-600" />
      捏制造型
    </h3>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <div
        class="relative h-80 bg-gradient-to-b from-purple-100 to-pink-100 rounded-xl overflow-hidden cursor-crosshair"
        @click="onCanvasClick"
      >
        <div class="absolute inset-0 opacity-20">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="10%" height="10%" patternUnits="userSpaceOnUse">
                <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#9ca3af" stroke-width="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div
          class="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 transition-all duration-500"
          :style="{
            width: `${Math.max(30, candy.width * 0.8)}%`,
            height: `${Math.max(30, candy.height * 0.8)}%`,
            background: `radial-gradient(ellipse at 30% 30%, ${sugarColor}, ${sugarColor}88)`,
            filter: 'blur(2px)'
          }"
        />

        <div
          v-for="(part, index) in candy.parts"
          :key="index"
          class="absolute transition-all duration-200 cursor-pointer hover:z-10 flex items-center justify-center text-xs font-bold text-gray-700 shadow-md"
          :style="getPartStyle(part)"
          @mouseenter="hoveredPartIndex = index"
          @mouseleave="hoveredPartIndex = null"
          @click.stop="canMold && emit('removePart', index)"
        >
          <span class="truncate px-1">{{ part.name }}</span>
          <Trash2
            v-if="hoveredPartIndex === index && canMold"
            class="absolute -top-2 -right-2 w-4 h-4 text-red-500 bg-white rounded-full p-0.5 shadow"
          />
        </div>

        <div
          v-if="!canMold && candy.parts.length === 0"
          class="absolute inset-0 flex items-center justify-center"
        >
          <p class="text-gray-500 text-lg font-medium">请先完成吹气阶段</p>
        </div>

        <div
          v-if="canMold"
          class="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded text-center"
        >
          点击画布添加「{{ partTypes.find(p => p.type === selectedPartType)?.name }}」，点击已添加的部位可删除
        </div>
      </div>

      <div class="space-y-4">
        <div class="bg-white/60 rounded-xl p-4">
          <h4 class="font-bold text-gray-700 mb-2">目标造型</h4>
          <div v-if="targetShape" class="flex items-center gap-3 mb-3">
            <span class="text-4xl">{{ targetShape.icon }}</span>
            <div>
              <p class="font-bold text-lg">{{ targetShape.name }}</p>
              <p class="text-sm text-gray-500">{{ targetShape.description }}</p>
            </div>
          </div>

          <div class="space-y-1">
            <div
              v-for="req in requiredPartsStatus"
              :key="req.type"
              class="flex items-center justify-between text-sm"
            >
              <span class="flex items-center gap-1">
                <Check
                  v-if="req.status === 'complete'"
                  class="w-4 h-4 text-green-500"
                />
                <AlertCircle
                  v-else-if="req.status === 'partial'"
                  class="w-4 h-4 text-yellow-500"
                />
                <span v-else class="w-4 h-4 text-gray-300">•</span>
                {{ req.name }}
              </span>
              <span
                :class="{
                  'text-green-600 font-bold': req.status === 'complete',
                  'text-yellow-600': req.status === 'partial',
                  'text-gray-400': req.status === 'missing'
                }"
              >
                {{ req.current }} / {{ req.min }}
              </span>
            </div>
          </div>
        </div>

        <div class="bg-white/60 rounded-xl p-4">
          <h4 class="font-bold text-gray-700 mb-2">选择部位</h4>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="pt in partTypes"
              :key="pt.type"
              class="p-2 rounded-lg text-center transition-all duration-200 text-sm"
              :class="{
                'bg-purple-500 text-white shadow-lg': selectedPartType === pt.type,
                'bg-gray-100 hover:bg-gray-200': selectedPartType !== pt.type && canAddPart(pt.type),
                'bg-gray-200 text-gray-400 cursor-not-allowed': !canAddPart(pt.type)
              }"
              :disabled="!canAddPart(pt.type)"
              @click="selectedPartType = pt.type"
            >
              <div class="text-xl">{{ pt.icon }}</div>
              <div class="text-xs mt-1">{{ pt.name }}</div>
            </button>
          </div>
        </div>

        <div class="bg-white/60 rounded-xl p-4">
          <h4 class="font-bold text-gray-700 mb-2">部位大小</h4>
          <div class="flex items-center gap-4">
            <input
              type="range"
              v-model="selectedPartSize"
              min="15"
              max="50"
              class="flex-1 accent-purple-500"
              :disabled="!canMold"
            />
            <span class="text-lg font-bold text-purple-600 w-12 text-right">
              {{ selectedPartSize }}%
            </span>
          </div>
        </div>

        <div class="bg-white/60 rounded-xl p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="font-medium text-gray-700">捏制进度</span>
            <span class="text-lg font-bold text-purple-600">
              {{ moldActions }} / {{ maxMoldActions }}
            </span>
          </div>
          <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-purple-400 to-pink-500 transition-all duration-300 rounded-full"
              :style="{ width: `${moldProgress}%` }"
            />
          </div>
          <p class="text-xs text-gray-500 mt-1">
            剩余操作次数: <span class="font-bold" :class="remainingActions <= 3 ? 'text-red-500' : ''">
              {{ remainingActions }}
            </span>
          </p>
        </div>

        <button
          class="w-full py-3 rounded-xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-2"
          :class="canCool
            ? 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-200 transform hover:scale-[1.02]'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
          :disabled="!canCool"
          @click="emit('startCooling')"
        >
          <Check class="w-5 h-5" />
          完成捏制，开始冷却
        </button>
      </div>
    </div>
  </div>
</template>
