<template>
    <div v-if="keyType === 'arrows'" class="az-key-group">
        <div class="az-key az-key--arrow">▲</div>
        <div class="az-key az-key--arrow">◀</div>
        <div class="az-key az-key--arrow">▼</div>
        <div class="az-key az-key--arrow">▶</div>
    </div>

    <div v-else class="az-key" :class="'az-key--' + keyType">
        <slot />
    </div>
</template>

<script lang="ts" setup>
defineProps<{
    keyType: 'arrow' | 'arrows' | 'letter' | 'word'
}>()
</script>

<style lang="scss" scoped>
.az-key {
    display: flex;
    justify-content: center;
    align-items: center;
    background: $color-grey-200;
    border-radius: 4px;
    border: 1px solid $color-grey-500;
    border-bottom-color: $color-sand-300;
    line-height: 1em;
    color: $color-grey-100;

    &--arrow {
        width: 40px;
        height: 28px;
        box-shadow: 0 1.6px 0 .4px $color-grey-300;
        font-size: 8px;
    }

    &--letter {
        width: 40px;
        height: 40px;
        box-shadow: 0 3px 0 .75px $color-grey-300;
        font-size: 15px;
    }

    &--word {
        min-width: 78px;
        height: 24px;
        box-shadow: 0 3px 0 .5px $color-grey-300;
        font-size: 12px;
    }
}

.az-key-group {
    display: grid;
    grid-template-columns: repeat(3, 24px);
    grid-template-rows: repeat(2, 16px);
    column-gap: 3px;
    row-gap: 4px;

    .az-key {
        width: 24px;
        height: 16px;
        box-shadow: 0 2px 0 .5px $color-grey-300;
        border-radius: 2px;
        font-size: 6px;

        &:first-child {
            grid-column: 2;
            grid-row: 1;
        }

        &:not(:first-child) {
            grid-row: 2;
        }
    }
}
</style>