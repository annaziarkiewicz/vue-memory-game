import type { GameMode, GamePairCount, GameSettings, GameTime } from '@/types/memoryGame'

export const useSettings = () => {
    const defaultSettings: GameSettings = {
        gameMode: 'solo',
        gameTime: null,
        pairCount: 12
    }

    const storageKey = 'vue-memory-settings'

    const isGameMode = (value: unknown): value is GameMode => {
        return value === 'solo' || value === 'vsAI'
    }

    const isGameTime = (value: unknown): value is GameTime => {
        return value === null || value === 1 || value === 2 || value === 3
    }

    const isGamePairCount = (value: unknown): value is GamePairCount => {
        return value === 4 || value === 6 || value === 8 || value === 10 || value === 12
    }

    const isGameSettings = (
        value: unknown
    ): value is Omit<GameSettings, 'pairCount'> & { pairCount?: GamePairCount } => {
        if (typeof value !== 'object' || value === null) return false

        const settings = value as Record<string, unknown>

        return (
            isGameMode(settings.gameMode)
            && isGameTime(settings.gameTime)
            && (settings.pairCount === undefined || isGamePairCount(settings.pairCount))
        )
    }

    const getSettings = (): GameSettings => {
        const value = localStorage.getItem(storageKey)

        if (!value) {
            return defaultSettings
        }

        try {
            const settings: unknown = JSON.parse(value)

            if (!isGameSettings(settings)) {
                return defaultSettings
            }

            if (settings.gameMode === 'vsAI') {
                return {
                    ...settings,
                    gameTime: null,
                    pairCount: settings.pairCount ?? 12
                }
            }

            return {
                ...settings,
                pairCount: settings.pairCount ?? 12
            }
        } catch {
            return defaultSettings
        }
    }

    const saveSettings = (settings: GameSettings) => {
        const nextSettings = settings.gameMode === 'vsAI'
            ? { ...settings, gameTime: null }
            : settings

        localStorage.setItem(storageKey, JSON.stringify(nextSettings))
    }

    return {
        getSettings,
        saveSettings
    }
}