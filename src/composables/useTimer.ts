export const useTimer = (onTick: () => void, interval = 100) => {
    let activeSegmentStartedAt: number | null = null
    let elapsedBeforePauseMs = 0
    let timerInterval: number | null = null

    const readElapsedMs = () => {
        if (activeSegmentStartedAt === null) return elapsedBeforePauseMs

        return elapsedBeforePauseMs + performance.now() - activeSegmentStartedAt
    }

    const isRunning = () => activeSegmentStartedAt !== null

    const pauseTimer = () => {
        if (timerInterval !== null) {
            clearInterval(timerInterval)
            timerInterval = null
        }

        if (activeSegmentStartedAt !== null) {
            elapsedBeforePauseMs += performance.now() - activeSegmentStartedAt
            activeSegmentStartedAt = null
        }

        return elapsedBeforePauseMs
    }

    const startTimer = () => {
        if (timerInterval !== null) return

        activeSegmentStartedAt = performance.now()
        timerInterval = window.setInterval(onTick, interval)
    }

    const resetTimer = () => {
        pauseTimer()
        elapsedBeforePauseMs = 0
    }

    return {
        isRunning,
        pauseTimer,
        readElapsedMs,
        resetTimer,
        startTimer
    }
}