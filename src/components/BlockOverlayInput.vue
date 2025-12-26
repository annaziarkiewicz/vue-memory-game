<template>
    <section
        class="az-overlay"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="headingId"
        @keydown.capture="handleDialogKeydown"
    >
        <div :id="headingId" class="az-overlay__heading">
            {{ heading }}
        </div>

        <button
            class="az-overlay__close"
            type="button"
            aria-label="Close score input"
            @click="handleClose"
        >
            ✕
        </button>

        <div class="az-overlay__field">
            <input
                ref="gameInputRef"
                class="az-overlay__input"
                :class="{ 'az-overlay__input--keyboard': hasKeyboardFocus }"
                v-model="name"
                type="text"
                :maxlength="maxLength"
                aria-label="Your name"
                :placeholder="placeholder"
                @blur="hasKeyboardFocus = false"
                @keydown.enter.prevent="submit"
                @keydown.stop
                @pointerdown="hasKeyboardFocus = false"
            >
        </div>
    </section>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, useId } from 'vue'

defineProps<{
    heading: string
    placeholder: string
}>()

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'submit', name: string): void
}>()

const gameInputRef = ref<HTMLInputElement | null>(null)
const hasKeyboardFocus = ref(false)
const headingId = useId()
const name = ref('')
const maxLength = 45

const submit = (event: KeyboardEvent) => {
    if (event.isComposing || event.repeat) return

    const nameTrimmed = name.value.trim().slice(0, maxLength)

    if (!nameTrimmed) return

    emit('submit', nameTrimmed)
}

const handleClose = () => {
    emit('close')
}

const handleDialogKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return

    const input = gameInputRef.value
    const closeButton = input?.closest('.az-overlay')?.querySelector<HTMLButtonElement>('.az-overlay__close')

    if (!input || !closeButton) return

    event.preventDefault()

    if (document.activeElement === input) {
        closeButton.focus()
        return
    }

    hasKeyboardFocus.value = true
    input.focus()
}

const keepDialogFocus = (event: FocusEvent) => {
    const input = gameInputRef.value
    const dialog = input?.closest('.az-overlay')

    if (dialog && event.target instanceof Node && !dialog.contains(event.target)) {
        input?.focus()
    }
}

onMounted(() => {
    gameInputRef.value?.focus()
    document.addEventListener('focusin', keepDialogFocus)
})

onUnmounted(() => {
    document.removeEventListener('focusin', keepDialogFocus)
})
</script>

<style lang="scss" scoped>
.az-overlay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    padding: 24px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 48px;

    &__heading {
        position: relative;
        z-index: 1;
        font-size: 48px;
        font-weight: 700;
        line-height: 1em;
        color: $color-milk-200;
        text-transform: uppercase;
        text-shadow: 0 0 24px $color-grey-300;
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
        background: $color-milk-200;
        box-shadow: 0 0 24px 0 $color-grey-200;
        border-radius: 50%;
        font-size: 20px;
        color: $color-sand-400;
        transition: .25s;

        &:hover {
            background: $color-milk-100;
        }

        &:focus-visible {
            @include focus-ring($color-grey-300, 50%);
        }
    }

    &__field {
        width: 100%;
        padding-block-end: 96px;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    &__input {
        width: 75%;
        height: 76px;
        padding: 20px 24px;
        background: $color-milk-600;
        box-shadow: 0 0 96px 0 $color-grey-300;
        border-radius: 38px;
        border: 4px solid $color-milk-200;
        font-size: 24px;
        font-weight: 500;
        line-height: 1em;
        text-align: center;

        &--keyboard:focus {
            border-color: $color-grey-300;
        }

        &::placeholder {
            font-weight: 400;
            color: $color-milk-300;
        }
    }
}
</style>