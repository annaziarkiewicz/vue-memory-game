<template>
    <section
        ref="gameWrapperRef"
        class="az-game"
        :class="{ 'az-game--inside-iframe': isIframe }"
    >
        <BlockDashboard
            game-layout="landscape"
            :inert="gameScreen !== 'game'"
        >
            <template #start>
                {{ state?.mode === 'vsAI' ? 'Matched pairs' : 'Moves' }}: <b>{{ state?.mode === 'vsAI' ? (state?.playerPairs ?? 0) : (state?.moves ?? 0) }}</b>
            </template>

            <template v-if="state?.mode === 'vsAI'" #center>
                <BlockDashboardTurn :current-turn="state?.currentTurn ?? 'player'" />
            </template>

            <template #end>
                <BlockDashboardTimer :label="timerLabel" :time="state?.time ?? 0" />
            </template>
        </BlockDashboard>

        <GameBoard
            ref="gameBoardRef"
            :game-mode="selectedSettings.gameMode"
            :game-time="selectedSettings.gameTime"
            :pair-count="selectedSettings.pairCount"
            :screen-active="gameScreen === 'game'"
            :storage-key="storageKey"
            @navigate="setGameScreen"
        />

        <Screen
            v-if="gameScreen !== 'game'"
            :button-back-to-game="gameScreen === 'menu' && hasStartedGame"
            :button-high-scores="gameScreen === 'menu'"
            :button-how-to-play="gameScreen === 'menu'"
            :button-play-game="gameScreen === 'menu' && !hasStartedGame"
            :button-settings="gameScreen === 'menu'"
            :game-name="gameName"
            @back-to-game="backToGame($event.detail === 0)"
            @play-game="playGame($event.detail === 0)"
            @show-high-scores="setGameScreen('highScores')"
            @show-how-to-play="setGameScreen('howToPlay')"
            @show-settings="setGameScreen('settings')"
        >
            <template #illustrations>
                <div class="az-illustration az-illustration--left" />
                <div class="az-illustration az-illustration--center" />
                <div class="az-illustration az-illustration--right" />
            </template>

            <ScreenHighScores
                v-if="gameScreen === 'highScores'"
                :storage-key="storageKey"
                @close="setGameScreen('menu')"
            />

            <ScreenHowToPlay
                v-if="gameScreen === 'howToPlay'"
                @close="setGameScreen('menu')"
            />

            <ScreenSettings
                v-if="gameScreen === 'settings'"
                :game-mode="selectedSettings.gameMode"
                :game-time="selectedSettings.gameTime"
                :has-active-game="hasStartedGame"
                :pair-count="selectedSettings.pairCount"
                @close="setGameScreen('menu')"
                @save="saveSettings"
            />
        </Screen>
    </section>

    <BlockSplinter :inert="showInput" :is-iframe="isIframe" />
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import { useSettings } from '@/composables/useSettings'

import BlockDashboard from '@/components/BlockDashboard.vue'
import BlockDashboardTimer from '@/components/BlockDashboardTimer.vue'
import BlockDashboardTurn from '@/components/BlockDashboardTurn.vue'
import BlockSplinter from '@/components/BlockSplinter.vue'
import GameBoard from '@/components/GameBoard.vue'
import Screen from '@/components/Screen.vue'
import ScreenHighScores from '@/components/ScreenHighScores.vue'
import ScreenHowToPlay from '@/components/ScreenHowToPlay.vue'
import ScreenSettings from '@/components/ScreenSettings.vue'

import type { GameScreen, GameSettings } from '@/types/memoryGame'

const { getSettings, saveSettings: saveStoredSettings } = useSettings()

const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null)
const gameWrapperRef = ref<HTMLElement | null>(null)
const gameScreen = ref<GameScreen>('menu')
const selectedSettings = ref<GameSettings>(getSettings())
const gameName = 'Memory game'
const storageKey = `vue-${gameName.trim().toLowerCase().replace(/\s+/g, '-')}`
const isIframe = window.parent !== window
const state = computed(() => gameBoardRef.value?.state)
const hasStartedGame = computed(() => gameBoardRef.value?.hasStartedGame ?? false)
const showInput = computed(() => gameBoardRef.value?.showInput ?? false)
const timerLabel = computed(() => selectedSettings.value.gameTime === null ? 'Time' : 'Time left')

const setGameScreen = (nextGameScreen: GameScreen) => {
    gameScreen.value = nextGameScreen
}

const playGame = async (focusBoard = false) => {
    await nextTick()

    setGameScreen('game')
    gameBoardRef.value?.startGame(focusBoard)
}

const backToGame = (focusBoard = false) => {
    if (!hasStartedGame.value) return

    setGameScreen('game')
    gameBoardRef.value?.resumeGame(focusBoard)
}

const saveSettings = (settings: GameSettings, focusBoard: boolean) => {
    selectedSettings.value = settings
    saveStoredSettings(settings)

    if (hasStartedGame.value) {
        playGame(focusBoard)
        return
    }

    setGameScreen('menu')
}

const handleKeyShortcut = (event: KeyboardEvent) => {
    if (showInput.value || gameBoardRef.value?.showResultOverlay) return
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target instanceof HTMLElement && (
        event.target.isContentEditable
        || event.target.matches('input:not([type="radio"]), textarea, select')
    )) return

    const key = event.key.toLowerCase()

    if (!['m', 'p', 'r', 's'].includes(key)) return
    if (['p', 'r'].includes(key) && (!hasStartedGame.value || gameScreen.value !== 'game')) return

    event.preventDefault()

    if (key === 'm') setGameScreen('menu')
    if (key === 'p') gameBoardRef.value?.togglePause()
    if (key === 'r') playGame(true)
    if (key === 's') setGameScreen('settings')
}

watch(gameScreen, async nextGameScreen => {
    if (nextGameScreen === 'game') return

    await nextTick()
    gameWrapperRef.value?.querySelector<HTMLButtonElement>('.az-screen button')?.focus()
})

onMounted(() => {
    window.addEventListener('keydown', handleKeyShortcut)
})

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyShortcut)
})
</script>

<style lang="scss" scoped>
.az-game {
    position: relative;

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