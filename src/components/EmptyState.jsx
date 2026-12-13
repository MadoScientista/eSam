/**
 * Estado neutral para listados sin datos. No usa rol de alerta: que no haya
 * datos no es un error.
 */
export function EmptyState({ icono = "bi-inbox", titulo, mensaje, accion, children, className = "" }) {
    if (!titulo && !mensaje && !children) return null

    return (
        <div className={`esam-empty-state${className ? ` ${className}` : ""}`} role="status">
            <span className="esam-empty-state-icon" aria-hidden="true">
                <i className={`bi ${icono}`} />
            </span>
            {titulo && <p className="esam-empty-state-title">{titulo}</p>}
            {mensaje && <p className="esam-empty-state-message">{mensaje}</p>}
            {accion && <div className="esam-empty-state-action">{accion}</div>}
            {children}
        </div>
    )
}
