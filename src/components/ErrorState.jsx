import { useMemo } from "react"
import { clasificarError } from "../utils/clasificarError"

const ICONOS = {
    sin_conexion: "bi-wifi-off",
    servidor_no_disponible: "bi-cloud-slash",
    sesion_vencida: "bi-person-lock",
    sin_permisos: "bi-shield-lock",
    no_encontrado: "bi-search",
    no_se_pudo_cargar: "bi-exclamation-circle",
    no_se_pudo_guardar: "bi-exclamation-circle",
    sin_sincronizar: "bi-cloud-slash",
    datos_invalidos: "bi-exclamation-circle",
    conflicto_stock: "bi-box-seam",
    demasiados_intentos: "bi-hourglass-split",
    error_inesperado: "bi-exclamation-triangle",
    credenciales_invalidas: "bi-lock",
    perfil_incompleto: "bi-person-check",
    google_no_disponible: "bi-google",
    transicion_pedido_no_permitida: "bi-sliders"
}

/**
 * Bloque reutilizable para errores de lectura o escritura.
 * Nunca imprime el mensaje técnico: muestra la situación clasificada y una
 * acción concreta.
 */
export function ErrorState({
    error,
    contexto,
    operacion,
    titulo,
    mensaje,
    onRetry,
    retryLabel,
    children,
    compact = false,
    className = ""
}) {
    const clasificado = useMemo(() => {
        if (typeof error === "string" && error.trim()) {
            return {
                ...clasificarError(null, { contexto, operacion }),
                mensaje: error.trim()
            }
        }

        return clasificarError(error, { contexto, operacion })
    }, [error, contexto, operacion])

    if (!error && !titulo && !mensaje) return null

    const tituloVisible = titulo ?? clasificado.titulo
    const mensajeVisible = mensaje ?? clasificado.mensaje
    const icono = ICONOS[clasificado.tipo] ?? "bi-exclamation-circle"
    const puedeReintentar = Boolean(onRetry) && clasificado.reintentable !== false

    return (
        <div
            className={`esam-error-state${compact ? " esam-error-state--compact" : ""}${className ? ` ${className}` : ""}`}
            role="alert"
            aria-live="assertive"
        >
            <span className="esam-error-state-icon" aria-hidden="true">
                <i className={`bi ${icono}`} />
            </span>

            <div className="esam-error-state-copy">
                {tituloVisible && <p className="esam-error-state-title">{tituloVisible}</p>}
                {mensajeVisible && <p className="esam-error-state-message">{mensajeVisible}</p>}
                {children && <div className="esam-error-state-extra">{children}</div>}
            </div>

            {puedeReintentar && (
                <button
                    type="button"
                    className="btn btn-sm btn-outline-dark esam-error-state-retry"
                    onClick={onRetry}
                >
                    <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                    {retryLabel ?? clasificado.accion ?? "Reintentar"}
                </button>
            )}
        </div>
    )
}
