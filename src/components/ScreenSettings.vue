<template>
    <ScreenContainer
        class="az-settings"
        close-label="Close settings"
        heading="Settings"
        variant="mint"
        @close="emit('close')"
    >
        <GameAnnouncer :text="settingsAnnouncement" />

        <div class="az-settings__content">
            <div class="az-settings__description">
                Customize the game to match your preferences before you start playing.
                Your selected settings will be automatically used when starting a new game.
            </div>

            <div class="az-settings__row">
                <div
                    class="az-settings__column"
                    role="group"
                    aria-labelledby="az-settings-game-mode-heading"
                    aria-describedby="az-settings-game-mode-description"
                >
                    <div
                        id="az-settings-game-mode-heading"
                        class="az-settings__column-heading"
                    >
                        Game type:
                    </div>

                    <div
                        id="az-settings-game-mode-description"
                        class="az-settings__column-description"
                    >
                        Choose whether you want to play solo or against AI.
                    </div>

                    <div class="az-settings__options">
                        <ScreenRadioButton
                            :checked="selectedGameMode === 'solo'"
                            id="game-mode-solo"
                            label="Play solo"
                            name="game-mode"
                            value="solo"
                            variant="mint"
                            @change="selectGameMode('solo')"
                        />

                        <ScreenRadioButton
                            :checked="selectedGameMode === 'vsAI'"
                            id="game-mode-vs-ai"
                            label="Play vs AI"
                            name="game-mode"
                            value="vsAI"
                            variant="mint"
                            @change="selectGameMode('vsAI')"
                        />
                    </div>
                </div>

                <div
                    class="az-settings__column"
                    role="group"
                    aria-labelledby="az-settings-pair-count-heading"
                    aria-describedby="az-settings-pair-count-description"
                >
                    <div
                        id="az-settings-pair-count-heading"
                        class="az-settings__column-heading"
                    >
                        Number of pairs:
                    </div>

                    <div
                        id="az-settings-pair-count-description"
                        class="az-settings__column-description"
                    >
                        Choose how many matching pairs to find.
                    </div>

                    <ScreenSlider
                        color="rose"
                        :model-value="selectedPairCount"
                        :options="pairCountOptions"
                        @update:model-value="selectPairCount"
                    />
                </div>

                <div
                    class="az-settings__column"
                    role="group"
                    aria-labelledby="az-settings-game-time-heading"
                    aria-describedby="az-settings-game-time-description"
                >
                    <div
                        id="az-settings-game-time-heading"
                        class="az-settings__column-heading"
                    >
                        Game time:
                    </div>

                    <div
                        id="az-settings-game-time-description"
                        class="az-settings__column-description"
                    >
                        Choose how long the game should last.
                    </div>

                    <ScreenSlider
                        color="navy"
                        :model-value="selectedGameTime"
                        :options="gameTimeOptions"
                        @update:model-value="selectGameTime"
                    />
                </div>
            </div>

            <div v-if="showChangeWarning" class="az-settings__warning">
                <div class="az-settings__warning-text" role="alert">
                    Changing these settings will restart your current game.
                </div>

                <div class="az-settings__warning-actions">
                    <button
                        class="az-settings__button az-settings__button--rose"
                        type="button"
                        @click="cancelWarning"
                    >
                        Cancel
                    </button>

                    <button
                        class="az-settings__button az-settings__button--mint"
                        type="button"
                        @click="saveSettings"
                    >
                        Continue
                    </button>
                </div>
            </div>

            <button
                v-else
                class="az-settings__button az-settings__button--mint"
                type="button"
                @click="handleSave"
            >
                Save settings
            </button>
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'

import { getGameTime, useSettings } from '@/composables/useSettings'

import GameAnnouncer from '@/components/GameAnnouncer.vue'
import ScreenContainer from '@/components/ScreenContainer.vue'
import ScreenRadioButton from '@/components/ScreenRadioButton.vue'
import ScreenSlider from '@/components/ScreenSlider.vue'

import type {
    GameMode,
    GameSettings,
    GameTime,
    PairCount
} from '@/types/memoryGame'
import type {
    SliderOption,
    SliderValue
} from '@/components/ScreenSlider.vue'

const props = defineProps<{
    gameMode: GameMode
    gameTime: GameTime
    hasActiveGame: boolean
    pairCount: PairCount
}>()

const emit = defineEmits<{
    (event: 'close'): void
    (
        event: 'save',
        settings: GameSettings,
        focusBoard: boolean
    ): void
}>()

const {
    gameTimes,
    hasSettingsChanged,
    isGamePairCount,
    isGameTime,
    pairCounts
} = useSettings()

const pairCountOptions: SliderOption[] = pairCounts.map(value => ({
    label: `${value} pairs`,
    value
}))
const gameTimeOptions: SliderOption[] = gameTimes.map(value => ({
    label: value === null ? 'Unlimited' : `${value} min`,
    value
}))

const selectedGameMode = ref(props.gameMode)
const selectedGameTime = ref<GameTime>(props.gameTime)
const selectedPairCount = ref<PairCount>(props.pairCount)
const settingsAnnouncement = ref('')
const showChangeWarning = ref(false)
const selectedSettings = computed<GameSettings>(() => ({
    gameMode: selectedGameMode.value,
    gameTime: selectedGameTime.value,
    pairCount: selectedPairCount.value
}))
const settingsChanged = computed(() => hasSettingsChanged(props, selectedSettings.value))

const selectPairCount = (value: SliderValue) => {
    if (!isGamePairCount(value)) return

    selectedPairCount.value = value
}

const selectGameMode = (mode: GameMode) => {
    const nextTime = getGameTime(mode, selectedGameTime.value)

    settingsAnnouncement.value = nextTime !== selectedGameTime.value ? 'Game time changed to Unlimited.' : ''
    selectedGameMode.value = mode
    selectedGameTime.value = nextTime
}

const selectGameTime = (value: SliderValue) => {
    if (!isGameTime(value)) return

    selectedGameTime.value = value
    settingsAnnouncement.value = ''

    if (value !== null && selectedGameMode.value === 'vsAI') {
        selectedGameMode.value = 'solo'
        settingsAnnouncement.value = 'Game type changed to Play solo.'
    }
}

const saveSettings = (event: MouseEvent) => {
    emit('save', selectedSettings.value, event.detail === 0)
    showChangeWarning.value = false
}

const focusWarningButton = (event: MouseEvent, selector: string) => {
    if (event.detail !== 0 || !(event.currentTarget instanceof HTMLElement)) return

    const screen = event.currentTarget.closest('.az-settings')

    void nextTick(() => screen?.querySelector<HTMLButtonElement>(selector)?.focus())
}

const cancelWarning = (event: MouseEvent) => {
    showChangeWarning.value = false
    focusWarningButton(event, '.az-settings__content > .az-settings__button--mint')
}

const handleSave = (event: MouseEvent) => {
    if (props.hasActiveGame) {
        if (!settingsChanged.value) {
            emit('close')
            return
        }

        showChangeWarning.value = true
        focusWarningButton(event, '.az-settings__warning-actions .az-settings__button--rose')
        return
    }

    saveSettings(event)
}

watch(settingsChanged, changed => {
    if (!changed) showChangeWarning.value = false
})
</script>

<style lang="scss" scoped>
.az-settings {
    &__content {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 36px;
        color: $color-grey-300;
    }

    &__description {
        width: 100%;
        font-size: 20px;
        line-height: 1.5em;
    }

    &__row {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 36px;
    }

    &__column {
        display: flex;
        flex-direction: column;
        gap: 24px;

        &-heading {
            margin-block-end: -16px;
            font-size: 15px;
            font-weight: 500;
            line-height: 1.35em;
            text-transform: uppercase;
        }

        &-description {
            min-height: 45px;
            font-size: 15px;
            line-height: 1.5em;
        }
    }

    &__options {
        margin-block-start: -10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    &__warning {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;

        &-text {
            font-size: 15px;
            line-height: 1.5em;
            color: $color-grey-300;
            text-align: center;
        }

        &-actions {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 12px;
        }
    }

    &__button {
        width: 320px;
        padding: 20px 28px;
        border-radius: 12px;
        font-size: 18px;
        font-weight: 500;
        line-height: 1em;
        color: $color-milk-100;
        text-transform: uppercase;
        transition: .25s;

        &:focus-visible {
            @include focus-ring($color-grey-300, 12px);
        }

        &--mint {
            background: $color-mint-200;

            &:hover {
                background: $color-mint-300;
            }
        }

        &--rose {
            background: $color-rose-100;

            &:hover {
                background: $color-rose-200;
            }
        }
    }
}
</style>