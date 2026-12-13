import { useCart } from "../context/cartContext"

/**
 * Aviso no invasivo para cuando el carrito local no pudo replicarse en la
 * cuenta. Mantiene la interfaz usable y ofrece reintentar.
 */
export function SyncNotice() {
    const cart = useCart()
    const sincronizacion = cart?.sincronizacion

    if (!sincronizacion?.error) return null

    const reintentando = sincronizacion.estado === "sincronizando"

    return (
        <div className="esam-sync-notice" role="status" aria-live="polite">
            <span className="esam-sync-notice-icon" aria-hidden="true">
                <i className="bi bi-cloud-slash" />
            </span>
            <div className="esam-sync-notice-copy">
                <strong>{sincronizacion.error.titulo || "Cambios sin guardar"}</strong>
                <p>{sincronizacion.error.mensaje}</p>
            </div>
            <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                onClick={cart.reintentarSincronizacion}
                disabled={reintentando}
            >
                {reintentando ? "Guardando..." : "Reintentar"}
            </button>
        </div>
    )
}
