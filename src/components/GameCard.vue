<template>
    <div
        class="az-card"
        :class="{ 'az-card--finished': finished }"
        role="button"
        :aria-disabled="disabled"
        :aria-label="cardLabel"
        :inert="inert"
        :tabindex="tabIndex"
        @click="onClick"
        @keydown.enter.space.prevent="onKeydown"
    >
        <div class="az-card__inner" :style="flipStyle">
            <div class="az-card__front"></div>
            <div class="az-card__back" :style="backStyle"></div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { getCardColor } from '@/composables/useCards'

const props = defineProps<{
    cardNumber: number
    disabled: boolean
    finished: boolean
    image: string
    inert: boolean
    matched: boolean
    revealed: boolean
    tabIndex: number
}>()

const emit = defineEmits<{
    (event: 'click'): void
}>()

const cardLabel = computed(() => {
    const position = `Card ${props.cardNumber}`

    if (!props.revealed) return `${position}, hidden`

    const color = getCardColor(props.image)

    const status = props.matched ? 'matched' : 'revealed'

    return color
        ? `${position}, ${status}, ${color}`
        : `${position}, ${status}`
})

const flipStyle = computed(() => ({
    transform: props.revealed ? 'rotateY(180deg)' : 'rotateY(0deg)'
}))

const backStyle = computed(() => ({
    backgroundImage: `url(${new URL(`/src/assets/${props.image}`, import.meta.url).href})`
}))

const onClick = () => {
    if (props.disabled || props.inert) return

    emit('click')
}

const onKeydown = (event: KeyboardEvent) => {
    if (event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return

    onClick()
}
</script>

<style lang="scss" scoped>
.az-card {
    width: 132px;
    height: 132px;
    display: block;
    appearance: none;
    outline: none;
    cursor: pointer;
    perspective: 480px;

    &:focus-visible {
        @include themes(--focus-ring-color, $art: $color-grey-300, $dark: $color-sand-100);
        @include focus-ring(var(--focus-ring-color), 12px);
    }

    &__inner {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform .25s ease;
    }

    &--finished &__inner {
        transition: none;
    }

    &__front,
    &__back {
        position: absolute;
        width: 100%;
        height: 100%;
        @include themes(background-color, $art: $color-milk-600, $dark: $color-grey-300);
        border-radius: 12px;
        backface-visibility: hidden;
    }

    &__front {
        @include themes(
            background-image,
            $art: url('@/assets/mermaid-card-art.png'),
            $dark: url('@/assets/mermaid-card-dark.png')
        );
        background-position: center;
        background-size: cover;
    }

    &__back {
        background-position: center;
        background-size: cover;
        transform: rotateY(180deg);
    }
}
</style>