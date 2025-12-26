<template>
    <ScreenContainer
        class="az-how-to-play"
        close-label="Close instructions"
        heading="How to play"
        variant="navy"
        @close="emit('close')"
    >
        <div class="az-how-to-play__content">
            <div class="az-how-to-play__description">
                This is a classic card-matching game that challenges your memory, concentration, and speed.
                Choose your board size and play solo or compete against AI to find matching pairs.
                Test your memory, race against the clock, or outsmart your opponent by collecting more pairs.
            </div>

            <div class="az-how-to-play__row">
                <div class="az-elements">
                    <h3 class="az-elements__heading">Game elements:</h3>

                    <div class="az-elements__item">
                        <img
                            class="az-elements__item-image"
                            src="@/assets/mermaid-card.png"
                            alt=""
                        >

                        <div class="az-elements__item-name">
                            Back of the card
                        </div>
                    </div>

                    <div class="az-elements__item">
                        <img
                            class="az-elements__item-image"
                            src="@/assets/mermaid-03.png"
                            alt=""
                        >

                        <div class="az-elements__item-name">
                            Front of the card
                        </div>
                    </div>
                </div>

                <div class="az-controls">
                    <h3 class="az-controls__heading">Game controls:</h3>

                    <div class="az-controls__item">
                        <div class="az-controls__item-mouse">
                            <ScreenMouse left-button />
                        </div>

                        <div class="az-controls__item-name">
                            Click a card to reveal it.
                        </div>
                    </div>

                    <h3 class="az-controls__heading">Accessibility:</h3>

                    <div class="az-controls__item">
                        <div class="az-controls__item-key">
                            <ScreenKey key-type="arrows" />
                        </div>

                        <div class="az-controls__item-name">
                            Move between cards.
                        </div>
                    </div>

                    <div class="az-controls__item">
                        <div class="az-controls__item-key">
                            <ScreenKey key-type="word">Enter / Space</ScreenKey>
                        </div>

                        <div class="az-controls__item-name">
                            Reveal the selected card.
                        </div>
                    </div>
                </div>

                <div class="az-shortcodes">
                    <h3 class="az-shortcodes__heading">Keyboard shortcuts:</h3>

                    <div class="az-shortcodes__item">
                        <ScreenKey key-type="letter">M</ScreenKey>
                        <div class="az-shortcodes__item-name">open menu</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <ScreenKey key-type="letter">P</ScreenKey>
                        <div class="az-shortcodes__item-name">pause / resume</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <ScreenKey key-type="letter">R</ScreenKey>
                        <div class="az-shortcodes__item-name">restart game</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <ScreenKey key-type="letter">S</ScreenKey>
                        <div class="az-shortcodes__item-name">open settings</div>
                    </div>
                </div>
            </div>

            <div class="az-how-to-play__row az-how-to-play__row--scoring">
                <h3 class="az-scoring__heading">Game scoring:</h3>
                <div class="az-scoring__description">
                    Your base score is 1,000 points per pair, divided by the number of minutes played, rounding up partial minutes.
                    The result is rounded to the nearest whole point.
                    The number of free moves equals the number of pairs you choose.
                    Each additional move costs 50 points. Scores cannot go below 0.
                    To qualify for High Scores, your score must be at least 1 point and place in the Top 8.
                    In timed Solo, finish before time runs out; in AI mode, beat the AI.
                </div>
            </div>
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import ScreenContainer from '@/components/ScreenContainer.vue'
import ScreenKey from '@/components/ScreenKey.vue'
import ScreenMouse from '@/components/ScreenMouse.vue'

const emit = defineEmits<{
    (event: 'close'): void
}>()
</script>

<style lang="scss" scoped>
.az-how-to-play {
    &__content {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 36px;
        color: $color-grey-400;
    }

    &__description {
        font-size: 20px;
        line-height: 1.5em;
    }

    &__row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr)) 190px;
        align-items: flex-start;
        gap: 36px;

        [class$='item'] {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 12px;
        }
    }

    &__row--scoring {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 0;
    }

    &__row {
        [class$='heading'] {
            margin-block-end: 8px;
            font-size: 15px;
            font-weight: 500;
            line-height: 1.35em;
            text-transform: uppercase;
        }

        [class$='name'],
        [class$='description'] {
            font-size: 15px;
            line-height: 1.5em;
        }
    }

    .az-elements {
        display: flex;
        flex-direction: column;
        gap: 8px;

        &__item-image {
            width: 48px;
            height: 48px;
            flex-shrink: 0;
            object-fit: cover;
            border-radius: 6px;
        }
    }

    .az-controls,
    .az-shortcodes {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .az-controls {
        > .az-controls__heading ~ .az-controls__heading {
            margin-block-start: 24px;
        }

        &__item-mouse {
            flex-shrink: 0;
        }

        &__item-key {
            min-height: 40px;
            display: flex;
            flex-shrink: 0;
            align-items: center;
        }
    }
}
</style>