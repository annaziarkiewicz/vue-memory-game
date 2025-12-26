<template>
    <div
        class="az-announcer"
        aria-live="polite"
        aria-atomic="true"
    >
        {{ text }}
    </div>
</template>

<script lang="ts" setup>
defineProps<{
    text: string
}>()
</script>

<style lang="scss" scoped>
.az-announcer {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
    white-space: nowrap;
}
</style>