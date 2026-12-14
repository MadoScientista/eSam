import { useEffect, useRef, useState } from "react"
import { Toast as BootstrapToast } from "bootstrap"

export function Toast({ trigger = 0, message, title = "Carrito", delay = 3000 }) {
    const toastRef = useRef(null)
    const [oculto, setOculto] = useState(false)

    useEffect(() => {
        setOculto(false)
    }, [trigger])

    useEffect(() => {
        if (trigger <= 0 || oculto) return undefined

        const element = toastRef.current
        if (!element) return undefined

        const instancia = BootstrapToast.getOrCreateInstance(element, { autohide: true, delay })
        const ocultarToast = () => setOculto(true)
        element.addEventListener("hidden.bs.toast", ocultarToast)
        instancia.show()

        return () => {
            element.removeEventListener("hidden.bs.toast", ocultarToast)
            instancia.dispose()
        }
    }, [delay, oculto, trigger])

    if (trigger <= 0 || oculto) return null

    return (
        <div
            className="toast-container position-fixed top-0 end-0 p-3"
            onClick={(e) => e.stopPropagation()}
        >
            <div
                ref={toastRef}
                className="toast align-items-center text-bg-success border-0"
                role="alert"
                aria-live="assertive"
                aria-atomic="true"
            >
                <div className="d-flex">
                    <div className="toast-body">
                        <strong className="me-auto">{title}:</strong> {message}
                    </div>
                    <button
                        type="button"
                        className="btn-close btn-close-white me-2 m-auto"
                        data-bs-dismiss="toast"
                        aria-label="Cerrar"
                    ></button>
                </div>
            </div>
        </div>
    )
}