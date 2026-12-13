import { MENSAJES_ERROR, MENSAJES_CONTEXTO } from "../constants/mensajesError"

const CODIGOS_RED = new Set([
    "ERR_NETWORK",
    "ERR_CANCELED",
    "ECONNABORTED",
    "ETIMEDOUT",
    "ECONNREFUSED",
    "ENOTFOUND"
])

// Los mensajes de validación del backend se muestran solo si parecen escritos
// para una persona. Cualquier rastro técnico se descarta.
const PATRON_TECNICO = /(exception|stack\s*trace|traceback|sqlstate|java\.|org\.|com\.|null|undefined|timeout|token|bearer|http\s*\d|err_[a-z]|econn|internal server)/i

function normalizarContexto(contexto) {
    if (typeof contexto === "string") {
        return { clave: contexto, operacion: undefined }
    }

    return {
        clave: contexto?.contexto ?? contexto?.clave,
        operacion: contexto?.operacion
    }
}

function esErrorDeRed(error) {
    if (error?.sinRespuesta === true) return true
    if (error?.codigoRed && CODIGOS_RED.has(error.codigoRed)) return true
    return false
}

function categoriaTecnica(error, clave, operacion) {
    const status = Number(error?.status) || null
    const code = error?.code ?? null

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return "sin_conexion"
    }

    if (status === 401) {
        return clave === "login" ? "credenciales_invalidas" : "sesion_vencida"
    }

    if (status === 403) return "sin_permisos"

    if (code === "GOOGLE_NO_CONFIGURADO") return "google_no_disponible"
    if (code === "PEDIDO_INVALIDO") return "transicion_pedido_no_permitida"
    if (code === "CONFLICTO_STOCK") return "conflicto_stock"
    if (code === "PERFIL_INCOMPLETO") return "perfil_incompleto"
    if (code === "PEDIDO_NO_ENCONTRADO") return "no_encontrado"

    if (status === 404) return "no_encontrado"
    if (status === 429) return "demasiados_intentos"
    if (status >= 500) return "servidor_no_disponible"
    if (status === 400 || status === 422) return "datos_invalidos"

    if (esErrorDeRed(error)) return "servidor_no_disponible"

    if (operacion === "escribir") return "no_se_pudo_guardar"
    if (operacion === "leer") return "no_se_pudo_cargar"

    return "error_inesperado"
}

/**
 * Convierte cualquier error técnico en una situación comprensible para la
 * persona usuaria.
 *
 * @param {unknown} error Error de axios/servicio o error ya clasificado.
 * @param {{ contexto?: string, operacion?: "leer" | "escribir" } | string} [contexto]
 * @returns {{ tipo: string, titulo: string, mensaje: string, accion: string | null, reintentable: boolean }}
 */
export function clasificarError(error, contexto = {}) {
    const { clave, operacion } = normalizarContexto(contexto)

    // Permite pasar un resultado ya clasificado sin volver a inspeccionarlo.
    if (error?.tipo && MENSAJES_ERROR[error.tipo]) {
        return {
            tipo: error.tipo,
            titulo: error.titulo ?? MENSAJES_ERROR[error.tipo].titulo,
            mensaje: error.mensaje ?? MENSAJES_ERROR[error.tipo].mensaje,
            accion: error.accion ?? MENSAJES_ERROR[error.tipo].accion,
            reintentable: error.reintentable ?? MENSAJES_ERROR[error.tipo].reintentable
        }
    }

    const tipo = categoriaTecnica(error, clave, operacion)
    const base = MENSAJES_ERROR[tipo] ?? MENSAJES_ERROR.error_inesperado
    const especifico = clave ? MENSAJES_CONTEXTO[clave]?.[tipo] : null

    return {
        tipo,
        titulo: especifico?.titulo ?? base.titulo,
        mensaje: especifico?.mensaje ?? base.mensaje,
        accion: especifico?.accion ?? base.accion,
        reintentable: especifico?.reintentable ?? base.reintentable
    }
}

/**
 * Atajo para páginas que ya usan una alerta de texto simple.
 */
export function mensajeDeError(error, contexto, porDefecto = "") {
    if (!error) return porDefecto
    return clasificarError(error, contexto).mensaje || porDefecto
}

/**
 * Devuelve los mensajes de validación que sí son legibles para una persona.
 * No expone códigos, stacks ni detalles internos.
 */
export function detalleValidacion(error) {
    const errores = Array.isArray(error?.errores) ? error.errores : []

    return errores
        .map((item) => item?.mensaje ?? item?.message)
        .filter((texto) => typeof texto === "string")
        .map((texto) => texto.trim())
        .filter((texto) => texto && !PATRON_TECNICO.test(texto))
}

/**
 * Mensaje de validación legible o, si no hay detalles seguros, el mensaje
 * amigable de la categoría. Nunca devuelve el `message` crudo del backend.
 */
export function mensajeValidacion(error, contexto) {
    const detalles = detalleValidacion(error)

    if (detalles.length > 0) return detalles.join(" ")

    return clasificarError(error, contexto).mensaje
}
