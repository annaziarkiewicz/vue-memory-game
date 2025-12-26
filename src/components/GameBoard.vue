<template>
    <div
        ref="gameBoardRef"
        class="az-board"
        :class="`az-board--pairs-${pairCount}`"
        :role="screenActive ? 'group' : undefined"
        :aria-label="screenActive ? 'Memory card grid' : undefined"
        @focusin="updateFocusedCard"
        @keydown="handleCardNavigation"
    >
        <GameCard
            v-for="(card, index) in cards"
            :key="`${gameBoardKey}-${index}`"
            :card-number="index + 1"
            :disabled="!canRevealCard || card.revealed"
            :image="card.image"
            :inert="cardsInert"
            :matched="matchedIndices.includes(index)"
            :revealed="card.revealed"
            :tab-index="!cardsInert && focusedCardIndex === index ? 0 : -1"
            @click="handleCardClick(index)"
        />

        <GameAnnouncer :text="gameAnnouncement" />

        <BlockOverlayText
            v-if="overlayText"
            :text="overlayText"
        />

        <BlockOverlayInput
            v-if="showInput"
            heading="What's your name?"
            placeholder="Type your name and hit enter"
            @close="closeInput"
            @submit="submitScore"
        />
    </div>
</template>

<script lang="ts" setup>
import { computed, onUnmounted, readonly, ref, toRef, useTemplateRef } from 'vue'

import { useAnnouncements } from '@/composables/useAnnouncements'
import { useFocus } from '@/composables/useFocus'
import { useGame } from '@/composables/useGame'
import { useScores } from '@/composables/useScores'

import BlockOverlayInput from '@/components/BlockOverlayInput.vue'
import BlockOverlayText from '@/components/BlockOverlayText.vue'
import GameAnnouncer from '@/components/GameAnnouncer.vue'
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
    gameTime: GameTime
    pairCount: PairCount
    screenActive: boolean
    storageKey: string
}>()

const emit = defineEmits<{
    (event: 'navigate', gameScreen: Extract<GameScreen, 'game' | 'menu' | 'highScores'>): void
}>()

const gameBoardRef = useTemplateRef<HTMLDivElement>('gameBoardRef')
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
    result,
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
    gameBoardRef
})

const showInput = ref(false)
const showResultOverlay = ref(false)
const winningScore = ref<number | null>(null)

let resultTimeoutId: number | null = null

const resultOverlayText = computed(() => {
    if (!result.value) return ''
    if (result.value.finishReason === 'timeExpired') {
        return `Matched pairs: ${result.value.playerPairs}`
    }
    if (result.value.mode === 'vsAI' && result.value.winner !== 'player') {
        return `Matched pairs: ${result.value.playerPairs}`
    }
    if (result.value.score > 0) return `Score: ${result.value.score}`
    if (result.value.mode === 'vsAI') return `Matched pairs: ${result.value.playerPairs}`

    return `Moves: ${result.value.moves}`
})

const overlayText = computed(() => {
    if (showResultOverlay.value) return resultOverlayText.value
    if (state.value.paused && props.screenActive && !showInput.value) return 'PAUSED'

    return ''
})

const clearResultTimeout = () => {
    if (resultTimeoutId === null) return

    clearTimeout(resultTimeoutId)
    resultTimeoutId = null
}

const resetBoardState = () => {
    clearResultTimeout()
    showInput.value = false
    showResultOverlay.value = false
    winningScore.value = null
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
    showInput.value = false
    showResultOverlay.value = true
    emit('navigate', 'game')

    clearResultTimeout()

    const qualifiesForHighScores = gameResult.finishReason === 'allPairsMatched'
        && gameResult.winner === 'player'
        && gameResult.score >= 1
        && isHighScore(gameResult.score)

    resultTimeoutId = window.setTimeout(() => {
        resultTimeoutId = null
        showResultOverlay.value = false

        if (qualifiesForHighScores) {
            winningScore.value = gameResult.score
            showInput.value = true
            return
        }

        showResultScreen()
    }, 2000)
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
    if (!showInput.value || winningScore.value === null) return

    addScore({
        name,
        score: winningScore.value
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
    showResultOverlay: readonly(showResultOverlay),
    startGame,
    state: readonly(state),
    togglePause
})

onUnmounted(() => {
    clearResultTimeout()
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