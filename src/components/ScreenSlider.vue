<template>
    <div :class="['az-slider', `az-slider--${color}`]">
        <div class="az-slider__track" />

        <label
            v-for="option in options"
            :key="option.label"
            :class="[
                'az-slider__option',
                {
                    'az-slider__option--selected': modelValue === option.value
                }
            ]"
        >
            <input
                class="az-slider__point"
                :checked="modelValue === option.value"
                :name="groupName"
                type="radio"
                :value="option.value"
                @change="emit('update:modelValue', option.value)"
            >

            <span class="az-slider__label">
                {{ option.label }}
            </span>
        </label>
    </div>
</template>

<script lang="ts" setup>
import { useId } from 'vue'

export type SliderColor = 'mint' | 'rose' | 'navy'
export type SliderValue = number | string | null

export type SliderOption = {
    label: string
    value: SliderValue
}

defineProps<{
    color: SliderColor
    modelValue: SliderValue
    options: SliderOption[]
}>()

const emit = defineEmits<{
    (event: 'update:modelValue', value: SliderValue): void
}>()

const groupName = useId()
</script>

<style lang="scss" scoped>
.az-slider {
    position: relative;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;

    &__track {
        position: absolute;
        top: 10px;
        left: 0;
        right: 0;
        height: 4px;
        background: $color-milk-600;
        border-radius: 2px;
    }

    &__option {
        position: relative;
        width: 48px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        color: $color-sand-400;

        &:not(&--selected) {
            &:hover {
                color: $color-grey-300;
            }
        }

        &--selected {
            color: $color-grey-300;

            .az-slider__point {
                width: 32.4px;
                height: 32.4px;
                margin-block: -4.2px;
            }
        }
    }

    &__point {
        z-index: 1;
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        background: $color-milk-600;
        border-radius: 50%;
        border: 4px solid $color-milk-200;
        cursor: pointer;
        appearance: none;
        transition: width .25s, height .25s, margin .25s, background .25s, border-color .25s;

        &:checked:focus-visible {
            @include focus-ring($color-grey-300, 50%);
        }
    }

    &__label {
        font-size: 13px;
        line-height: 1.5em;
        white-space: nowrap;
        transition: .25s;
    }

    &--mint {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: $color-mint-300;
                }
            }

            &--selected {
                .az-slider__point {
                    background: $color-mint-200;
                    border-color: $color-mint-200;
                }
            }
        }
    }

    &--rose {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: $color-rose-200;
                }
            }

            &--selected {
                .az-slider__point {
                    background: $color-rose-100;
                    border-color: $color-rose-100;
                }
            }
        }
    }

    &--navy {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: $color-navy-200;
                }
            }

            &--selected {
                .az-slider__point {
                    background: $color-navy-100;
                    border-color: $color-navy-100;
                }
            }
        }
    }
}
</style>