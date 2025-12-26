<template>
    <div :class="['az-slider', `az-slider--${color}`]">
        <div class="az-slider__track" />

        <button
            v-for="option in options"
            :key="option.label"
            :aria-pressed="modelValue === option.value"
            :class="[
                'az-slider__option',
                {
                    'az-slider__option--selected': modelValue === option.value
                }
            ]"
            type="button"
            @click="emit('update:modelValue', option.value)"
        >
            <span class="az-slider__point" />

            <span class="az-slider__label">
                {{ option.label }}
            </span>
        </button>
    </div>
</template>

<script lang="ts" setup>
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
        background: #AFAFA8;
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
        color: #8F8F80;

        &:not(&--selected) {
            &:hover {
                color: #5D5D55;
            }
        }

        &:focus-visible {
            @include focus-ring(#5D5D55, 24px);
        }

        &--selected {
            color: #5D5D55;

            .az-slider__point {
                transform: scale(1.35);
            }
        }
    }

    &__point {
        z-index: 1;
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        background: #AFAFA8;
        border-radius: 50%;
        border: 4px solid #E7E7E3;
        transition: .5s;
    }

    &__label {
        font-size: 13px;
        line-height: 1.5em;
        white-space: nowrap;
        transition: .5s;
    }

    &--mint {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: #87D2CF;
                }
            }

            &--selected {
                .az-slider__point {
                    background: #73C4C1;
                    border-color: #73C4C1;
                }
            }
        }
    }

    &--rose {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: #E798B2;
                }
            }

            &--selected {
                .az-slider__point {
                    background: #E08DA6;
                    border-color: #E08DA6;
                }
            }
        }
    }

    &--navy {
        .az-slider__option {
            &:not(.az-slider__option--selected):hover {
                .az-slider__point {
                    background: #62859E;
                }
            }

            &--selected {
                .az-slider__point {
                    background: #597992;
                    border-color: #597992;
                }
            }
        }
    }
}
</style>