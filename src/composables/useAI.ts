import { ref } from 'vue'

import type { MemoryCard } from '@/types/memoryGame'

type RememberedCard = {
    image: string
    index: number
}

export const useAI = () => {
    const memory = ref<RememberedCard[]>([])

    const rememberCard = (index: number, image: string) => {
        if (memory.value.some(card => card.index === index)) return

        memory.value.push({ index, image })

        if (memory.value.length > 6) memory.value.shift()
    }

    const forgetMatchedCards = (indices: number[]) => {
        memory.value = memory.value.filter(card => !indices.includes(card.index))
    }

    const getKnownPair = (cards: MemoryCard[]): [number, number] | null => {
        for (let firstIndex = 0; firstIndex < memory.value.length; firstIndex++) {
            for (let secondIndex = firstIndex + 1; secondIndex < memory.value.length; secondIndex++) {
                const firstCard = memory.value[firstIndex]
                const secondCard = memory.value[secondIndex]
                const firstBoardCard = cards[firstCard.index]
                const secondBoardCard = cards[secondCard.index]

                if (
                    firstCard.image === secondCard.image
                    && firstBoardCard
                    && secondBoardCard
                    && !firstBoardCard.revealed
                    && !secondBoardCard.revealed
                ) {
                    return [firstCard.index, secondCard.index]
                }
            }
        }

        return null
    }

    const getRandomPair = (cards: MemoryCard[]): [number, number] | null => {
        const hiddenIndices = cards
            .map((card, index) => ({ card, index }))
            .filter(({ card }) => !card.revealed)
            .map(({ index }) => index)
        const unknownIndices = hiddenIndices.filter(index => {
            return !memory.value.some(card => card.index === index)
        })
        const availableIndices = unknownIndices.length > 1
            ? unknownIndices
            : hiddenIndices

        if (availableIndices.length < 2) return null

        const firstIndex = Math.floor(Math.random() * availableIndices.length)
        let secondIndex = Math.floor(Math.random() * availableIndices.length)

        while (secondIndex === firstIndex) {
            secondIndex = Math.floor(Math.random() * availableIndices.length)
        }

        return [availableIndices[firstIndex], availableIndices[secondIndex]]
    }

    const getAiMove = (cards: MemoryCard[]): [number, number] | null => {
        return getKnownPair(cards) || getRandomPair(cards)
    }

    const resetMemory = () => {
        memory.value = []
    }

    return {
        getAiMove,
        forgetMatchedCards,
        rememberCard,
        resetMemory
    }
}