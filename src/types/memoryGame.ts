export type GameMode = 'solo' | 'vsAI'

export type GamePairCount = 4 | 6 | 8 | 10 | 12

export type GameTime = 1 | 2 | 3 | null

export type GameTurn = 'player' | 'ai'

export type Turn = GameTurn | null

export type GameWinner = GameTurn | 'draw'

export type GameFinishReason = 'allPairsMatched' | 'timeExpired'

export type MemoryCard = {
    image: string
    revealed: boolean
}

export type GameState = {
    aiPairs: number
    currentTurn: GameTurn
    mode: GameMode
    moves: number
    paused: boolean
    playerPairs: number
    time: number
}

export type GameResult = {
    aiPairs: number
    elapsedMs: number
    finishReason: GameFinishReason
    mode: GameMode
    moves: number
    playerPairs: number
    score: number
    winner: GameWinner
}

export type GameSettings = {
    gameMode: GameMode
    gameTime: GameTime
    pairCount: GamePairCount
}

export type GemExample = {
    col: number
    color: string
    id: number
    row: number
    shape: number
}