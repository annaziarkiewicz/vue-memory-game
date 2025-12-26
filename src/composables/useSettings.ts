import type { GameMode, GameSettings, GameTime, PairCount } from '@/types/memoryGame'

export const getGameTime = (mode: GameMode, time: GameTime): GameTime => {
    return mode === 'vsAI' ? null : time
}

export const useSettings = () => {
    const defaultSettings: GameSettings = {
        gameMode: 'solo',
        gameTime: null,
        pairCount: 12
    }

    const gameTimes: GameTime[] = [1, 2, 3, null]
    const pairCounts: PairCount[] = [4, 6, 8, 10, 12]
    const storageKey = 'vue-memory-settings'

    const hasSettingsChanged = (current: GameSettings, next: GameSettings) => {
        return current.gameMode !== next.gameMode
            || current.gameTime !== next.gameTime
            || current.pairCount !== next.pairCount
    }

    const isGameMode = (value: unknown): value is GameMode => {
        return value === 'solo' || value === 'vsAI'
    }

    const isGameTime = (value: unknown): value is GameTime => {
        return gameTimes.some(time => time === value)
    }

    const isGamePairCount = (value: unknown): value is PairCount => {
        return pairCounts.some(count => count === value)
    }

    const isGameSettings = (
        value: unknown
    ): value is Omit<GameSettings, 'pairCount'> & { pairCount?: PairCount } => {
        if (typeof value !== 'object' || value === null) return false

        const settings = value as Record<string, unknown>

        return (
            isGameMode(settings.gameMode)
            && isGameTime(settings.gameTime)
            && (settings.pairCount === undefined || isGamePairCount(settings.pairCount))
        )
    }

    const getSettings = (): GameSettings => {
        try {
            const value = localStorage.getItem(storageKey)

            if (!value) return defaultSettings

            const settings: unknown = JSON.parse(value)

            if (!isGameSettings(settings)) {
                return defaultSettings
            }

            return {
                ...settings,
                gameTime: getGameTime(settings.gameMode, settings.gameTime),
                pairCount: settings.pairCount ?? defaultSettings.pairCount
            }
        } catch {
            return defaultSettings
        }
    }

    const saveSettings = (settings: GameSettings) => {
        const nextSettings = {
            ...settings,
            gameTime: getGameTime(settings.gameMode, settings.gameTime)
        }

        try {
            localStorage.setItem(storageKey, JSON.stringify(nextSettings))
        } catch {
            return
        }
    }

    return {
        gameTimes,
        getSettings,
        hasSettingsChanged,
        isGamePairCount,
        isGameTime,
        pairCounts,
        saveSettings
    }
}