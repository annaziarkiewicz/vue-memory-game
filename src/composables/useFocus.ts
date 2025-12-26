import { nextTick, ref, watch, type Ref } from 'vue'

type FocusOptions = {
    cols: Readonly<Ref<number>>
    elementClass: string
    elementsInert: Readonly<Ref<boolean>>
    gameBoardRef: Readonly<Ref<HTMLElement | null>>
}

export const useFocus = ({ cols, elementClass, elementsInert, gameBoardRef }: FocusOptions) => {
    const focusedIndex = ref(0)

    const focusActiveElement = () => {
        void nextTick(() => {
            if (elementsInert.value) return

            gameBoardRef.value?.querySelector<HTMLElement>(`.${elementClass}[tabindex="0"]`)?.focus()
        })
    }

    const getElements = () => {
        return Array.from(gameBoardRef.value?.querySelectorAll<HTMLElement>(`.${elementClass}`) ?? [])
    }

    const updateFocusedElement = (event: FocusEvent) => {
        const target = event.target

        if (!(target instanceof HTMLElement) || !target.classList.contains(elementClass)) return

        const elementIndex = getElements().indexOf(target)

        if (elementIndex >= 0) focusedIndex.value = elementIndex
    }

    const handleNavigation = (event: KeyboardEvent) => {
        if (elementsInert.value || event.altKey || event.ctrlKey || event.metaKey) return
        if (!['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(event.key)) return

        const target = event.target

        if (!(target instanceof HTMLElement) || !target.classList.contains(elementClass)) return

        const elements = getElements()
        const currentIndex = elements.indexOf(target)

        if (currentIndex < 0) return

        const rowIndex = Math.floor(currentIndex / cols.value)
        const colIndex = currentIndex % cols.value
        let nextIndex = currentIndex

        if (event.key === 'ArrowDown' && currentIndex + cols.value < elements.length) {
            nextIndex += cols.value
        }

        if (event.key === 'ArrowLeft' && colIndex > 0) nextIndex--

        if (event.key === 'ArrowRight' && colIndex < cols.value - 1) nextIndex++

        if (event.key === 'ArrowUp' && rowIndex > 0) nextIndex -= cols.value

        event.preventDefault()

        if (nextIndex === currentIndex) return

        focusedIndex.value = nextIndex

        void nextTick(() => elements[nextIndex]?.focus())
    }

    watch(
        elementsInert,
        inert => {
            const focusedElement = document.activeElement

            if (!inert || !(focusedElement instanceof HTMLElement)) return
            if (!gameBoardRef.value?.contains(focusedElement) || !focusedElement.classList.contains(elementClass)) return

            focusedElement.blur()
        }
    )

    return {
        focusActiveElement,
        focusedIndex,
        handleNavigation,
        updateFocusedElement
    }
}