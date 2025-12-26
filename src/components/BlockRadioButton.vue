<template>
    <label
        class="az-radio"
        :class="`az-radio--${variant}`"
        :for="id"
    >
        <input
            :id="id"
            class="az-radio__input"
            :checked="checked"
            :name="name"
            :value="value"
            type="radio"
            @change="emit('change')"
        >

        <span class="az-radio__label">
            {{ label }}
        </span>
    </label>
</template>

<script lang="ts" setup>
defineProps<{
    checked: boolean
    id: string
    label: string
    name: string
    value: string
    variant: 'mint' | 'rose' | 'navy'
}>()

const emit = defineEmits<{
    (event: 'change'): void
}>()
</script>

<style lang="scss" scoped>
.az-radio {
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;

    &__input {
        position: relative;
        width: 32px;
        height: 32px;
        flex-shrink: 0;
        background: $color-milk-200;
        border-radius: 50%;
        border: 2px solid;
        cursor: pointer;
        appearance: none;

        &:before {
            position: absolute;
            inset: 6px;
            border-radius: 50%;
            content: '';
            transform: scale(0);
        }

        &:checked {
            &:before {
                transform: scale(1);
            }
        }

        &:focus-visible {
            box-shadow: 0 0 0 3px rgba(114,114,110, .4);
        }
    }

    &--mint {
        .az-radio__input {
            border-color: $color-mint-300;

            &:checked:before {
                background: $color-mint-200;
            }
        }
    }

    &--navy {
        .az-radio__input {
            border-color: $color-navy-200;

            &:checked:before {
                background: $color-navy-100;
            }
        }
    }

    &--rose {
        .az-radio__input {
            border-color: $color-rose-200;

            &:checked:before {
                background: $color-rose-100;
            }
        }
    }

    &__label {
        font-size: 20px;
        line-height: 1.35em;
    }
}
</style>