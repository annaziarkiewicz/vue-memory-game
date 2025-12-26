<template>
    <div class="az-key" :class="'az-key--' + keyType">
        <slot />
    </div>
</template>

<script lang="ts" setup>
defineProps<{
    keyType: 'arrow' | 'letter'
}>()
</script>

<style lang="scss" scoped>
.az-key {
    display: flex;
    justify-content: center;
    align-items: center;
    background: $color-grey-200;
    box-shadow: 0 .2em 0 .05em $color-grey-300;
    border-radius: 4px;
    border: 1px solid $color-grey-500;
    border-bottom-color: $color-sand-300;
    line-height: 1em;
    color: $color-grey-100;

    &--arrow {
        width: 40px;
        height: 28px;
        font-size: 8px;
    }

    &--letter {
        width: 40px;
        height: 40px;
        font-size: 15px;
    }
}
</style>