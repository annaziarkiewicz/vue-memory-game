<template>
    <div
        class="az-timer"
        :class="`az-timer--${align}`"
    >
        {{ label }}: <b>{{ formattedTime }}</b>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

type Align = 'left' | 'center' | 'right'

const props = withDefaults(defineProps<{
    align?: Align
    label?: string
    time: number
}>(), {
    align: 'right',
    label: 'Time'
})

const formattedTime = computed(() => {
    const totalSeconds = Math.max(0, Math.ceil(props.time))
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
    const seconds = String(totalSeconds % 60).padStart(2, '0')

    return `${minutes}:${seconds}`
})
</script>

<style lang="scss" scoped>
.az-timer {
    &--left {
        text-align: left;
    }

    &--center {
        text-align: center;
    }

    &--right {
        text-align: right;
    }
}
</style>