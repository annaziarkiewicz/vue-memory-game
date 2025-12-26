<template>
    <section class="az-screen-container" :class="`az-screen-container--${variant}`">
        <div v-if="subtitle" class="az-screen-container__heading az-screen-container__heading--with-subtitle">
            <h2>{{ heading }}</h2>
            <div class="az-screen-container__subtitle">{{ subtitle }}</div>
        </div>
        <h2 v-else class="az-screen-container__heading">{{ heading }}</h2>

        <button
            class="az-screen-container__close"
            type="button"
            :aria-label="closeLabel"
            @click="emit('close')"
        >
            ✕
        </button>

        <slot />
    </section>
</template>

<script lang="ts" setup>
defineProps<{
    closeLabel: string
    heading: string
    subtitle?: string
    variant: 'mint' | 'rose' | 'navy'
}>()

const emit = defineEmits<{
    (event: 'close'): void
}>()
</script>

<style lang="scss" scoped>
.az-screen-container {
    position: absolute;
    inset: 0;
    overflow-y: scroll;
    width: 100%;
    height: 100%;
    padding: 36px 48px;
    display: flex;
    flex-direction: column;
    justify-content: start;
    align-items: center;
    gap: 36px;
    background: $color-milk-200;

    &__heading {
        font-size: 48px;
        font-weight: 700;
        line-height: 1em;
        text-transform: uppercase;

        &--with-subtitle {
            display: flex;
            flex-direction: column;
            align-items: center;
        }
    }

    &__subtitle {
        font-size: 12px;
        font-weight: 500;
        line-height: 1.5em;
        color: $color-milk-500;
        text-align: center;
    }

    &__close {
        position: absolute;
        top: 36px;
        right: 36px;
        width: 44px;
        height: 44px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 22px;
        font-size: 20px;
        color: $color-milk-200;
        transition: .25s;

        &:focus-visible {
            @include focus-ring($color-grey-300, 22px);
        }
    }

    &--mint {
        .az-screen-container {
            &__heading {
                color: $color-mint-200;
            }

            &__close {
                background: $color-mint-200;

                &:hover {
                    background: $color-mint-300;
                }
            }
        }
    }

    &--rose {
        .az-screen-container {
            &__heading {
                color: $color-rose-100;
            }

            &__close {
                background: $color-rose-100;

                &:hover {
                    background: $color-rose-200;
                }
            }
        }
    }

    &--navy {
        .az-screen-container {
            &__heading {
                color: $color-navy-100;
            }

            &__close {
                background: $color-navy-100;

                &:hover {
                    background: $color-navy-200;
                }
            }
        }
    }
}
</style>