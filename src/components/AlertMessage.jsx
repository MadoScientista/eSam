const iconos = {
    success: "bi-check-circle",
    danger: "bi-x-circle",
    warning: "bi-exclamation-triangle",
    info: "bi-info-circle"
}

/**
 * Alerta de una línea para avisos de formularios y acciones.
 * Acepta un título opcional y una acción (por ejemplo, reintentar), pero nunca
 * debe recibir textos técnicos: los mensajes salen del catálogo central.
 */
export function AlertMessage({
    type = "success",
    message,
    titulo,
    accion,
    onClose,
    className = ""
}) {
    const contenido = message ?? titulo
    if (!contenido) return null

    const icono = iconos[type] ?? iconos.info

    return (
        <div
            className={`alert alert-${type} alert-dismissible d-flex align-items-start gap-2 shadow${className ? ` ${className}` : ""}`}
            role="alert"
        >
            <i className={`bi ${icono} mt-1`} aria-hidden="true"></i>
            <div className="flex-grow-1">
                {titulo && <strong className="d-block">{titulo}</strong>}
                {message && <div>{message}</div>}
                {accion && <div className="mt-2">{accion}</div>}
            </div>
            {onClose &&
                <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar"></button>
            }
        </div>
    )
}
