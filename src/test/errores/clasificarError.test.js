import { afterEach, describe, expect, it, vi } from "vitest"
import {
    clasificarError,
    detalleValidacion,
    mensajeValidacion
} from "../../utils/clasificarError"
import { MENSAJES_ERROR } from "../../constants/mensajesError"

// Construye un error con la misma forma que normaliza src/services/api.js.
const errorApi = ({ status = null, code = null, sinRespuesta = false, errores = [] } = {}) =>
    Object.assign(new Error("detalle tecnico interno"), {
        status,
        code,
        sinRespuesta,
        errores
    })

afterEach(() => {
    vi.restoreAllMocks()
})

describe("clasificarError", () => {
    it("trata un 401 en el login como credenciales incorrectas", () => {
        const resultado = clasificarError(errorApi({ status: 401 }), { contexto: "login" })

        expect(resultado.tipo).toBe("credenciales_invalidas")
        expect(resultado.mensaje).toBe("Correo o contraseña incorrectos.")
    })

    it("trata un 401 fuera del login como sesión vencida", () => {
        const resultado = clasificarError(errorApi({ status: 401 }), { contexto: "cargar-perfil" })

        expect(resultado.tipo).toBe("sesion_vencida")
        expect(resultado.titulo).toBe("Tu sesión venció")
    })

    it("trata un 403 como falta de permisos", () => {
        const resultado = clasificarError(errorApi({ status: 403 }))

        expect(resultado.tipo).toBe("sin_permisos")
    })

    it("trata un 404 como contenido no encontrado", () => {
        const resultado = clasificarError(errorApi({ status: 404 }))

        expect(resultado.tipo).toBe("no_encontrado")
    })

    it("reconoce el código de pedido no encontrado", () => {
        const resultado = clasificarError(errorApi({ status: 404, code: "PEDIDO_NO_ENCONTRADO" }))

        expect(resultado.tipo).toBe("no_encontrado")
    })

    it("trata un 500 como tienda no disponible", () => {
        const resultado = clasificarError(errorApi({ status: 500 }))

        expect(resultado.tipo).toBe("servidor_no_disponible")
    })

    it("trata un 429 como demasiados intentos", () => {
        const resultado = clasificarError(errorApi({ status: 429 }))

        expect(resultado.tipo).toBe("demasiados_intentos")
    })

    it("trata un 400 o 422 como datos inválidos", () => {
        expect(clasificarError(errorApi({ status: 400 })).tipo).toBe("datos_invalidos")
        expect(clasificarError(errorApi({ status: 422 })).tipo).toBe("datos_invalidos")
    })

    it("distingue un conflicto de stock y un perfil incompleto", () => {
        expect(clasificarError(errorApi({ code: "CONFLICTO_STOCK" })).tipo).toBe("conflicto_stock")
        expect(clasificarError(errorApi({ code: "PERFIL_INCOMPLETO" })).tipo).toBe("perfil_incompleto")
    })

    it("reconoce Google no configurado y transiciones de pedido inválidas", () => {
        expect(clasificarError(errorApi({ code: "GOOGLE_NO_CONFIGURADO" })).tipo).toBe("google_no_disponible")
        expect(clasificarError(errorApi({ code: "PEDIDO_INVALIDO" })).tipo).toBe("transicion_pedido_no_permitida")
    })

    it("detecta una caída de red aunque no haya status", () => {
        const resultado = clasificarError(errorApi({ sinRespuesta: true }), { operacion: "leer" })

        expect(resultado.tipo).toBe("servidor_no_disponible")
    })

    it("detecta que no hay conexión desde el navegador", () => {
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false)

        expect(clasificarError(errorApi()).tipo).toBe("sin_conexion")
    })

    it("usa no_se_pudo_cargar al leer sin status y no_se_pudo_guardar al escribir", () => {
        expect(clasificarError(errorApi(), { operacion: "leer" }).tipo).toBe("no_se_pudo_cargar")
        expect(clasificarError(errorApi(), { operacion: "escribir" }).tipo).toBe("no_se_pudo_guardar")
    })

    it("aplica los textos específicos del contexto", () => {
        const resultado = clasificarError(errorApi(), {
            contexto: "cargar-productos",
            operacion: "leer"
        })

        expect(resultado.tipo).toBe("no_se_pudo_cargar")
        expect(resultado.titulo).toBe("No pudimos cargar los productos")
    })

    it("nunca devuelve el mensaje técnico original", () => {
        const resultado = clasificarError(errorApi({ status: 500 }))

        expect(resultado.mensaje).not.toBe("detalle tecnico interno")
        expect(resultado.mensaje).toBe(MENSAJES_ERROR.servidor_no_disponible.mensaje)
    })

    it("acepta un resultado ya clasificado sin volver a inspeccionarlo", () => {
        const resultado = clasificarError({ tipo: "no_encontrado" })

        expect(resultado.tipo).toBe("no_encontrado")
        expect(resultado.titulo).toBe("No encontramos esto")
    })
})

describe("detalleValidacion", () => {
    it("conserva solo los mensajes legibles para una persona", () => {
        const error = errorApi({
            status: 400,
            errores: [
                { campo: "correo", mensaje: "El correo ya está registrado." },
                { campo: "password", mensaje: "java.lang.NullPointerException" },
                { campo: "rut", mensaje: "  " },
                { campo: "nombre", mensaje: "SQLSTATE 23000" }
            ]
        })

        expect(detalleValidacion(error)).toEqual(["El correo ya está registrado."])
    })

    it("devuelve una lista vacía cuando no hay detalles", () => {
        expect(detalleValidacion(errorApi())).toEqual([])
        expect(detalleValidacion(null)).toEqual([])
    })
})

describe("mensajeValidacion", () => {
    it("prioriza las validaciones legibles del backend", () => {
        const error = errorApi({
            status: 400,
            errores: [{ campo: "correo", mensaje: "El correo ya está registrado." }]
        })

        expect(mensajeValidacion(error, { operacion: "escribir" })).toBe("El correo ya está registrado.")
    })

    it("cae al mensaje amigable cuando no hay validaciones seguras", () => {
        const error = errorApi({
            status: 400,
            errores: [{ campo: "password", mensaje: "java.lang.NullPointerException" }]
        })

        expect(mensajeValidacion(error, { contexto: "guardar-usuario", operacion: "escribir" }))
            .toBe("Hay campos que necesitan corrección. Revisa la información e inténtalo de nuevo.")
    })
})
