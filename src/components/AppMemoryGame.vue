<template>
    <Application ref="gameWrapperRef" layout="landscape" themes="dark" type="game">
        <Dashboard :inert="gameScreen !== 'game'">
            <template #start>
                {{ isDashboardVsAI ? 'Matched pairs' : 'Moves' }}: <b>{{ isDashboardVsAI ? (state?.playerPairs ?? 0) : (state?.moves ?? 0) }}</b>
            </template>

            <template v-if="isDashboardVsAI" #center>
                <DashboardTurn :current-turn="state?.currentTurn ?? 'player'" />
            </template>

            <template #end>
                <DashboardTimer :label="timerLabel" :time="dashboardTime" />
            </template>
        </Dashboard>

        <GameBoard
            ref="gameBoardRef"
            :game-mode="selectedSettings.gameMode"
            :game-name="gameName"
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

            <ScreenHowToPlay v-if="gameScreen === 'howToPlay'" @close="setGameScreen('menu')" />

            <ScreenSettings
                v-if="gameScreen === 'settings'"
                :game-mode="selectedSettings.gameMode"
                :game-time="selectedSettings.gameTime"
                :has-active-game="hasStartedGame"
                :pair-count="selectedSettings.pairCount"
                :settings-key="settingsKey"
                @close="setGameScreen('menu')"
                @save="saveSettings"
            />
        </Screen>
    </Application>

    <Copyright :inert="showInput" />
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Application, Copyright, Dashboard, DashboardTimer, DashboardTurn, Screen, ScreenHighScores, useKeyboardShortcuts, useStorageKeys } from 'vue-design-system'

import { useSettings } from '@/composables/useSettings'

import GameBoard from '@/components/GameBoard.vue'
import ScreenHowToPlay from '@/components/ScreenHowToPlay.vue'
import ScreenSettings from '@/components/ScreenSettings.vue'

import type { GameScreen, GameSettings } from '@/types/memoryGame'

const gameName = 'Memory game'
const { settingsKey, storageKey } = useStorageKeys(gameName)
const { getSettings, saveSettings: saveStoredSettings } = useSettings(settingsKey)

const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null)
const gameWrapperRef = ref<InstanceType<typeof Application> | null>(null)
const gameScreen = ref<GameScreen>('menu')
const selectedSettings = ref<GameSettings>(getSettings())
const state = computed(() => gameBoardRef.value?.state)
const hasStartedGame = computed(() => gameBoardRef.value?.hasStartedGame ?? false)
const dashboardTime = computed(() => {
    if (hasStartedGame.value || gameScreen.value === 'game') return state.value?.time ?? 0

    return (selectedSettings.value.gameTime ?? 0) * 60
})
const isDashboardVsAI = computed(() => {
    const mode = hasStartedGame.value ? state.value?.mode : selectedSettings.value.gameMode

    return mode === 'vsAI'
})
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

useKeyboardShortcuts({
    gameScreen,
    hasStartedGame,
    onMenu: () => setGameScreen('menu'),
    onPause: () => gameBoardRef.value?.togglePause(),
    onRestart: () => playGame(true),
    onSettings: () => setGameScreen('settings'),
    showInput: () => gameBoardRef.value?.isEnding ?? false
})

watch(gameScreen, async nextGameScreen => {
    if (nextGameScreen === 'game') return

    await nextTick()
    gameWrapperRef.value?.applicationRef?.querySelector<HTMLButtonElement>('.az-screen button')?.focus()
})
</script>

<style lang="scss" scoped>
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