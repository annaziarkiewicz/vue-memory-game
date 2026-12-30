<template>
    <Board
        ref="gameBoardRef"
        :aria-label="screenActive ? `${gameName} card grid` : undefined"
        :background="'solid'"
        :border="false"
        :class="`az-board--pairs-${pairCount}`"
        :cols="40"
        :role="screenActive ? 'group' : undefined"
        :rows="27"
        :tile-size="24"
        variant="light"
        @focusin="updateFocusedCard"
        @keydown="handleCardNavigation"
    >
        <GameCard
            v-for="(card, index) in cards"
            :key="`${gameBoardKey}-${index}`"
            :card-number="index + 1"
            :disabled="!canRevealCard || card.revealed"
            :finished="isEnding"
            :image="card.image"
            :inert="cardsInert"
            :matched="matchedIndices.includes(index)"
            :revealed="card.revealed"
            :tab-index="!cardsInert && focusedCardIndex === index ? 0 : -1"
            @click="handleCardClick(index)"
        />

        <Announcer :text="gameAnnouncement" />

        <OverlayText v-if="overlayText" :text="overlayText" />

        <OverlayInput
            v-if="showInput"
            heading="What's your name?"
            placeholder="Type your name and hit enter"
            @close="closeInput"
            @submit="submitScore"
        />
    </Board>
</template>

<script lang="ts" setup>
import { computed, onUnmounted, readonly, toRef, useTemplateRef } from 'vue'
import { Announcer, Board, OverlayInput, OverlayText, useFocus, useGameEnd, useScores } from 'vue-design-system'

import { useAnnouncements } from '@/composables/useAnnouncements'
import { useGame } from '@/composables/useGame'

import GameCard from '@/components/GameCard.vue'

import type {
    GameMode,
    GameResult,
    GameScreen,
    GameTime,
    PairCount
} from '@/types/memoryGame'

const props = defineProps<{
    gameMode: GameMode
    gameName: string
    gameTime: GameTime
    pairCount: PairCount
    screenActive: boolean
    storageKey: string
}>()

const emit = defineEmits<{
    (event: 'navigate', gameScreen: Extract<GameScreen, 'game' | 'menu' | 'highScores'>): void
}>()

const gameBoardRef = useTemplateRef<InstanceType<typeof Board>>('gameBoardRef')
const { beginGameEnd, isEnding, resetGameEnd, showInput, showResultOverlay } = useGameEnd(() => showResultScreen())
const { addScore, isHighScore } = useScores(props.storageKey)
const game = useGame(
    toRef(props, 'gameTime'),
    toRef(props, 'gameMode'),
    toRef(props, 'pairCount'),
    toRef(props, 'screenActive'),
    gameResult => onGameFinished(gameResult)
)
const {
    canRevealCard,
    cards,
    cardsInert,
    flippedIndices,
    gameBoardKey,
    handleCardClick,
    isActive,
    matchedIndices,
    paused,
    result,
    state
} = game
const { gameAnnouncement } = useAnnouncements({
    cards,
    flippedIndices,
    gameBoardKey,
    isActive,
    matchedIndices,
    result: computed(() => showInput.value || showResultOverlay.value ? result.value : null),
    resultOverlayText: toRef(() => resultOverlayText.value),
    screenActive: toRef(props, 'screenActive'),
    state
})
const {
    focusActiveElement: focusActiveCard,
    focusedIndex: focusedCardIndex,
    handleNavigation: handleCardNavigation,
    updateFocusedElement: updateFocusedCard
} = useFocus({
    cols: toRef(() => props.pairCount > 8 ? props.pairCount / 2 : 4),
    elementClass: 'az-card',
    elementsInert: cardsInert,
    gameBoardRef: toRef((): HTMLDivElement | null => gameBoardRef.value?.$el ?? null)
})

const hasWinningScore = (gameResult: GameResult) => {
    return gameResult.finishReason === 'allPairsMatched'
        && gameResult.winner === 'player'
        && gameResult.score > 0
}

const resultOverlayText = computed(() => {
    if (!result.value) return ''

    const { finishReason, mode, moves, playerPairs, score } = result.value

    if (hasWinningScore(result.value)) return `Score: ${score}`
    if (finishReason === 'timeExpired' || mode === 'vsAI') return `Matched pairs: ${playerPairs}`

    return `Moves: ${moves}`
})

const overlayText = computed(() => {
    if (showResultOverlay.value) return resultOverlayText.value
    if (state.value.paused && props.screenActive && !isEnding.value) return 'PAUSED'

    return ''
})

const resetBoardState = () => {
    resetGameEnd()
    focusedCardIndex.value = 0
}

const resetBoard = () => {
    resetBoardState()
    paused.value = true
    game.resetGame()
}

const showResultScreen = () => {
    resetBoard()
    emit('navigate', 'menu')
}

const onGameFinished = (gameResult: GameResult) => {
    paused.value = true
    emit('navigate', 'game')

    beginGameEnd(hasWinningScore(gameResult) && isHighScore(gameResult.score))
}

const startGame = (focusBoard = false) => {
    resetBoardState()
    paused.value = false
    game.startGame()

    if (focusBoard) focusActiveCard()
}

const resumeGame = (focusBoard = false) => {
    if (!isActive.value) return

    paused.value = false

    if (focusBoard) focusActiveCard()
}

const togglePause = () => {
    if (!isActive.value || !props.screenActive) return

    paused.value = !paused.value

    if (!paused.value) focusActiveCard()
}

const submitScore = (name: string) => {
    if (!showInput.value || !result.value) return

    addScore({
        name,
        score: result.value.score
    })

    resetBoard()
    emit('navigate', 'highScores')
}

const closeInput = () => {
    showResultScreen()
}

defineExpose({
    hasStartedGame: readonly(isActive),
    resumeGame,
    showInput: readonly(showInput),
    isEnding,
    startGame,
    state: readonly(state),
    togglePause
})

onUnmounted(() => {
    game.stopAll()
})
</script>

<style lang="scss" scoped>
.az-board {
    padding: 24px;
    display: grid;
    justify-content: center;
    align-content: center;
    gap: 24px;
    @container style(--theme: dark) {
        background: $color-sand-600;
    }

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