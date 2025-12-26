import { nextTick, ref, watch, type Ref } from 'vue'

import { getCardColor } from '@/composables/useCards'

import type { Card, GameResult, GameState } from '@/types/memoryGame'

type AnnouncementOptions = {
    cards: Readonly<Ref<Card[]>>
    flippedIndices: Readonly<Ref<number[]>>
    gameBoardKey: Readonly<Ref<number>>
    isActive: Readonly<Ref<boolean>>
    matchedIndices: Readonly<Ref<number[]>>
    result: Readonly<Ref<GameResult | null>>
    resultOverlayText: Readonly<Ref<string>>
    screenActive: Readonly<Ref<boolean>>
    state: Readonly<Ref<GameState>>
}

export const useAnnouncements = ({
    cards,
    flippedIndices,
    gameBoardKey,
    isActive,
    matchedIndices,
    result,
    resultOverlayText,
    screenActive,
    state
}: AnnouncementOptions) => {
    const gameAnnouncement = ref('')

    const getCardAnnouncement = (index: number) => {
        const color = getCardColor(cards.value[index]?.image ?? '')
        const position = `card ${index + 1}`

        return color ? `${position}, ${color}` : position
    }

    const announceStart = async (message: string) => {
        if (gameAnnouncement.value === message) {
            gameAnnouncement.value = ''
            await nextTick()
        }

        gameAnnouncement.value = message
    }

    watch(
        () => ({
            active: isActive.value,
            flipped: [...flippedIndices.value],
            key: gameBoardKey.value,
            matched: [...matchedIndices.value],
            mode: state.value.mode,
            paused: state.value.paused,
            result: result.value,
            screenActive: screenActive.value,
            turn: state.value.currentTurn
        }),
        (current, previous) => {
            const messages: string[] = []
            const newlyMatched = current.matched.filter(index => !previous.matched.includes(index))

            if (newlyMatched.length > 0) {
                const actor = current.turn === 'ai' ? 'AI matched' : 'You matched'
                messages.push(`${actor} ${newlyMatched.map(getCardAnnouncement).join(' and ')}.`)
            }

            if (current.result && current.result !== previous.result) {
                const outcome = current.result.finishReason === 'timeExpired'
                    ? 'Time expired.'
                    : current.result.mode === 'solo'
                        ? 'Game finished.'
                        : current.result.winner === 'draw'
                            ? 'Game finished. Draw.'
                            : current.result.winner === 'player'
                                ? 'Game finished. You won.'
                                : 'Game finished. AI won.'

                messages.push(`${outcome} ${resultOverlayText.value}.`)
                gameAnnouncement.value = messages.join(' ')
                return
            }

            if (!current.active) {
                if (current.key !== previous.key) gameAnnouncement.value = ''
                return
            }

            const turnText = current.turn === 'player' ? 'Your turn.' : 'AI\'s turn.'
            const modeTurnText = current.mode === 'vsAI' ? ` ${turnText}` : ''

            if (current.key !== previous.key || !previous.active) {
                void announceStart(previous.active ? `Game restarted.${modeTurnText}` : `Game started.${modeTurnText}`)
                return
            }

            if (current.paused !== previous.paused) {
                gameAnnouncement.value = current.paused ? 'Game paused.' : `Game resumed.${modeTurnText}`
                return
            }

            if (current.paused || !current.screenActive) return

            if (newlyMatched.length === 0) {
                const hasNewCard = current.flipped.some(index => !previous.flipped.includes(index))

                if (hasNewCard) {
                    const actor = current.turn === 'ai' ? 'AI revealed' : 'You revealed'
                    messages.push(`${actor} ${current.flipped.map(getCardAnnouncement).join(' and ')}.`)
                } else if (previous.flipped.length === 2 && current.flipped.length === 0) {
                    messages.push('Cards did not match.')
                }
            }

            if (current.mode === 'vsAI' && current.turn !== previous.turn) messages.push(turnText)
            if (messages.length > 0) gameAnnouncement.value = messages.join(' ')
        }
    )

    return { gameAnnouncement }
}