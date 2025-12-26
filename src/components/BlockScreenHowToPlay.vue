<template>
    <section class="az-how-to-play">
        <div class="az-how-to-play__heading">How to play</div>
        <button class="az-how-to-play__close" @click="emit('close')">✕</button>

        <div class="az-how-to-play__content">
            <div class="az-how-to-play__description">
                This is a classic card-matching game that challenges your memory, concentration, and speed.
                Choose your board size and play solo or compete against AI to find matching pairs.
                Test your memory, race against the clock, or outsmart your opponent by collecting more pairs.
            </div>

            <div class="az-how-to-play__row">
                <div class="az-elements">
                    <div class="az-elements__heading">Game elements:</div>

                    <div class="az-elements__item">
                        <img
                            class="az-elements__item-image"
                            src="@/assets/mermid-card.png"
                            alt=""
                        >

                        <div class="az-elements__item-name">
                            Back of the card
                        </div>
                    </div>

                    <div class="az-elements__item">
                        <img
                            class="az-elements__item-image"
                            src="@/assets/mermid-03.png"
                            alt=""
                        >

                        <div class="az-elements__item-name">
                            Front of the card
                        </div>
                    </div>
                </div>

                <div class="az-controls">
                    <div class="az-controls__heading">Game controls:</div>

                    <div class="az-controls__item">
                        <div class="az-controls__item-mouse">
                            <BlockScreenMouse left-button />
                        </div>

                        <div class="az-controls__item-name">
                            Click a card to reveal it.
                        </div>
                    </div>
                </div>

                <div class="az-shortcodes">
                    <div class="az-shortcodes__heading">Keyboard shortcodes:</div>

                    <div class="az-shortcodes__item">
                        <BlockScreenKey key-type="letter">M</BlockScreenKey>
                        <div class="az-shortcodes__item-name">open menu</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <BlockScreenKey key-type="letter">P</BlockScreenKey>
                        <div class="az-shortcodes__item-name">pause / resume</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <BlockScreenKey key-type="letter">R</BlockScreenKey>
                        <div class="az-shortcodes__item-name">restart game</div>
                    </div>

                    <div class="az-shortcodes__item">
                        <BlockScreenKey key-type="letter">S</BlockScreenKey>
                        <div class="az-shortcodes__item-name">open settings</div>
                    </div>
                </div>
            </div>

            <div class="az-how-to-play__row az-how-to-play__row--scoring">
                <div class="az-scoring__heading">How scoring works</div>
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
    </section>
</template>

<script lang="ts" setup>
import BlockScreenKey from '@/components/BlockScreenKey.vue'
import BlockScreenMouse from '@/components/BlockScreenMouse.vue'

const emit = defineEmits<{
    (event: 'close'): void
}>()

</script>

<style lang="scss" scoped>
.az-how-to-play {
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
        color: $color-navy-100;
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
        background: $color-navy-100;
        border-radius: 22px;
        cursor: pointer;
        font-size: 20px;
        color: $color-milk-200;
        transition: all .25s;

        &:hover {
            background: $color-navy-200;
        }
    }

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
        &__item-mouse {
            flex-shrink: 0;
        }
    }
}
</style>