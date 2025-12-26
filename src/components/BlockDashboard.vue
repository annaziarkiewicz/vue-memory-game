<template>
    <div class="az-dashboard">
        <div class="az-dashboard__start">
            {{ currentTurn ? 'Matched pairs' : 'Moves' }}: <b>{{ currentTurn ? score : moves }}</b>
        </div>

        <div class="az-dashboard__center">
            <BlockDashboardTurn v-if="currentTurn" :current-turn="currentTurn" />
        </div>

        <div class="az-dashboard__end">
            <BlockDashboardTimer :label="timerLabel" :time="time" />
        </div>
    </div>
</template>

<script lang="ts" setup>
import BlockDashboardTimer from '@/components/BlockDashboardTimer.vue'
import BlockDashboardTurn from '@/components/BlockDashboardTurn.vue'

import type { Turn } from '@/types/memoryGame'

withDefaults(defineProps<{
    currentTurn: Turn
    moves: number
    score: number
    showOverlay?: boolean
    time: number
    timerLabel: string
}>(), {
    showOverlay: false
})
</script>

<style lang="scss" scoped>
.az-dashboard {
    width: 100%;
    height: 36px;
    padding-inline: 24px;
    display: grid;
    grid-template-columns: 240px 1fr 240px;
    align-items: center;
    background: #CFCFC9;
    font-size: 15px;
    color: #72726E;

    &__start {
        justify-self: start;
    }

    &__center {
        justify-self: center;
    }

    &__end {
        justify-self: end;
    }

    :deep(b) {
        font-weight: 500;
        color: #5D5D55;
    }
}
</style>