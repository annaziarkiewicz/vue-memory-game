<template>
    <ScreenContainer
        class="az-how-to-play"
        close-label="Close instructions"
        heading="How to play"
        description="This is a classic card-matching game that challenges your memory, concentration, and speed. Choose your board size and play solo or compete against AI to find matching pairs. Test your memory, race against the clock, or outsmart your opponent by collecting more pairs."
        variant="navy"
        @close="emit('close')"
    >
        <div class="az-how-to-play__content">
            <div class="az-how-to-play__row">
                <ScreenSection class="az-elements" heading="Game elements:">
                    <div class="az-elements__item">
                        <div class="az-elements__item-image az-elements__item-image--back" aria-hidden="true"></div>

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
                </ScreenSection>

                <div class="az-controls">
                    <ScreenSection heading="Game controls:">
                        <div class="az-controls__item">
                            <div class="az-controls__item-mouse">
                                <ScreenMouse button="left" />
                            </div>

                            <div class="az-controls__item-name">
                                Click a card to reveal it
                            </div>
                        </div>
                    </ScreenSection>

                    <ScreenSection class="az-controls__accessibility" heading="Accessibility:">
                        <div class="az-controls__item">
                            <div class="az-controls__item-key">
                                <ScreenKey key-type="arrows" />
                            </div>

                            <div class="az-controls__item-name">
                                Move between cards
                            </div>
                        </div>

                        <div class="az-controls__item">
                            <div class="az-controls__item-key">
                                <ScreenKey key-type="word">Enter / Space</ScreenKey>
                            </div>

                            <div class="az-controls__item-name">
                                Reveal the selected card
                            </div>
                        </div>
                    </ScreenSection>
                </div>

                <ScreenShortcuts has-settings />
            </div>

            <ScreenSection
                heading="Game scoring:"
                description="Your base score is 1,000 points per pair, divided by the number of minutes played, rounding up partial minutes. The result is rounded to the nearest whole point. The number of free moves equals the number of pairs you choose. Each additional move costs 50 points. Scores cannot go below 0. To qualify for High Scores, your score must be at least 1 point and place in the Top 8. In timed Solo, finish before time runs out; in AI mode, beat the AI."
            />
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { ScreenContainer, ScreenKey, ScreenMouse, ScreenSection, ScreenShortcuts } from 'vue-design-system'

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

    .az-elements {
        &__item-image {
            width: 48px;
            height: 48px;
            flex-shrink: 0;
            object-fit: cover;
            @include themes(background-color, $art: $color-milk-600, $dark: $color-grey-300);
            border-radius: 6px;

            &--back {
                @include themes(
                    background-image,
                    $art: url('@/assets/mermaid-card-art.png'),
                    $dark: url('@/assets/mermaid-card-dark.png')
                );
                background-position: center;
                background-size: cover;
            }
        }
    }

    .az-controls {
        display: flex;
        flex-direction: column;
        gap: 8px;

        &__accessibility {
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