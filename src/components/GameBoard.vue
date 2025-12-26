<template>
    <div class="az-board" :class="`az-board--pairs-${pairCount}`">
        <GameCard
            v-for="(card, index) in cards"
            :key="index"
            :revealed="card.revealed"
            :image="card.image"
            @click="handleCardClick(index)"
        />

        <slot />
    </div>
</template>

<script lang="ts" setup>
import { onUnmounted, toRef, watch, watchEffect } from 'vue'

import { useGame } from '@/composables/useGame'

import GameCard from '@/components/GameCard.vue'

import type {
    GameMode,
    GamePairCount,
    GameResult,
    GameState,
    GameTime
} from '@/types/memoryGame'

const props = defineProps<{
    active: boolean
    gameTime: GameTime
    mode: GameMode
    pairCount: GamePairCount
    paused: boolean
}>()

const emit = defineEmits<{
    (event: 'finished', result: GameResult): void
    (event: 'state', state: GameState): void
}>()

const game = useGame(
    toRef(props, 'gameTime'),
    toRef(props, 'mode'),
    toRef(props, 'pairCount'),
    toRef(props, 'paused'),
    result => emit('finished', result)
)

const { cards, handleCardClick } = game

watch(
    () => props.active,
    active => {
        if (active) {
            game.startGame()
            return
        }

        game.stopAll()
    },
    { immediate: true }
)

watchEffect(() => {
    emit('state', game.state.value)
})

onUnmounted(() => {
    game.stopAll()
})
</script>

<style lang="scss" scoped>
.az-board {
    position: relative;
    width: 960px;
    height: 648px;
    padding: 24px;
    display: grid;
    justify-content: center;
    align-content: center;
    gap: 24px;
    background: $color-milk-200;

    &--pairs-4 {
        grid-template-columns: repeat(4, 132px);
        grid-template-rows: repeat(2, 132px);
    }

    &--pairs-6 {
        grid-template-columns: repeat(4, 132px);
        grid-template-rows: repeat(3, 132px);
    }

    &--pairs-8 {
        grid-template-columns: repeat(4, 132px);
        grid-template-rows: repeat(4, 132px);
    }

    &--pairs-10 {
        grid-template-columns: repeat(5, 132px);
        grid-template-rows: repeat(4, 132px);
    }

    &--pairs-12 {
        grid-template-columns: repeat(6, 132px);
        grid-template-rows: repeat(4, 132px);
    }
}
</style>