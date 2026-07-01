<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { Wind, Minus, Plus, Gauge } from 'lucide-vue-next';
import type { CandyShape } from '../types/game';

interface Props {
  hasSugarOnPipe: boolean;
  canBlow: boolean;
  candy: CandyShape;
  blowCount: number;
  maxBlows: number;
  blowProgress: number;
  sugarColor: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  blow: [power: number];
}>();

const blowPower = ref(50);
const isBlowing = ref(false);
const showAirFlow = ref(false);

const candyScale = computed(() => {
  const baseSize = Math.max(props.candy.width, props.candy.height, 20);
  return Math.min(1.5, 0.5 + baseSize / 100);
});

const candyDeform = computed(() => {
  return props.candy.irregularity / 30;
});

const blowPowerLabel = computed(() => {
  if (blowPower.value < 30) return { text: '轻柔', color: 'text-blue-500' };
  if (blowPower.value < 70) return { text: '适中', color: 'text-green-500' };
  return { text: '强劲', color: 'text-red-500' };
});

function adjustPower(delta: number) {
  blowPower.value = Math.max(10, Math.min(100, blowPower.value + delta));
}

function doBlow() {
  if (!props.canBlow || isBlowing.value) return;

  isBlowing.value = true;
  showAirFlow.value = true;

  emit('blow', blowPower.value);

  setTimeout(() => {
    isBlowing.value = false;
  }, 300);

  setTimeout(() => {
    showAirFlow.value = false;
  }, 800);
}

watch(() => props.hasSugarOnPipe, (val) => {
  if (val) {
    blowPower.value = 50;
  }
});
</script>

<template>
  <div class="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200 shadow-lg">
    <h3 class="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
      <Wind class="w-5 h-5 text-blue-600" />
      吹气膨胀
    </h3>

    <div class="relative h-64 mb-6 bg-gradient-to-b from-sky-100 to-sky-200 rounded-xl overflow-hidden">
      <div class="absolute inset-0 opacity-30">
        <div v-for="i in 20" :key="i" class="absolute w-1 h-1 bg-white rounded-full"
          :style="{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${2 + Math.random() * 3}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`
          }"
        />
      </div>

      <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-40 bg-gradient-to-t from-gray-600 to-gray-400 rounded-t-full z-10">
        <div class="absolute top-0 left-1/2 transform -translate-x-1/2 w-10 h-4 bg-gray-700 rounded-full -mt-1" />
      </div>

      <div
        v-if="hasSugarOnPipe"
        class="absolute bottom-36 left-1/2 transform -translate-x-1/2 transition-all duration-500 ease-out z-20"
        :class="{ 'animate-bounce': isBlowing }"
        :style="{ transform: `translateX(-50%) scale(${candyScale})` }"
      >
        <div
          class="relative rounded-full transition-all duration-300"
          :style="{
            width: `${Math.max(40, candy.width * 1.5)}px`,
            height: `${Math.max(40, candy.height * 1.5)}px`,
            background: `radial-gradient(ellipse at 30% 30%, ${sugarColor}, ${sugarColor}cc)`,
            boxShadow: `inset -10px -10px 30px rgba(0,0,0,0.2), inset 10px 10px 30px rgba(255,255,255,0.4), 0 10px 30px rgba(0,0,0,0.2)`,
            borderRadius: `${50 - candyDeform * 20}% ${50 + candyDeform * 15}% ${50 - candyDeform * 10}% ${50 + candyDeform * 20}% / ${50 + candyDeform * 10}% ${50 - candyDeform * 15}% ${50 + candyDeform * 20}% ${50 - candyDeform * 10}%`
          }"
        >
          <div class="absolute top-4 left-4 w-4 h-4 bg-white/60 rounded-full blur-sm" />
          <div class="absolute top-6 left-8 w-2 h-2 bg-white/40 rounded-full" />
        </div>
      </div>

      <div
        v-if="showAirFlow"
        class="absolute bottom-40 left-1/2 transform -translate-x-1/2 z-30"
      >
        <div v-for="i in 5" :key="i" class="absolute airflow-particle"
          :style="{
            left: `${(i - 3) * 15}px`,
            animationDelay: `${i * 0.1}s`
          }"
        />
      </div>

      <div
        v-if="!hasSugarOnPipe"
        class="absolute inset-0 flex items-center justify-center"
      >
        <p class="text-gray-500 text-lg font-medium">请先从锅中取糖</p>
      </div>
    </div>

    <div class="space-y-4">
      <div class="bg-white/60 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="font-medium text-gray-700">吹气进度</span>
          <span class="text-lg font-bold text-blue-600">
            {{ blowCount }} / {{ maxBlows }}
          </span>
        </div>
        <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            class="h-full bg-gradient-to-r from-blue-400 to-cyan-500 transition-all duration-500 rounded-full"
            :style="{ width: `${blowProgress}%` }"
          />
        </div>
      </div>

      <div class="bg-white/60 rounded-xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <Gauge class="w-5 h-5 text-purple-500" />
            <span class="font-medium text-gray-700">吹气力度</span>
          </div>
          <span class="text-lg font-bold" :class="blowPowerLabel.color">
            {{ blowPowerLabel.text }} ({{ blowPower }}%)
          </span>
        </div>

        <div class="flex items-center gap-4">
          <button
            class="w-12 h-12 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
            :disabled="!canBlow"
            @click="adjustPower(-10)"
          >
            <Minus class="w-6 h-6 text-gray-600" />
          </button>

          <div class="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full transition-all duration-200 rounded-full"
              :style="{
                width: `${blowPower}%`,
                background: `linear-gradient(to right, #3b82f6, #8b5cf6, #ef4444)`
              }"
            />
          </div>

          <button
            class="w-12 h-12 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
            :disabled="!canBlow"
            @click="adjustPower(10)"
          >
            <Plus class="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div class="flex justify-between text-xs text-gray-500 mt-1 px-14">
          <span>轻柔</span>
          <span>适中</span>
          <span>强劲</span>
        </div>
      </div>

      <button
        class="w-full py-4 rounded-xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-2"
        :class="canBlow && !isBlowing
          ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-200 transform hover:scale-[1.02] active:scale-[0.98]'
          : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
        :disabled="!canBlow || isBlowing"
        @click="doBlow"
      >
        <Wind class="w-6 h-6" :class="{ 'animate-pulse': isBlowing }" />
        {{ isBlowing ? '吹气中...' : blowCount >= maxBlows ? '吹气完成' : '吹气！' }}
      </button>

      <p class="text-xs text-center text-gray-500">
        {{ blowCount >= maxBlows ? '吹气已完成，进入捏制造型阶段' : '提示：轻柔吹气让糖体更均匀，强劲吹气更快膨胀' }}
      </p>
    </div>
  </div>
</template>

<style scoped>
@keyframes float {
  0%, 100% {
    transform: translateY(0) translateX(0);
    opacity: 0.3;
  }
  50% {
    transform: translateY(-20px) translateX(10px);
    opacity: 0.6;
  }
}

.airflow-particle {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  animation: airflow 0.8s ease-out forwards;
}

@keyframes airflow {
  0% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateY(-60px) scale(0.3);
    opacity: 0;
  }
}
</style>
