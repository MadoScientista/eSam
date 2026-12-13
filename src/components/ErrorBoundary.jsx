import { Component } from "react"

/**
 * Red de seguridad para errores de render no controlados. Evita que la persona
 * quede frente a una pantalla en blanco.
 */
export class ErrorBoundary extends Component {
    state = { tieneError: false }

    static getDerivedStateFromError() {
        return { tieneError: true }
    }

    componentDidCatch(error, info) {
        console.error("Error de render no controlado", error, info)
    }

    render() {
        if (!this.state.tieneError) return this.props.children

        return (
            <div className="esam-error-state esam-error-state--page" role="alert" aria-live="assertive">
                <span className="esam-error-state-icon" aria-hidden="true">
                    <i className="bi bi-exclamation-triangle" />
                </span>
                <div className="esam-error-state-copy">
                    <p className="esam-error-state-title">Algo salió mal</p>
                    <p className="esam-error-state-message">
                        No pudimos mostrar esta página. Recárgala para volver a intentarlo.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-dark esam-error-state-retry"
                    onClick={() => window.location.reload()}
                >
                    <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                    Recargar página
                </button>
            </div>
        )
    }
}
