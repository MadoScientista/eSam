import { useState } from "react"
import {
    PageErrorNotificationsContext,
    PageErrorNotificationsStateContext,
    usePageErrorNotifications
} from "./PageErrorNotificationsContext"

export function PageErrorNotificationsProvider({ children }) {
    const [activeErrors, setActiveErrors] = useState(() => new Map())

    return (
        <PageErrorNotificationsContext.Provider value={setActiveErrors}>
            <PageErrorNotificationsStateContext.Provider value={activeErrors}>
                {children}
            </PageErrorNotificationsStateContext.Provider>
        </PageErrorNotificationsContext.Provider>
    )
}

export function PageErrorToast() {
    const activeErrors = usePageErrorNotifications()

    if (!activeErrors || activeErrors.size === 0) return null

    const erroresUnicos = [...new Map(
        [...activeErrors.values()].map((error) => [
            `${error.titulo}\u0000${error.mensaje}`,
            error
        ])
    ).values()]
    const hayUnSoloError = erroresUnicos.length === 1
    const hayErroresReintentables = erroresUnicos.some((error) => error.reintentable)

    return (
        <div className="esam-page-error-toast" role="alert" aria-live="assertive">
            <div className="esam-page-error-toast-copy">
                {hayUnSoloError ? (
                    <>
                        <strong>{erroresUnicos[0].titulo}</strong>
                        <p>{erroresUnicos[0].mensaje}</p>
                    </>
                ) : (
                    <>
                        <strong>Hay varios problemas en esta página</strong>
                        <ul>
                            {erroresUnicos.map((error) => (
                                <li key={`${error.titulo}\u0000${error.mensaje}`}>
                                    <strong>{error.titulo}:</strong> {error.mensaje}
                                </li>
                            ))}
                        </ul>
                    </>
                )}
                {hayErroresReintentables && (
                    <p>
                        Recarga la página para volver a intentarlo. Si el problema continúa,
                        informa a soporte.
                    </p>
                )}
            </div>
        </div>
    )
}
