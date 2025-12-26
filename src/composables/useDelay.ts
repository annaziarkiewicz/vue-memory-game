export const useDelay = (canRun: () => boolean = () => true) => {
    let actionTimeoutId: ReturnType<typeof setTimeout> | null = null
    let actionStartedAt = 0
    let pendingAction: (() => void) | null = null
    let remainingActionMs = 0

    const clearActionTimeout = () => {
        if (actionTimeoutId === null) return

        clearTimeout(actionTimeoutId)
        actionTimeoutId = null
    }

    const clearScheduledAction = () => {
        clearActionTimeout()
        pendingAction = null
        remainingActionMs = 0
    }

    const pauseScheduledAction = () => {
        if (actionTimeoutId === null) return

        remainingActionMs = Math.max(0, remainingActionMs - (performance.now() - actionStartedAt))
        clearActionTimeout()
    }

    const resumeScheduledAction = () => {
        const action = pendingAction

        if (!action || actionTimeoutId !== null || !canRun()) return

        actionStartedAt = performance.now()
        actionTimeoutId = setTimeout(() => {
            actionTimeoutId = null
            pendingAction = null
            remainingActionMs = 0
            action()
        }, remainingActionMs)
    }

    const schedule = (callback: () => void, delay: number) => {
        clearScheduledAction()
        pendingAction = callback
        remainingActionMs = delay
        resumeScheduledAction()
    }

    return {
        clearScheduledAction,
        pauseScheduledAction,
        resumeScheduledAction,
        schedule
    }
}