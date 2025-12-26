import { computed, ref, watch, type Ref } from 'vue'

import { useAI } from '@/composables/useAI'
import { useCards } from '@/composables/useCards'
import { useDelay } from '@/composables/useDelay'
import { getGameTime } from '@/composables/useSettings'
import { useTimer } from '@/composables/useTimer'

import type {
    FinishReason,
    GameMode,
    GameResult,
    GameState,
    GameTime,
    PairCount,
    Turn
} from '@/types/memoryGame'

export const useGame = (
    gameTime: Ref<GameTime>,
    gameMode: Ref<GameMode>,
    pairCount: Ref<PairCount>,
    screenActive: Ref<boolean>,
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

    const {
        clearScheduledAction,
        pauseScheduledAction,
        resumeScheduledAction,
        schedule
    } = useDelay(() => isActive.value && !isPaused.value)
    const {
        isRunning,
        pauseTimer,
        readElapsedMs,
        resetTimer,
        startTimer
    } = useTimer(() => updateTimer())

    const activeGameTime = ref<GameTime>(null)
    const aiPairs = ref(0)
    const currentTurn = ref<Turn>('player')
    const gameBoardKey = ref(0)
    const isActive = ref(false)
    const isPaused = ref(true)
    const isResolving = ref(false)
    const mode = ref<GameMode>('solo')
    const moves = ref(0)
    const paused = ref(false)
    const playerPairs = ref(0)
    const result = ref<GameResult | null>(null)
    const time = ref(0)

    const gamePaused = computed(() => !screenActive.value || paused.value)
    const cardsInert = computed(() => gamePaused.value || !isActive.value)

    const canRevealCard = computed(() => {
        return isActive.value
            && !isPaused.value
            && !isResolving.value
            && currentTurn.value === 'player'
            && flippedIndices.value.length < 2
    })

    const state = computed<GameState>(() => ({
        currentTurn: currentTurn.value,
        mode: mode.value,
        moves: moves.value,
        paused: isPaused.value,
        playerPairs: playerPairs.value,
        time: time.value
    }))

    const stopTimer = () => {
        const shouldSyncTime = isActive.value && isRunning()
        const elapsedMs = pauseTimer()

        if (shouldSyncTime) syncTime(elapsedMs)

        return elapsedMs
    }

    const syncTime = (elapsedMs: number) => {
        if (activeGameTime.value === null) {
            time.value = Math.floor(elapsedMs / 1000)
            return
        }

        const remainingMs = activeGameTime.value * 60_000 - elapsedMs
        time.value = Math.max(0, Math.ceil(remainingMs / 1000))
    }

    const applyPauseState = (nextPaused: boolean) => {
        isPaused.value = nextPaused

        if (nextPaused) {
            const elapsedMs = stopTimer()

            if (isActive.value && finishIfTimeExpired(elapsedMs)) return

            pauseScheduledAction()
            return
        }

        if (!isActive.value) return

        startTimer()
        resumeScheduledAction()
    }

    const calculateScore = (elapsedMs: number, moveCount: number) => {
        const minutesPlayed = Math.max(1, Math.ceil(elapsedMs / 60_000))
        const baseScore = pairCount.value * 1000
        const movesOverFreeMoves = Math.max(0, moveCount - pairCount.value)

        return Math.max(0, Math.round(baseScore / minutesPlayed) - movesOverFreeMoves * 50)
    }

    const createResult = (finishReason: FinishReason, elapsedMs: number): GameResult => {
        let winner: GameResult['winner'] = 'draw'

        if (finishReason === 'timeExpired') {
            winner = null
        } else if (mode.value === 'solo' || playerPairs.value > aiPairs.value) {
            winner = 'player'
        } else if (aiPairs.value > playerPairs.value) {
            winner = 'ai'
        }

        return {
            finishReason,
            mode: mode.value,
            moves: moves.value,
            playerPairs: playerPairs.value,
            score: finishReason === 'timeExpired' ? 0 : calculateScore(elapsedMs, moves.value),
            winner
        }
    }

    const finishGame = (finishReason: FinishReason, finishElapsedMs?: number) => {
        if (!isActive.value) return

        const elapsedMs = finishElapsedMs ?? readElapsedMs()
        syncTime(elapsedMs)
        result.value = createResult(finishReason, elapsedMs)

        stopAll()
        revealAllCards()
        onFinished(result.value)
    }

    const finishIfTimeExpired = (elapsedMs: number): boolean => {
        if (activeGameTime.value === null || elapsedMs < activeGameTime.value * 60_000) return false

        finishGame('timeExpired', elapsedMs)
        return true
    }

    const updateTimer = () => {
        if (!isActive.value || isPaused.value) return

        const elapsedMs = readElapsedMs()

        if (finishIfTimeExpired(elapsedMs)) return

        syncTime(elapsedMs)
    }

    const stopAll = () => {
        isActive.value = false
        isResolving.value = false
        clearScheduledAction()
        applyPauseState(true)
    }

    const resetGame = () => {
        stopAll()

        aiPairs.value = 0
        currentTurn.value = 'player'
        moves.value = 0
        playerPairs.value = 0
        activeGameTime.value = null
        resetTimer()
        time.value = 0

        result.value = null
        gameBoardKey.value++
        resetMemory()
        prepareCards(pairCount.value)
    }

    const createNewGame = () => {
        resetGame()

        mode.value = gameMode.value
        isActive.value = true
        activeGameTime.value = getGameTime(mode.value, gameTime.value)
        time.value = activeGameTime.value === null ? 0 : activeGameTime.value * 60

        applyPauseState(gamePaused.value)
    }

    const resolveTurn = (turn: Turn, finishElapsedMs?: number) => {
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

            if (mode.value === 'vsAI') forgetMatchedCards(matched)

            if (turn === 'player') playerPairs.value++
            else aiPairs.value++

            isResolving.value = false

            if (matchedIndices.value.length === cards.value.length) {
                finishGame('allPairsMatched', finishElapsedMs)
                return
            }

            if (turn === 'ai') schedule(aiMove, 500)

            return
        }

        schedule(() => {
            hideFlippedCards()
            isResolving.value = false

            if (mode.value !== 'vsAI') return

            currentTurn.value = turn === 'player' ? 'ai' : 'player'

            if (currentTurn.value === 'ai') schedule(aiMove, 500)
        }, 900)
    }

    const handleCardClick = (index: number) => {
        if (!canRevealCard.value) return

        const clickElapsedMs = readElapsedMs()

        if (finishIfTimeExpired(clickElapsedMs)) return

        if (!revealCard(index)) return

        if (mode.value === 'vsAI') rememberCard(index, cards.value[index].image)

        if (flippedIndices.value.length === 2) {
            moves.value++
            resolveTurn('player', clickElapsedMs)
        }
    }

    const cancelAiMove = () => {
        hideFlippedCards()
        isResolving.value = false
        currentTurn.value = 'player'
    }

    const aiFlip = (firstIndex: number, secondIndex: number) => {
        isResolving.value = true

        if (!revealCard(firstIndex)) {
            cancelAiMove()
            return
        }

        rememberCard(firstIndex, cards.value[firstIndex].image)

        schedule(() => {
            if (!revealCard(secondIndex)) {
                cancelAiMove()
                return
            }

            rememberCard(secondIndex, cards.value[secondIndex].image)

            schedule(() => resolveTurn('ai'), 400)
        }, 400)
    }

    const aiMove = () => {
        if (!isActive.value || isPaused.value || isResolving.value) return
        if (currentTurn.value !== 'ai') return

        const selectedPair = getAiMove(cards.value)

        if (!selectedPair) return

        aiFlip(selectedPair[0], selectedPair[1])
    }

    watch(gamePaused, applyPauseState, { flush: 'sync', immediate: true })

    watch(pairCount, nextPairCount => {
        if (isActive.value) return

        prepareCards(nextPairCount)
    })

    return {
        canRevealCard,
        cards,
        cardsInert,
        flippedIndices,
        gameBoardKey,
        handleCardClick,
        isActive,
        matchedIndices,
        paused,
        resetGame,
        result,
        startGame: createNewGame,
        state,
        stopAll
    }
}