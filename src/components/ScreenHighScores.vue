<template>
    <ScreenContainer
        class="az-high-scores"
        close-label="Close high scores"
        heading="High Scores"
        subtitle="Local high score list"
        variant="rose"
        @close="emit('close')"
    >
        <ol class="az-high-scores__list">
            <li
                v-for="index in maxItems"
                :key="index"
                class="az-high-scores__item"
            >
                <div class="az-high-scores__number">
                    {{ String(index).padStart(2, '0') }}
                </div>

                <div class="az-high-scores__name">
                    {{ scores[index - 1]?.name || 'NO NAME' }}
                </div>

                <div class="az-high-scores__points">
                    {{ scores[index - 1]?.score ?? 0 }}
                </div>
            </li>
        </ol>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { useScores } from '@/composables/useScores'

import ScreenContainer from '@/components/ScreenContainer.vue'

const props = defineProps<{
    storageKey: string
}>()

const emit = defineEmits<{
    (e: 'close'): void
}>()

const { getScores, maxItems } = useScores(props.storageKey)
const scores = computed(() => getScores())
</script>

<style lang="scss" scoped>
.az-high-scores {
    &__list {
        width: 480px;
        max-width: 100%;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    &__item {
        padding: 8px 16px 8px 9px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        border-radius: 28px;
        border: 1px solid $color-milk-300;

        &:nth-child(1) {
            .az-high-scores__number {
                background: $color-mint-200;
            }
        }

        &:nth-child(2) {
            .az-high-scores__number {
                background: $color-rose-100;
            }
        }

        &:nth-child(3) {
            .az-high-scores__number {
                background: $color-navy-100;
            }
        }

        &:nth-child(-n+3) {
            .az-high-scores__name,
            .az-high-scores__points {
                color: $color-sand-400;
            }
        }
    }

    &__number {
        width: 32px;
        height: 32px;
        display: flex;
        flex-shrink: 0;
        justify-content: center;
        align-items: center;
        background: $color-milk-600;
        border-radius: 16px;
        font-size: 15px;
        font-weight: 500;
        color: $color-milk-200;
    }

    &__name {
        overflow: hidden;
        min-width: 0;
        flex-grow: 1;
        font-size: 15px;
        color: $color-milk-600;
        text-transform: uppercase;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    &__points {
        font-size: 15px;
        font-weight: 500;
        color: $color-milk-600;
    }
}
</style>