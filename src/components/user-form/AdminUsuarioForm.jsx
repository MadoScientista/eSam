import { useUsuarioForm } from "../../hooks/useUsuarioForm"
import { CamposUsuario } from "./CamposUsuario"
import { AlertMessage } from "../AlertMessage"
import { ErrorState } from "../ErrorState"

export function AdminUsuarioForm({ idUsuario, onSubmit, onDelete }) {

    const {
        esEdicion,
        formulario,
        regionesComunas,
        comunas,
        roles,
        mensajeAlerta,
        setMensajeAlerta,
        errorCarga,
        reintentarCarga,
        handleChange,
        handleChangeRut,
        construirPayload
    } = useUsuarioForm({ idUsuario, esAdmin: true })

    const handleSubmit = (e) => {
        e.preventDefault()

        const payload = construirPayload()

        if (!payload) return

        onSubmit(payload)
    }

    return (
        <div className="user-form-card">
            <form onSubmit={handleSubmit}>
                <div className="h3 user-form-title">
                    {esEdicion ? "Editar Usuario" : "Nuevo Usuario"}
                </div>

                {
                    esEdicion &&
                    <div className="mb-3 user-form-field user-form-field--full">
                        <label htmlFor="idUsuario" className="form-label">ID Usuario</label>
                        <input
                            type="text"
                            className="form-control border-black"
                            id="idUsuario"
                            name="idUsuario"
                            value={idUsuario}
                            disabled
                            readOnly/>
                    </div>
                }

                <CamposUsuario
                    wideLayout
                    formulario={formulario}
                    handleChange={handleChange}
                    handleChangeRut={handleChangeRut}
                    esEdicion={esEdicion}
                    regionesComunas={regionesComunas}
                    comunas={comunas}
                />

                {errorCarga && (
                    <ErrorState
                        compact
                        error={errorCarga.error}
                        contexto={errorCarga.contexto}
                        operacion="leer"
                        onRetry={reintentarCarga}
                    />
                )}

                <div className="mb-3 user-form-field user-form-field--full admin-user-role">
                    <label htmlFor="idRolUsuario" className="form-label">Tipo de Usuario*</label>
                    <select
                        className="form-select border-black"
                        id="idRolUsuario"
                        name="idRolUsuario"
                        value={formulario.idRolUsuario}
                        onChange={handleChange}
                        required>
                        <option value="">-- Seleccione Rol --</option>
                        {
                            roles.map((rol) => (
                                <option value={rol.idRolUsuario} key={rol.idRolUsuario}>{rol.nombre}</option>
                            ))
                        }
                    </select>
                </div>

                <div className="mt-4 d-flex justify-content-between align-items-center user-form-actions">
                    {
                        esEdicion && onDelete &&
                        <button type="button" className="btn btn-danger" onClick={onDelete}>Eliminar</button>
                    }
                    <button type="submit" className="btn btn-dark">
                        {esEdicion ? "Guardar Cambios" : "Guardar Usuario"}
                    </button>
                </div>

                <div className="mt-3">
                    <AlertMessage type={mensajeAlerta?.type} titulo={mensajeAlerta?.titulo} message={mensajeAlerta?.message} onClose={() => setMensajeAlerta(null)} />
                </div>
            </form>
        </div>
    )
}