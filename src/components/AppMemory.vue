<template>
    <section
        class="az-game"
        :class="{ 'az-game--inside-iframe': isIframe }"
    >
        <BlockDashboard
            :current-turn="state.mode === 'vsAI' ? state.currentTurn : null"
            :moves="state.moves"
            :score="state.playerPairs"
            :time="state.time"
            :timer-label="timerLabel"
        />

        <GameBoard
            :key="gameBoardKey"
            :active="hasStartedGame"
            :game-time="selectedGameTime"
            :mode="state.mode"
            :pair-count="selectedPairCount"
            :paused="screen !== 'game' || paused"
            @finished="onGameFinished"
            @state="updateState"
        >
            <BlockOverlayText
                v-if="showResultOverlay"
                :text="resultOverlayText"
            />

            <BlockOverlayText
                v-else-if="state.paused && screen === 'game' && !showInput"
                text="PAUSED"
            />

            <BlockOverlayInput
                v-if="showInput"
                heading="What's your name?"
                placeholder="Type your name and hit enter"
                @close="closeInput"
                @submit="submitScore"
            />
        </GameBoard>

        <BlockScreen
            v-if="screen !== 'game'"
            :button-back-to-game="hasStartedGame"
            :button-high-scores="true"
            :button-how-to-play="true"
            :button-play-game="!hasStartedGame"
            :button-settings="true"
            game-headline="Memory game"
            @back-to-game="backToGame"
            @play-game="playGame"
            @show-high-scores="showHighScores"
            @show-how-to-play="showHowToPlay"
            @show-settings="showSettings"
        >
            <template #illustrations>
                <div class="az-illustration az-illustration--left" />
                <div class="az-illustration az-illustration--center" />
                <div class="az-illustration az-illustration--right" />
            </template>

            <BlockScreenHighScores
                v-if="screen === 'highScores'"
                @close="closeHighScores"
            />

            <BlockScreenHowToPlay
                v-if="screen === 'howToPlay'"
                @close="closeHowToPlay"
            />

            <BlockScreenSettings
                v-if="screen === 'settings'"
                :game-mode="selectedGameMode"
                :game-time="selectedGameTime"
                :has-active-game="hasStartedGame"
                :pair-count="selectedPairCount"
                @close="closeSettings"
                @save="saveSettings"
            />
        </BlockScreen>
    </section>

    <BlockSplinter :is-iframe="isIframe" />
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useScores } from '@/composables/useScores'
import { useSettings } from '@/composables/useSettings'

import BlockDashboard from '@/components/BlockDashboard.vue'
import BlockOverlayInput from '@/components/BlockOverlayInput.vue'
import BlockOverlayText from '@/components/BlockOverlayText.vue'
import BlockScreen from '@/components/BlockScreen.vue'
import BlockScreenHighScores from '@/components/BlockScreenHighScores.vue'
import BlockScreenHowToPlay from '@/components/BlockScreenHowToPlay.vue'
import BlockScreenSettings from '@/components/BlockScreenSettings.vue'
import BlockSplinter from '@/components/BlockSplinter.vue'
import GameBoard from '@/components/GameBoard.vue'

import type {
    GameMode,
    GamePairCount,
    GameResult,
    GameSettings,
    GameState,
    GameTime
} from '@/types/memoryGame'

const { addScore, isHighScore } = useScores()
const { getSettings, saveSettings: saveStoredSettings } = useSettings()

const savedSettings = getSettings()
const gameBoardKey = ref(0)
const hasStartedGame = ref(false)
const paused = ref(false)
const screen = ref<'menu' | 'game' | 'highScores' | 'howToPlay' | 'settings'>('menu')
const result = ref<GameResult | null>(null)
const showInput = ref(false)
const showResultOverlay = ref(false)
const selectedGameMode = ref<GameMode>(savedSettings.gameMode)
const selectedGameTime = ref<GameTime>(savedSettings.gameTime)
const selectedPairCount = ref<GamePairCount>(savedSettings.pairCount)
const winningScore = ref<number | null>(null)
const isIframe = window.parent !== window
const timerLabel = computed(() => selectedGameTime.value === null ? 'Time' : 'Time left')

let resultTimeoutId: number | null = null
const state = reactive<GameState>({
    aiPairs: 0,
    currentTurn: 'player',
    mode: 'solo',
    moves: 0,
    paused: true,
    playerPairs: 0,
    time: 0
})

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

const updateState = (payload: GameState) => {
    Object.assign(state, payload)
}

const clearResultTimeout = () => {
    if (resultTimeoutId === null) return

    clearTimeout(resultTimeoutId)
    resultTimeoutId = null
}

const showResultScreen = () => {
    clearResultTimeout()
    hasStartedGame.value = false
    paused.value = true
    result.value = null
    showInput.value = false
    showResultOverlay.value = false
    winningScore.value = null
    gameBoardKey.value++
    screen.value = 'menu'
}

const onGameFinished = (gameResult: GameResult) => {
    result.value = gameResult
    hasStartedGame.value = false
    paused.value = true
    screen.value = 'game'
    showInput.value = false
    showResultOverlay.value = true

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

const playGame = () => {
    state.mode = selectedGameMode.value
    clearResultTimeout()
    paused.value = false
    showInput.value = false
    showResultOverlay.value = false
    winningScore.value = null
    result.value = null
    screen.value = 'game'
    hasStartedGame.value = true
    gameBoardKey.value++
}

const submitScore = (name: string) => {
    const trimmedName = name.trim().slice(0, 45)

    if (!showInput.value || winningScore.value === null || !trimmedName) return

    addScore({
        name: trimmedName,
        score: winningScore.value
    })

    clearResultTimeout()
    hasStartedGame.value = false
    paused.value = true
    result.value = null
    showInput.value = false
    winningScore.value = null
    gameBoardKey.value++
    screen.value = 'highScores'
}

const closeInput = () => {
    showResultScreen()
}

const openMenu = () => {
    if (!hasStartedGame.value) return

    screen.value = 'menu'
}

const backToGame = () => {
    if (!hasStartedGame.value) return

    paused.value = false
    screen.value = 'game'
}

const togglePause = () => {
    if (!hasStartedGame.value || screen.value !== 'game') return

    paused.value = !paused.value
}

const showHighScores = () => {
    screen.value = 'highScores'
}

const closeHighScores = () => {
    screen.value = 'menu'
}

const showHowToPlay = () => {
    screen.value = 'howToPlay'
}

const closeHowToPlay = () => {
    screen.value = 'menu'
}

const showSettings = () => {
    screen.value = 'settings'
}

const closeSettings = () => {
    screen.value = 'menu'
}

const saveSettings = (
    mode: GameMode,
    gameTime: GameTime,
    pairCount: GamePairCount
) => {
    const nextGameTime = mode === 'vsAI' ? null : gameTime
    const shouldRestartGame = hasStartedGame.value
        && (
            mode !== selectedGameMode.value
            || nextGameTime !== selectedGameTime.value
            || pairCount !== selectedPairCount.value
        )

    selectedGameMode.value = mode
    selectedGameTime.value = nextGameTime
    selectedPairCount.value = pairCount
    const settings: GameSettings = {
        gameMode: mode,
        gameTime: nextGameTime,
        pairCount
    }
    saveStoredSettings(settings)

    if (shouldRestartGame) {
        playGame()
        return
    }

    screen.value = 'menu'
}

const handleKey = (event: KeyboardEvent) => {
    if (showInput.value || showResultOverlay.value) return
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target instanceof HTMLElement && (
        event.target.isContentEditable
        || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)
    )) return

    const key = event.key.toLowerCase()

    if (!['m', 'p', 'r', 's'].includes(key)) return

    event.preventDefault()

    if (key === 'm') openMenu()
    if (key === 'p') togglePause()
    if (key === 'r') playGame()
    if (key === 's') showSettings()
}

onMounted(() => {
    window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
    window.removeEventListener('keydown', handleKey)
    clearResultTimeout()
})
</script>

<style lang="scss" scoped>
.az-game {
    position: relative;
    width: 960px;
    height: 684px;

    &:not(.az-game--inside-iframe) {
        margin-block-start: 24px;
    }
}

.az-illustration {
    position: absolute;
    background-position: center;
    background-size: contain;
    background-repeat: no-repeat;
    pointer-events: none;

    &--left {
        top: 120px;
        left: 24px;
        width: 240px;
        height: 293px;
        background-image: url('@/assets/screen-left.png');
    }

    &--center {
        bottom: 2px;
        right: 160px;
        width: 320px;
        height: 204px;
        background-image: url('@/assets/screen-center.png');
    }

    &--right {
        top: 12px;
        right: 12px;
        width: 264px;
        height: 268px;
        background-image: url('@/assets/screen-right.png');
    }
}
</style>