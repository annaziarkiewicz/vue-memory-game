<template>
    <section class="az-settings">
        <div class="az-settings__heading">Settings</div>

        <button
            class="az-settings__close"
            type="button"
            aria-label="Close settings"
            @click="emit('close')"
        >
            ✕
        </button>

        <div class="az-settings__content">
            <div class="az-settings__description">
                Customize the game to match your preferences before you start playing.
                Your selected settings will be automatically used when starting a new game.
            </div>

            <div class="az-settings__row">
                <div class="az-settings__column">
                    <div class="az-settings__column-heading">Game type:</div>

                    <div class="az-settings__column-description">
                        Choose whether you want to play solo or against AI.
                    </div>

                    <div class="az-settings__options">
                        <BlockRadioButton
                            id="game-mode-solo"
                            label="Play solo"
                            name="game-mode"
                            value="solo"
                            variant="mint"
                            :checked="selectedGameMode === 'solo'"
                            @change="selectGameMode('solo')"
                        />

                        <BlockRadioButton
                            id="game-mode-vs-ai"
                            label="Play vs AI"
                            name="game-mode"
                            value="vsAI"
                            variant="mint"
                            :checked="selectedGameMode === 'vsAI'"
                            @change="selectGameMode('vsAI')"
                        />
                    </div>
                </div>

                <div class="az-settings__column">
                    <div class="az-settings__column-heading">Number of pairs:</div>

                    <div class="az-settings__column-description">
                        Choose how many matching pairs to find.
                    </div>

                    <BlockScreenSlider
                        color="rose"
                        :model-value="selectedPairCount"
                        :options="pairCountOptions"
                        @update:model-value="selectPairCount"
                    />
                </div>

                <div class="az-settings__column">
                    <div class="az-settings__column-heading">Game time:</div>

                    <div class="az-settings__column-description">
                        Choose how long the game should last.
                    </div>

                    <BlockScreenSlider
                        color="navy"
                        :model-value="selectedGameTime"
                        :options="gameTimeOptions"
                        @update:model-value="selectGameTime"
                    />
                </div>
            </div>

            <div v-if="showChangeWarning" class="az-settings__warning">
                <div class="az-settings__warning-text">
                    Changing these settings will restart your current game.
                </div>

                <div class="az-settings__warning-actions">
                    <button
                        class="az-settings__button az-settings__button--rose"
                        type="button"
                        @click="showChangeWarning = false"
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
    </section>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import BlockRadioButton from '@/components/BlockRadioButton.vue'
import BlockScreenSlider from '@/components/BlockScreenSlider.vue'

import type {
    SliderOption,
    SliderValue
} from '@/components/BlockScreenSlider.vue'
import type { GameMode, GamePairCount, GameTime } from '@/types/memoryGame'

const props = defineProps<{
    gameMode: GameMode
    gameTime: GameTime
    hasActiveGame: boolean
    pairCount: GamePairCount
}>()

const emit = defineEmits<{
    (event: 'close'): void
    (
        event: 'save',
        mode: GameMode,
        gameTime: GameTime,
        pairCount: GamePairCount
    ): void
}>()

const pairCountOptions: SliderOption[] = [
    {
        label: '4 pairs',
        value: 4
    },
    {
        label: '6 pairs',
        value: 6
    },
    {
        label: '8 pairs',
        value: 8
    },
    {
        label: '10 pairs',
        value: 10
    },
    {
        label: '12 pairs',
        value: 12
    }
]

const gameTimeOptions: SliderOption[] = [
    {
        label: '1 min',
        value: 1
    },
    {
        label: '2 min',
        value: 2
    },
    {
        label: '3 min',
        value: 3
    },
    {
        label: 'Unlimited',
        value: null
    }
]

const selectedGameMode = ref(props.gameMode)
const selectedGameTime = ref<GameTime>(props.gameTime)
const selectedPairCount = ref<GamePairCount>(props.pairCount)
const showChangeWarning = ref(false)
const settingsChanged = computed(() => {
    return selectedGameMode.value !== props.gameMode
        || selectedGameTime.value !== props.gameTime
        || selectedPairCount.value !== props.pairCount
})

const selectPairCount = (value: SliderValue) => {
    if (value !== 4 && value !== 6 && value !== 8 && value !== 10 && value !== 12) return

    selectedPairCount.value = value
}

const selectGameMode = (mode: GameMode) => {
    selectedGameMode.value = mode

    if (mode === 'vsAI') {
        selectedGameTime.value = null
    }
}

const selectGameTime = (value: SliderValue) => {
    if (value !== 1 && value !== 2 && value !== 3 && value !== null) return

    selectedGameTime.value = value

    if (value !== null) {
        selectedGameMode.value = 'solo'
    }
}

const saveSettings = () => {
    emit(
        'save',
        selectedGameMode.value,
        selectedGameTime.value,
        selectedPairCount.value
    )
    showChangeWarning.value = false
}

const handleSave = () => {
    if (props.hasActiveGame && settingsChanged.value) {
        showChangeWarning.value = true
        return
    }

    saveSettings()
}
</script>

<style lang="scss" scoped>
.az-settings {
    position: absolute;
    inset: 0;
    overflow-y: scroll;
    width: 100%;
    height: 100%;
    padding: 36px 48px;
    display: flex;
    flex-direction: column;
    justify-content: start;
    align-items: center;
    gap: 36px;
    background: $color-milk-200;

    &__heading {
        font-size: 48px;
        font-weight: 700;
        line-height: 1em;
        color: $color-mint-200;
        text-transform: uppercase;
    }

    &__close {
        position: absolute;
        top: 36px;
        right: 36px;
        width: 44px;
        height: 44px;
        display: flex;
        justify-content: center;
        align-items: center;
        background: $color-mint-200;
        border-radius: 22px;
        cursor: pointer;
        font-size: 20px;
        color: $color-milk-200;
        transition: all .25s;

        &:hover {
            background: $color-mint-300;
        }

        &:focus-visible {
            @include focus-ring($color-grey-300, 22px);
        }
    }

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
            margin-bottom: -16px;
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
        margin-top: -10px;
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
            color: #5D5D55;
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
        color: #F3F3F0;
        text-transform: uppercase;
        transition: .25s;

        &:focus-visible {
            @include focus-ring(#5D5D55, 12px);
        }

        &--mint {
            background: #73C4C1;

            &:hover {
                background: #60B5B2;
            }
        }

        &--rose {
            background: #E08DA6;

            &:hover {
                background: #D87C96;
            }
        }
    }
}
</style>