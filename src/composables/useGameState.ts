import { ref, reactive, computed } from 'vue';
import type { GameState, CandyPart, TargetShape, ScoreBreakdown, CandyShape } from '../types/game';
import { TARGET_SHAPES } from '../types/game';
export function useGameState() {
 const initialCandy: CandyShape = {
 width: 0,
 height: 0,
 depth: 0,
 irregularity: 0,
 parts: []
 };
 const state = reactive<GameState>({
 phase: 'idle',
 sugar: {
 temperature: 25,
 viscosity: 100,
 color: '#FFFFFF'
 },
 candy: { ...initialCandy, parts: [] },
 targetShape: null,
 blowProgress: 0,
 moldProgress: 0,
 coolProgress: 0,
 isHeating: false,
 hasSugarOnPipe: false,
 score: null,
 moldActions: 0,
 maxMoldActions: 15,
 blowPower: 0,
 blowCount: 0,
 maxBlows: 8
 });
 const heatingInterval = ref<number | null>(null);
 const coolingInterval = ref<number | null>(null);
 const canStart = computed(() => state.phase === 'idle');
 const canHeat = computed(() => state.phase === 'idle' || state.phase === 'heating');
 const canDip = computed(() => state.phase === 'heating' &&
 state.sugar.temperature >= 100 &&
 state.sugar.temperature <= 160 &&
 !state.hasSugarOnPipe);
 const canBlow = computed(() => state.phase === 'blow' &&
 state.hasSugarOnPipe &&
 state.blowCount < state.maxBlows);
 const canMold = computed(() => state.phase === 'mold' &&
 state.moldActions < state.maxMoldActions);
 const canCool = computed(() => state.phase === 'mold');
 const temperatureStatus = computed(() => {
 const temp = state.sugar.temperature;
 if (temp < 80)
 return { text: '温度过低', color: 'text-blue-500' };
 if (temp < 100)
 return { text: '正在加热...', color: 'text-yellow-500' };
 if (temp <= 160)
 return { text: '温度完美 ✓', color: 'text-green-500' };
 if (temp <= 200)
 return { text: '温度偏高', color: 'text-orange-500' };
 return { text: '温度过高！', color: 'text-red-500' };
 });
 const sugarColor = computed(() => {
 const temp = state.sugar.temperature;
 if (temp < 80)
 return '#FFFFFF';
 if (temp < 100)
 return '#FFF8DC';
 if (temp < 120)
 return '#FFE4B5';
 if (temp < 140)
 return '#FFDAB9';
 if (temp < 160)
 return '#DEB887';
 if (temp < 180)
 return '#D2691E';
 if (temp < 200)
 return '#8B4513';
 return '#4A2511';
 });
 function selectTargetShape(shape: TargetShape) {
 state.targetShape = shape;
 }
 function startGame() {
 if (!state.targetShape) {
 const randomIndex = Math.floor(Math.random() * TARGET_SHAPES.length);
 state.targetShape = TARGET_SHAPES[randomIndex];
 }
 state.phase = 'heating';
 state.isHeating = true;
 startHeating();
 }
 function startHeating() {
 if (heatingInterval.value)
 return;
 heatingInterval.value = window.setInterval(() => {
 if (state.isHeating) {
 state.sugar.temperature = Math.min(250, state.sugar.temperature + 2);
 state.sugar.viscosity = Math.max(10, 100 - (state.sugar.temperature - 25) * 0.5);
 state.sugar.color = sugarColor.value;
 }
 else {
 if (state.sugar.temperature > 25) {
 state.sugar.temperature = Math.max(25, state.sugar.temperature - 1);
 state.sugar.viscosity = Math.min(100, state.sugar.viscosity + 0.3);
 }
 }
 }, 100);
 }
 function stopHeating() {
 state.isHeating = false;
 }
 function toggleHeating() {
 state.isHeating = !state.isHeating;
 }
 function dipPipe() {
 if (!canDip.value)
 return;
 state.hasSugarOnPipe = true;
 state.candy.width = 20;
 state.candy.height = 20;
 state.candy.depth = 15;
 state.candy.parts = [];
 state.phase = 'blow';
 stopHeating();
 }
 function blow(power: number) {
 if (!canBlow.value)
 return;
 state.blowCount++;
 state.blowPower = power;
 const blowEffect = power * 0.8;
 state.candy.width = Math.min(120, state.candy.width + blowEffect * 0.5);
 state.candy.height = Math.min(120, state.candy.height + blowEffect * 0.6);
 state.candy.depth = Math.min(100, state.candy.depth + blowEffect * 0.4);
 state.candy.irregularity = Math.min(30, state.candy.irregularity + power * 0.1);
 state.blowProgress = (state.blowCount / state.maxBlows) * 100;
 if (state.blowCount >= state.maxBlows) {
 state.phase = 'mold';
 }
 }
 function moldPart(partType: CandyPart['type'], x: number, y: number, width: number, height: number) {
 if (!canMold.value)
 return;
 const partNames: Record<CandyPart['type'], string> = {
 head: '头部',
 body: '身体',
 arm: '前爪',
 leg: '后腿',
 tail: '尾巴',
 ear: '耳朵',
 nose: '鼻子',
 other: '装饰'
 };
 const existingParts = state.candy.parts.filter(p => p.type === partType).length;
 const required = state.targetShape?.requiredParts.find(p => p.type === partType);
 if (required && existingParts >= required.max) {
 return false;
 }
 const newPart: CandyPart = {
 type: partType,
 name: partNames[partType],
 x,
 y,
 width,
 height
 };
 state.candy.parts.push(newPart);
 state.moldActions++;
 state.moldProgress = (state.moldActions / state.maxMoldActions) * 100;
 return true;
 }
 function removePart(index: number) {
 if (state.phase !== 'mold')
 return;
 if (index >= 0 && index < state.candy.parts.length) {
 state.candy.parts.splice(index, 1);
 state.moldActions = Math.max(0, state.moldActions - 1);
 state.moldProgress = (state.moldActions / state.maxMoldActions) * 100;
 }
 }
 function startCooling() {
 state.phase = 'cooling';
 startCoolingProcess();
 }
 function startCoolingProcess() {
 if (coolingInterval.value)
 return;
 coolingInterval.value = window.setInterval(() => {
 state.coolProgress = Math.min(100, state.coolProgress + 2);
 if (state.coolProgress >= 100) {
 finishCooling();
 }
 }, 100);
 }
 function finishCooling() {
 if (coolingInterval.value) {
 clearInterval(coolingInterval.value);
 coolingInterval.value = null;
 }
 state.phase = 'complete';
 calculateScore();
 }
 function calculateScore() {
 if (!state.targetShape)
 return;
 const target = state.targetShape;
 const candy = state.candy;
 const widthDiff = Math.abs(candy.width - target.idealWidth);
 const heightDiff = Math.abs(candy.height - target.idealHeight);
 const depthDiff = Math.abs(candy.depth - target.idealDepth);
 const maxDiff = 40;
 const sizeProportion = Math.max(0, 100 - ((widthDiff + heightDiff + depthDiff) / 3 / maxDiff) * 100);
 let partsScore = 0;
 let totalRequired = 0;
 for (const req of target.requiredParts) {
 const existing = candy.parts.filter(p => p.type === req.type).length;
 totalRequired++;
 if (existing >= req.min && existing <= req.max) {
 partsScore += 100;
 }
 else if (existing > 0) {
 partsScore += 50;
 }
 }
 const partsCompleteness = totalRequired > 0 ? (partsScore / totalRequired) : 0;
 const irregularityPenalty = candy.irregularity * 2;
 const shapeAccuracy = Math.max(0, 100 - irregularityPenalty);
 const temp = state.sugar.temperature;
 let colorQuality = 100;
 if (temp < 100 || temp > 180) {
 colorQuality = Math.max(0, 100 - Math.abs(temp > 140 ? temp - 160 : temp - 100));
 }
 const totalParts = candy.parts.length;
 const expectedParts = target.requiredParts.reduce((sum, r) => sum + r.min, 0);
 const surfaceSmoothness = Math.max(0, 100 - Math.abs(totalParts - expectedParts) * 5);
 const total = (shapeAccuracy * 0.25 +
 sizeProportion * 0.25 +
 partsCompleteness * 0.25 +
 surfaceSmoothness * 0.15 +
 colorQuality * 0.1);
 let grade = 'F';
 if (total >= 95)
 grade = 'S+';
 else if (total >= 90)
 grade = 'S';
 else if (total >= 85)
 grade = 'A+';
 else if (total >= 80)
 grade = 'A';
 else if (total >= 75)
 grade = 'B+';
 else if (total >= 70)
 grade = 'B';
 else if (total >= 65)
 grade = 'C+';
 else if (total >= 60)
 grade = 'C';
 else if (total >= 50)
 grade = 'D';
 state.score = {
 shapeAccuracy: Math.round(shapeAccuracy),
 sizeProportion: Math.round(sizeProportion),
 partsCompleteness: Math.round(partsCompleteness),
 surfaceSmoothness: Math.round(surfaceSmoothness),
 colorQuality: Math.round(colorQuality),
 total: Math.round(total),
 grade
 };
 }
 function resetGame() {
 if (heatingInterval.value) {
 clearInterval(heatingInterval.value);
 heatingInterval.value = null;
 }
 if (coolingInterval.value) {
 clearInterval(coolingInterval.value);
 coolingInterval.value = null;
 }
 state.phase = 'idle';
 state.sugar = {
 temperature: 25,
 viscosity: 100,
 color: '#FFFFFF'
 };
 state.candy = { ...initialCandy, parts: [] };
 state.targetShape = null;
 state.blowProgress = 0;
 state.moldProgress = 0;
 state.coolProgress = 0;
 state.isHeating = false;
 state.hasSugarOnPipe = false;
 state.score = null;
 state.moldActions = 0;
 state.blowCount = 0;
 state.blowPower = 0;
 }
 function cleanup() {
 if (heatingInterval.value) {
 clearInterval(heatingInterval.value);
 }
 if (coolingInterval.value) {
 clearInterval(coolingInterval.value);
 }
 }
 return {
 state,
 canStart,
 canHeat,
 canDip,
 canBlow,
 canMold,
 canCool,
 temperatureStatus,
 sugarColor,
 selectTargetShape,
 startGame,
 startHeating,
 stopHeating,
 toggleHeating,
 dipPipe,
 blow,
 moldPart,
 removePart,
 startCooling,
 calculateScore,
 resetGame,
 cleanup
 };
}

