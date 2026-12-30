<template>
    <ScreenContainer
        class="az-settings"
        close-label="Close settings"
        heading="Settings"
        description="Customize the game to match your preferences before you start playing. Your selected settings will be automatically used when starting a new game."
        settings-actions
        :settings-warning="showChangeWarning"
        variant="mint"
        @cancel="cancelWarning"
        @close="emit('close')"
        @continue="saveSettings"
        @save-settings="handleSave"
    >
        <Announcer :text="settingsAnnouncement" />

        <div class="az-settings__content">
            <div class="az-settings__row">
                <ScreenSection
                    class="az-settings__column"
                    heading="Game type:"
                    description="Choose whether you want to play solo or against AI."
                >
                    <div class="az-settings__options">
                        <RadioButton
                            :checked="selectedGameMode === 'solo'"
                            id="game-mode-solo"
                            label="Play solo"
                            name="game-mode"
                            value="solo"
                            variant="mint"
                            @change="selectGameMode('solo')"
                        />

                        <RadioButton
                            :checked="selectedGameMode === 'vsAI'"
                            id="game-mode-vs-ai"
                            label="Play vs AI"
                            name="game-mode"
                            value="vsAI"
                            variant="mint"
                            @change="selectGameMode('vsAI')"
                        />
                    </div>
                </ScreenSection>

                <ScreenSection
                    class="az-settings__column"
                    heading="Number of pairs:"
                    description="Choose how many matching pairs to find."
                >
                    <Slider
                        color="rose"
                        :model-value="selectedPairCount"
                        :options="pairCountOptions"
                        @update:model-value="selectPairCount"
                    />
                </ScreenSection>

                <ScreenSection
                    class="az-settings__column"
                    heading="Game time:"
                    description="Choose how long the game should last."
                >
                    <Slider
                        color="navy"
                        :model-value="selectedGameTime"
                        :options="gameTimeOptions"
                        @update:model-value="selectGameTime"
                    />
                </ScreenSection>
            </div>
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { Announcer, RadioButton, ScreenContainer, ScreenSection, Slider } from 'vue-design-system'
import type { SliderOption, SliderValue } from 'vue-design-system'

import { getGameTime, useSettings } from '@/composables/useSettings'

import type {
    GameMode,
    GameSettings,
    GameTime,
    PairCount
} from '@/types/memoryGame'

const props = defineProps<{
    gameMode: GameMode
    gameTime: GameTime
    hasActiveGame: boolean
    pairCount: PairCount
    settingsKey: string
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
} = useSettings(props.settingsKey)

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

const cancelWarning = () => {
    showChangeWarning.value = false
}

const handleSave = (event: MouseEvent) => {
    if (props.hasActiveGame) {
        if (!settingsChanged.value) {
            emit('close')
            return
        }

        showChangeWarning.value = true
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

    &__row {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 36px;
    }

    &__column {
        :deep(.az-screen-section__description) {
            min-height: 45px;
        }
    }

    &__options {
        margin-block-start: -10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
}
</style>