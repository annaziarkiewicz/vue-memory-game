import { computed, ref, watch, type Ref } from 'vue'

import { useAI } from '@/composables/useAI'
import { useCards } from '@/composables/useCards'

import type {
    GameFinishReason,
    GameMode,
    GamePairCount,
    GameResult,
    GameState,
    GameTime,
    GameTurn
} from '@/types/memoryGame'

export const useGame = (
    gameTime: Ref<GameTime>,
    mode: Ref<GameMode>,
    pairCount: Ref<GamePairCount>,
    paused: Ref<boolean>,
    onFinished: (result: GameResult) => void
) => {
    const {
        cards,
        flippedIndices,
        hideFlippedCards,
        matchFlippedCards,
        matchedIndices,
        prepareCards,
        revealAllCards,
        revealCard
    } = useCards(pairCount.value)
    const {
        getAiMove,
        forgetMatchedCards,
        rememberCard,
        resetMemory
    } = useAI()

    const aiPairs = ref(0)
    const currentTurn = ref<GameTurn>('player')
    const isActive = ref(false)
    const isPaused = ref(true)
    const isResolving = ref(false)
    const moves = ref(0)
    const playerPairs = ref(0)
    const time = ref(0)
    const activeGameTime = ref<GameTime>(null)

    let activeSegmentStartedAt: number | null = null
    let elapsedBeforePauseMs = 0
    let timerInterval: number | null = null
    let aiTimeoutId: ReturnType<typeof setTimeout> | null = null
    const timeoutIds = new Set<ReturnType<typeof setTimeout>>()

    const state = computed<GameState>(() => ({
        aiPairs: aiPairs.value,
        currentTurn: currentTurn.value,
        mode: mode.value,
        moves: moves.value,
        paused: isPaused.value,
        playerPairs: playerPairs.value,
        time: time.value
    }))

    const clearTimeouts = () => {
        timeoutIds.forEach(timeoutId => clearTimeout(timeoutId))
        timeoutIds.clear()
        aiTimeoutId = null
    }

    const schedule = (callback: () => void, delay: number) => {
        const timeoutId = setTimeout(() => {
            timeoutIds.delete(timeoutId)
            callback()
        }, delay)

        timeoutIds.add(timeoutId)
    }

    const clearAiTimeout = () => {
        if (aiTimeoutId === null) return

        clearTimeout(aiTimeoutId)
        timeoutIds.delete(aiTimeoutId)
        aiTimeoutId = null
    }

    const readElapsedMs = () => {
        if (activeSegmentStartedAt === null) return elapsedBeforePauseMs

        return elapsedBeforePauseMs + performance.now() - activeSegmentStartedAt
    }

    const pauseElapsedTimer = () => {
        if (activeSegmentStartedAt === null) return

        elapsedBeforePauseMs += performance.now() - activeSegmentStartedAt
        activeSegmentStartedAt = null
    }

    const stopTimer = () => {
        if (timerInterval !== null) {
            clearInterval(timerInterval)
            timerInterval = null
        }

        pauseElapsedTimer()
    }

    const syncTime = (elapsedMs: number) => {
        if (activeGameTime.value === null) {
            time.value = Math.floor(elapsedMs / 1000)
            return
        }

        const remainingMs = activeGameTime.value * 60_000 - elapsedMs
        time.value = Math.max(0, Math.ceil(remainingMs / 1000))
    }

    const startTimer = () => {
        if (timerInterval !== null) return

        activeSegmentStartedAt = performance.now()
        timerInterval = window.setInterval(updateTimer, 100)
    }

    const applyPauseState = (nextPaused: boolean) => {
        isPaused.value = nextPaused

        if (nextPaused) {
            stopTimer()
            clearAiTimeout()
            return
        }

        if (isActive.value) startTimer()
    }

    const calculateScore = (elapsedMs: number, moveCount: number) => {
        const minutesPlayed = Math.max(1, Math.ceil(elapsedMs / 60_000))
        const baseScore = pairCount.value * 1000
        const movesOverFreeMoves = Math.max(0, moveCount - pairCount.value)

        return Math.max(0, Math.round(baseScore / minutesPlayed) - movesOverFreeMoves * 50)
    }

    const createResult = (finishReason: GameFinishReason, elapsedMs: number): GameResult => {
        let winner: GameResult['winner'] = 'draw'

        if (mode.value === 'solo' || playerPairs.value > aiPairs.value) {
            winner = 'player'
        } else if (aiPairs.value > playerPairs.value) {
            winner = 'ai'
        }

        return {
            aiPairs: aiPairs.value,
            elapsedMs,
            finishReason,
            mode: mode.value,
            moves: moves.value,
            playerPairs: playerPairs.value,
            score: calculateScore(elapsedMs, moves.value),
            winner
        }
    }

    const finishGame = (finishReason: GameFinishReason, finishElapsedMs?: number) => {
        if (!isActive.value) return

        const elapsedMs = finishElapsedMs ?? readElapsedMs()
        syncTime(elapsedMs)
        const result = createResult(finishReason, elapsedMs)

        isActive.value = false
        isResolving.value = false
        clearTimeouts()
        applyPauseState(true)
        revealAllCards()
        onFinished(result)
    }

    const updateTimer = () => {
        if (!isActive.value || isPaused.value) return

        const elapsedMs = readElapsedMs()

        if (
            activeGameTime.value !== null
            && elapsedMs >= activeGameTime.value * 60_000
        ) {
            time.value = 0
            finishGame('timeExpired')
            return
        }

        syncTime(elapsedMs)
    }

    const createNewGame = () => {
        stopTimer()
        clearTimeouts()

        aiPairs.value = 0
        currentTurn.value = 'player'
        isActive.value = true
        isResolving.value = false
        moves.value = 0
        playerPairs.value = 0
        activeGameTime.value = mode.value === 'vsAI' ? null : gameTime.value
        elapsedBeforePauseMs = 0
        activeSegmentStartedAt = null
        time.value = activeGameTime.value === null ? 0 : activeGameTime.value * 60

        resetMemory()
        prepareCards(pairCount.value)
        applyPauseState(false)
    }

    const stopAll = () => {
        isActive.value = false
        isResolving.value = false
        clearTimeouts()
        stopTimer()
        applyPauseState(true)
    }

    const resolveTurn = (turn: GameTurn, finishElapsedMs?: number) => {
        isResolving.value = true

        const [firstIndex, secondIndex] = flippedIndices.value
        const firstCard = cards.value[firstIndex]
        const secondCard = cards.value[secondIndex]

        if (!firstCard || !secondCard) {
            isResolving.value = false
            return
        }

        if (firstCard.image === secondCard.image) {
            const matched = matchFlippedCards()

            forgetMatchedCards(matched)

            if (turn === 'player') playerPairs.value++
            else aiPairs.value++

            isResolving.value = false

            if (matchedIndices.value.length === cards.value.length) {
                finishGame('allPairsMatched', finishElapsedMs)
                return
            }

            if (turn === 'ai') {
                currentTurn.value = 'ai'
                scheduleAI(500)
            }

            return
        }

        schedule(() => {
            hideFlippedCards()
            isResolving.value = false

            if (mode.value !== 'vsAI') return

            currentTurn.value = turn === 'player' ? 'ai' : 'player'

            if (currentTurn.value === 'ai') scheduleAI(500)
        }, 900)
    }

    const handleCardClick = (index: number) => {
        if (!isActive.value || isPaused.value || isResolving.value) return
        if (mode.value === 'vsAI' && currentTurn.value !== 'player') return
        if (flippedIndices.value.length === 2) return

        const clickElapsedMs = readElapsedMs()

        if (
            activeGameTime.value !== null
            && clickElapsedMs >= activeGameTime.value * 60_000
        ) {
            time.value = 0
            finishGame('timeExpired')
            return
        }

        const card = cards.value[index]

        if (!card || card.revealed) return
        if (!revealCard(index)) return

        rememberCard(index, card.image)

        if (flippedIndices.value.length === 2) {
            moves.value++
            resolveTurn('player', clickElapsedMs)
        }
    }

    const aiFlip = (firstIndex: number, secondIndex: number) => {
        isResolving.value = true

        if (!revealCard(firstIndex)) {
            isResolving.value = false
            return
        }

        const firstCard = cards.value[firstIndex]

        if (firstCard) rememberCard(firstIndex, firstCard.image)

        schedule(() => {
            if (!revealCard(secondIndex)) return

            const secondCard = cards.value[secondIndex]

            if (secondCard) rememberCard(secondIndex, secondCard.image)

            schedule(() => resolveTurn('ai'), 400)
        }, 400)
    }

    const scheduleAI = (delay: number) => {
        clearAiTimeout()

        aiTimeoutId = setTimeout(() => {
            if (aiTimeoutId !== null) timeoutIds.delete(aiTimeoutId)
            aiTimeoutId = null
            aiMove()
        }, delay)
        timeoutIds.add(aiTimeoutId)
    }

    const aiMove = () => {
        if (!isActive.value || isPaused.value || isResolving.value) return
        if (currentTurn.value !== 'ai') return

        const selectedPair = getAiMove(cards.value)

        if (!selectedPair) return

        aiFlip(selectedPair[0], selectedPair[1])
    }

    watch(paused, applyPauseState, { immediate: true })

    watch(pairCount, nextPairCount => {
        if (isActive.value) return

        prepareCards(nextPairCount)
    })

    watch(isPaused, nextPaused => {
        if (nextPaused) {
            stopTimer()
            clearAiTimeout()
            return
        }

        if (!isActive.value) return

        startTimer()

        if (mode.value === 'vsAI' && currentTurn.value === 'ai' && !isResolving.value) {
            scheduleAI(500)
        }
    })

    return {
        cards,
        handleCardClick,
        startGame: createNewGame,
        state,
        stopAll
    }
}