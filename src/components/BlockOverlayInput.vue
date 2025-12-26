<template>
    <section class="az-overlay">
        <div class="az-overlay__heading">{{ heading }}</div>
        <button class="az-overlay__close" @click="handleClose">✕</button>

        <div class="az-overlay__field">
            <input
                ref="gameInputRef"
                class="az-overlay__input"
                v-model="name"
                type="text"
                :maxlength="maxLength"
                :placeholder="placeholder"
                @keydown.enter="submit"
                @keydown.stop
            >
        </div>
    </section>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'submit', name: string): void
}>()

defineProps<{
    heading: string
    placeholder: string
}>()

const gameInputRef = ref<HTMLInputElement | null>(null)
const name = ref('')
const maxLength = 45

onMounted(() => {
    gameInputRef.value?.focus()
})

const submit = () => {
    const nameTrimmed = name.value.trim().slice(0, maxLength)

    if (!nameTrimmed) return

    emit('submit', nameTrimmed)
}

const handleClose = () => {
    emit('close')
}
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
        cursor: pointer;
        font-size: 20px;
        color: $color-sand-400;
        transition: all .25s;

        &:hover {
            background: $color-milk-100;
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

        &::placeholder {
            font-weight: 400;
            color: $color-milk-300;
        }
    }
}
</style>