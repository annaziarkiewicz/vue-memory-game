<template>
    <section
        class="az-screen"
        :aria-labelledby="gameNameId"
        :style="{ paddingBlockEnd: `${visibleButtonCount === 4 ? 0 : 100}px` }"
    >
        <div class="az-screen__content">
            <h1 :id="gameNameId" class="az-screen__heading">
                {{ gameName }}
            </h1>

            <div v-if="visibleButtonCount > 0" class="az-screen__actions">
                <button
                    v-if="buttonPlayGame"
                    class="az-screen__button az-screen__button--mint"
                    @click="emit('play-game', $event)"
                >
                    Play game
                </button>

                <button
                    v-if="buttonBackToGame"
                    class="az-screen__button az-screen__button--mint"
                    @click="emit('back-to-game', $event)"
                >
                    Back to game
                </button>

                <button
                    v-if="buttonHighScores"
                    class="az-screen__button az-screen__button--rose"
                    @click="emit('show-high-scores')"
                >
                    High scores
                </button>

                <button
                    v-if="buttonHowToPlay"
                    class="az-screen__button az-screen__button--navy"
                    @click="emit('show-how-to-play')"
                >
                    How to play
                </button>

                <button
                    v-if="buttonSettings"
                    class="az-screen__button az-screen__button--milk"
                    @click="emit('show-settings')"
                >
                    Settings
                </button>
            </div>
        </div>

        <slot name="illustrations" />

        <slot />
    </section>
</template>

<script lang="ts" setup>
import { computed, useId } from 'vue'

const props = defineProps({
    buttonBackToGame: Boolean,
    buttonHighScores: Boolean,
    buttonHowToPlay: Boolean,
    buttonPlayGame: Boolean,
    buttonSettings: Boolean,
    gameName: {
        type: String,
        required: true,
        validator: (value: unknown): boolean => {
            return typeof value === 'string' && value.trim().length > 0
        }
    }
})

const emit = defineEmits<{
    (event: 'back-to-game', click: MouseEvent): void
    (event: 'play-game', click: MouseEvent): void
    (event: 'show-high-scores'): void
    (event: 'show-how-to-play'): void
    (event: 'show-settings'): void
}>()

const gameNameId = useId()

const visibleButtonCount = computed(() => {
    return [
        props.buttonBackToGame,
        props.buttonHighScores,
        props.buttonHowToPlay,
        props.buttonPlayGame,
        props.buttonSettings
    ].filter(Boolean).length
})
</script>

<style lang="scss" scoped>
.az-screen {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: rgba($color-milk-200, .85);

    &__content {
        position: relative;
        width: 100%;
        padding-inline: 48px;
        display: flex;
        flex-direction: column;
        flex-grow: 1;
        justify-content: center;
        align-items: center;
        gap: 48px;
    }

    &__heading {
        font-size: 64px;
        font-weight: 700;
        line-height: 1em;
        color: $color-grey-200;
        text-align: center;
        text-transform: uppercase;
    }

    &__actions {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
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

        &--navy {
            background: $color-navy-100;

            &:hover {
                background: $color-navy-200;
            }
        }

        &--milk {
            background: $color-milk-300;

            &:hover {
                background: $color-milk-400;
            }
        }
    }
}
</style>