export type GameScreen = 'menu' | 'game' | 'highScores' | 'howToPlay' | 'settings'

export type GameMode = 'solo' | 'vsAI'

export type PairCount = 4 | 6 | 8 | 10 | 12

export type GameTime = 1 | 2 | 3 | null

export type GameSettings = {
    gameMode: GameMode
    gameTime: GameTime
    pairCount: PairCount
}

export type Card = {
    image: string
    revealed: boolean
}

export type Turn = 'player' | 'ai'

export type GameState = {
    currentTurn: Turn
    mode: GameMode
    moves: number
    paused: boolean
    playerPairs: number
    time: number
}

export type Winner = Turn | 'draw' | null

export type FinishReason = 'allPairsMatched' | 'timeExpired'

export type GameResult = {
    finishReason: FinishReason
    mode: GameMode
    moves: number
    playerPairs: number
    score: number
    winner: Winner
}