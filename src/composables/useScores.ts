type ScoreItem = {
    date: number
    name: string
    score: number
}

export const useScores = (storageKey: string) => {
    const maxItems = 8

    const isScoreItem = (value: unknown): value is ScoreItem => {
        if (typeof value !== 'object' || value === null) return false

        const item = value as Record<string, unknown>

        return typeof item.name === 'string'
            && item.name.trim().length > 0
            && item.name.length <= 48
            && typeof item.score === 'number'
            && Number.isSafeInteger(item.score)
            && item.score > 0
            && typeof item.date === 'number'
            && Number.isSafeInteger(item.date)
            && item.date >= 0
    }

    const sortScores = (scores: ScoreItem[]): ScoreItem[] => {
        return [...scores].sort((firstScore, secondScore) => {
            if (secondScore.score !== firstScore.score) {
                return secondScore.score - firstScore.score
            }

            return firstScore.date - secondScore.date
        })
    }

    const getScores = (): ScoreItem[] => {
        try {
            const rawScores = localStorage.getItem(storageKey)
            const scores: unknown = rawScores
                ? JSON.parse(rawScores)
                : []

            return Array.isArray(scores) ? sortScores(scores.filter(isScoreItem)).slice(0, maxItems) : []
        } catch {
            return []
        }
    }

    const saveScores = (scores: ScoreItem[]): void => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(scores))
        } catch {
            return
        }
    }

    const isHighScore = (score: number): boolean => {
        const scores = getScores()
        const lastScore = scores[scores.length - 1]

        if (scores.length < maxItems) return true

        return score > lastScore.score
    }

    const addScore = (scoreItem: Pick<ScoreItem, 'name' | 'score'>): void => {
        const scores = getScores()
        const nextScores = sortScores([
            ...scores,
            {
                ...scoreItem,
                date: Date.now()
            }
        ]).slice(0, maxItems)

        saveScores(nextScores)
    }

    return {
        addScore,
        getScores,
        isHighScore,
        maxItems
    }
}