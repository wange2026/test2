<script setup lang="ts">
import { computed } from 'vue';
import { Flame, ThermometerSun, Droplets } from 'lucide-vue-next';
import type { SugarState } from '../types/game';

interface Props {
  sugar: SugarState;
  isHeating: boolean;
  canDip: boolean;
  temperatureStatus: { text: string; color: string };
}

const props = defineProps<Props>();
const emit = defineEmits<{
  toggleHeating: [];
  dip: [];
}>();

const sugarLevel = computed(() => {
  const temp = props.sugar.temperature;
  if (temp < 80) return 20;
  if (temp < 100) return 35;
  if (temp < 140) return 50;
  if (temp < 180) return 65;
  return 80;
});

const bubbleAnimation = computed(() => {
  const temp = props.sugar.temperature;
  if (temp < 100) return 'none';
  if (temp < 140) return 'slow';
  if (temp < 180) return 'medium';
  return 'fast';
});

const potGlow = computed(() => {
  const temp = props.sugar.temperature;
  if (temp < 100) return 'rgba(255,255,255,0.2)';
  if (temp < 140) return 'rgba(255,200,100,0.4)';
  if (temp < 180) return 'rgba(255,150,50,0.6)';
  return 'rgba(255,100,0,0.8)';
});
</script>

<template>
  <div class="relative">
    <div class="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200 shadow-lg">
      <h3 class="text-lg font-bold text-amber-800 mb-4 flex items-center gap-2">
        <Droplets class="w-5 h-5 text-amber-600" />
        糖稀锅
      </h3>

      <div class="relative flex justify-center mb-6">
        <div class="relative">
          <div
            class="w-48 h-32 rounded-b-[100px] bg-gradient-to-b from-gray-600 to-gray-800 relative overflow-hidden border-4 border-gray-700"
            :style="{ boxShadow: `0 0 30px ${potGlow}, inset 0 -10px 30px rgba(0,0,0,0.3)` }"
          >
            <div
              class="absolute bottom-0 left-0 right-0 transition-all duration-300 rounded-b-[100px]"
              :style="{
                height: `${sugarLevel}%`,
                background: `linear-gradient(to top, ${sugar.color}, ${sugar.color}dd)`,
                boxShadow: `inset 0 5px 15px rgba(255,255,255,0.3)`
              }"
            >
              <div
                v-if="bubbleAnimation !== 'none'"
                class="absolute inset-0 overflow-hidden rounded-b-[100px]"
              >
                <div
                  v-for="i in 8"
                  :key="i"
                  class="absolute rounded-full bg-white/40 bubble"
                  :class="`bubble-${bubbleAnimation}`"
                  :style="{
                    width: `${8 + Math.random() * 8}px`,
                    height: `${8 + Math.random() * 8}px`,
                    left: `${10 + i * 10 + Math.random() * 5}%`,
                    bottom: `${10 + Math.random() * 30}%`,
                    animationDelay: `${i * 0.2}s`,
                    animationDuration: `${1 + Math.random()}s`
                  }"
                />
              </div>
            </div>

            <div
              v-if="isHeating"
              class="absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex gap-1"
            >
              <div
                v-for="i in 5"
                :key="i"
                class="flame"
                :style="{
                  animationDelay: `${i * 0.1}s`,
                  height: `${20 + Math.random() * 15}px`
                }"
              />
            </div>
          </div>

          <div class="absolute -top-3 -left-2 w-6 h-6 rounded-full bg-gray-600 border-2 border-gray-700" />
          <div class="absolute -top-3 -right-2 w-6 h-6 rounded-full bg-gray-600 border-2 border-gray-700" />
        </div>
      </div>

      <div class="space-y-4">
        <div class="bg-white/60 rounded-xl p-4">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <ThermometerSun class="w-5 h-5 text-red-500" />
              <span class="font-medium text-gray-700">温度</span>
            </div>
            <span class="text-2xl font-bold" :class="temperatureStatus.color">
              {{ sugar.temperature.toFixed(0) }}°C
            </span>
          </div>

          <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full transition-all duration-200 rounded-full"
              :style="{
                width: `${Math.min(100, (sugar.temperature / 250) * 100)}%`,
                background: sugar.temperature <= 160
                  ? `linear-gradient(to right, #3b82f6, #22c55e, #eab308)`
                  : `linear-gradient(to right, #eab308, #f97316, #ef4444)`
              }"
            />
          </div>

          <div class="flex justify-between text-xs text-gray-500 mt-1">
            <span>25°C</span>
            <span class="text-green-600 font-medium">100-160°C 最佳</span>
            <span>250°C</span>
          </div>

          <p class="text-sm mt-2 text-center" :class="temperatureStatus.color">
            {{ temperatureStatus.text }}
          </p>
        </div>

        <div class="bg-white/60 rounded-xl p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="font-medium text-gray-700">粘稠度</span>
            <span class="text-lg font-bold text-amber-600">
              {{ sugar.viscosity.toFixed(0) }}
            </span>
          </div>
          <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-200 rounded-full"
              :style="{ width: `${sugar.viscosity}%` }"
            />
          </div>
        </div>

        <div class="flex gap-3">
          <button
            class="flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2"
            :class="isHeating
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200'
              : 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-200'"
            @click="emit('toggleHeating')"
          >
            <Flame class="w-5 h-5" :class="{ 'animate-pulse': isHeating }" />
            {{ isHeating ? '停止加热' : '开始加热' }}
          </button>

          <button
            class="flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2"
            :class="canDip
              ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-200 transform hover:scale-105'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
            :disabled="!canDip"
            @click="emit('dip')"
          >
            <Droplets class="w-5 h-5" />
            取糖
          </button>
        </div>

        <p v-if="!canDip && sugar.temperature > 0" class="text-xs text-center text-gray-500">
          {{ sugar.temperature < 100 ? '请先加热到100°C以上' : sugar.temperature > 160 ? '温度太高了，请等待冷却' : '已取糖，请进行下一步' }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bubble {
  animation: rise 1.5s ease-in-out infinite;
}

.bubble-slow {
  animation-duration: 3s;
}

.bubble-medium {
  animation-duration: 1.5s;
}

.bubble-fast {
  animation-duration: 0.8s;
}

@keyframes rise {
  0% {
    transform: translateY(0) scale(1);
    opacity: 0.6;
  }
  100% {
    transform: translateY(-60px) scale(0.5);
    opacity: 0;
  }
}

.flame {
  width: 12px;
  background: linear-gradient(to top, #ff6b00, #ffcc00, transparent);
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  animation: flicker 0.3s ease-in-out infinite alternate;
}

@keyframes flicker {
  0% {
    transform: scaleY(1) scaleX(1);
    opacity: 1;
  }
  100% {
    transform: scaleY(1.2) scaleX(0.9);
    opacity: 0.8;
  }
}
</style>
