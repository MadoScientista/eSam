import { createContext, useContext } from "react"

export const PageErrorNotificationsContext = createContext(null)
export const PageErrorNotificationsStateContext = createContext(null)

export function usePageErrorNotifications() {
    return useContext(PageErrorNotificationsStateContext)
}

export function usePageErrorNotificationUpdater() {
    return useContext(PageErrorNotificationsContext)
}
