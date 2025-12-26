<template>
    <section class="az-high-scores">
        <div class="az-high-scores__heading">
            High Scores
            <div class="az-high-scores__heading-subtitle">Local high score list</div>
        </div>
        <button class="az-high-scores__close" @click="emit('close')">✕</button>

        <ul class="az-high-scores__list">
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
        </ul>
    </section>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { useScores } from '@/composables/useScores'

const emit = defineEmits<{
    (e: 'close'): void
}>()

const { getScores, maxItems } = useScores()
const scores = computed(() => getScores())
</script>

<style lang="scss" scoped>
.az-high-scores {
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
        display: flex;
        flex-direction: column;
        align-items: center;
        font-size: 48px;
        font-weight: 700;
        line-height: 1em;
        color: $color-rose-100;
        text-transform: uppercase;
    }

    &__heading-subtitle {
        font-size: 12px;
        font-weight: 500;
        line-height: 1.5em;
        color: $color-milk-500;
        text-align: center;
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
        background: $color-rose-100;
        border-radius: 22px;
        cursor: pointer;
        font-size: 20px;
        color: $color-milk-200;
        transition: all .25s;

        &:hover {
            background: $color-rose-200;
        }

        &:focus-visible {
            @include focus-ring($color-grey-300, 22px);
        }
    }

    &__list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    &__item {
        width: 480px;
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
        font-weight: 500;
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