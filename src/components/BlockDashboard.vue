<template>
    <div
        class="az-dashboard"
        :class="[
            `az-dashboard--${gameLayout}`,
            {
                'az-dashboard--one-column': !$slots.start && $slots.center && !$slots.end,
                'az-dashboard--two-columns': $slots.start && !$slots.center && $slots.end,
                'az-dashboard--three-columns': $slots.start && $slots.center && $slots.end
            }
        ]"
    >
        <div v-if="$slots.start" class="az-dashboard__start">
            <slot name="start" />
        </div>

        <div v-if="$slots.center" class="az-dashboard__center">
            <slot name="center" />
        </div>

        <div v-if="$slots.end" class="az-dashboard__end">
            <slot name="end" />
        </div>

        <div
            v-if="$slots.absolute"
            class="az-dashboard__absolute"
            :class="`az-dashboard__absolute--${absolutePosition}`"
        >
            <slot name="absolute" />
        </div>
    </div>
</template>

<script lang="ts" setup>
type AbsolutePosition = 'below' | 'overlay'
type GameLayout = 'landscape' | 'square' | 'portrait'

withDefaults(defineProps<{
    absolutePosition?: AbsolutePosition
    gameLayout?: GameLayout
}>(), {
    absolutePosition: 'below',
    gameLayout: 'square'
})
</script>

<style lang="scss" scoped>
$dashboard-padding: 24px;

.az-dashboard {
    position: relative;
    width: 100%;
    height: 36px;
    padding-inline: $dashboard-padding;
    display: grid;
    align-items: center;
    background: $color-milk-300;
    font-size: 15px;
    color: $color-grey-200;

    &--one-column {
        grid-template-columns: 1fr;
    }

    &--two-columns {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    &--three-columns {
        &.az-dashboard--portrait {
            grid-template-columns: 120px 1fr 120px;
        }

        &.az-dashboard--square {
            grid-template-columns: 160px 1fr 160px;
        }

        &.az-dashboard--landscape {
            grid-template-columns: 240px 1fr 240px;
        }
    }

    &__start {
        justify-self: start;
    }

    &__center {
        justify-self: center;
    }

    &__end {
        justify-self: end;
    }

    :deep(b) {
        font-weight: 500;
        color: $color-grey-300;
    }

    &__absolute {
        position: absolute;
        inset-inline: $dashboard-padding;
        overflow-wrap: anywhere;

        &--below {
            top: 100%;
            height: 24px;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 13px;
            color: $color-sand-400;

            :deep(b) {
                color: $color-sand-500;
            }
        }

        &--overlay {
            top: 0;
            height: 100%;
            pointer-events: none;
        }
    }
}
</style>