import { ref } from 'vue'

import type { Card, PairCount } from '@/types/memoryGame'

const colors = ['white', 'yellow', 'orange', 'red', 'pink', 'purple', 'blue', 'green', 'beige', 'brown', 'gray', 'black']

export const getCardColor = (image: string): string | undefined => {
    const imageNumber = image.match(/(\d{2})\.[^.]+$/)?.[1]

    return imageNumber ? colors[Number(imageNumber) - 1] : undefined
}

export const useCards = (initialPairCount: PairCount = 12) => {
    const cards = ref<Card[]>([])
    const flippedIndices = ref<number[]>([])
    const matchedIndices = ref<number[]>([])

    const shuffle = <T>(items: T[]): T[] => {
        const shuffledItems = [...items]

        for (let index = shuffledItems.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1))
            const currentItem = shuffledItems[index]

            shuffledItems[index] = shuffledItems[randomIndex]
            shuffledItems[randomIndex] = currentItem
        }

        return shuffledItems
    }

    const prepareCards = (pairCount: PairCount = initialPairCount) => {
        const images = Array.from({ length: 12 }, (_, index) => {
            return `mermaid-${String(index + 1).padStart(2, '0')}.png`
        })
        const selectedImages = shuffle(images).slice(0, pairCount)
        const cardImages = shuffle(selectedImages.flatMap(image => [image, image]))

        cards.value = cardImages
            .map(image => ({ image, revealed: false }))
        flippedIndices.value = []
        matchedIndices.value = []
    }

    const revealCard = (index: number): boolean => {
        const card = cards.value[index]

        if (!card || card.revealed) return false

        card.revealed = true
        flippedIndices.value.push(index)

        return true
    }

    const hideFlippedCards = () => {
        flippedIndices.value.forEach(index => {
            const card = cards.value[index]

            if (card) card.revealed = false
        })
        flippedIndices.value = []
    }

    const matchFlippedCards = (): number[] => {
        const matched = [...flippedIndices.value]

        matchedIndices.value.push(...matched)
        flippedIndices.value = []

        return matched
    }

    const revealAllCards = () => {
        cards.value.forEach(card => {
            card.revealed = true
        })
    }

    prepareCards(initialPairCount)

    return {
        cards,
        flippedIndices,
        hideFlippedCards,
        matchFlippedCards,
        matchedIndices,
        prepareCards,
        revealAllCards,
        revealCard
    }
}