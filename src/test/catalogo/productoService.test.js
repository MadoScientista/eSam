/**
 * Tests unitarios de `src/services/productoService.js`.
 *
 * La capa de servicios es la encargada de traducir las operaciones del dominio
 * (listar productos, crear, editar, gestionar stock e imágenes) a llamadas HTTP
 * contra el backend. Por eso cada test verifica tres cosas:
 *
 * 1. Que se use el método HTTP correcto (GET, POST, PUT o DELETE).
 * 2. Que la ruta y los parámetros enviados coincidan con el contrato del backend.
 * 3. Que el servicio devuelva `response.data` en lugar de la respuesta completa
 *    de axios, para que las páginas reciban solo los datos.
 *
 * No se levanta un servidor real: se reemplaza la instancia `api` de axios por
 * funciones espía, de modo que estos tests son rápidos y deterministas.
 */

import { beforeEach, describe, expect, it, vi } from "vitest"

// Se mockea el módulo `services/api` antes de importar el servicio. Vitest eleva
// esta llamada al inicio del archivo, por lo que `productoService` recibe una
// instancia falsa de axios cuyos métodos podemos inspeccionar con `expect`.
vi.mock("../../services/api", () => ({
    api: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn()
    }
}))

import { api } from "../../services/api"
import {
    actualizarProducto,
    aumentarStock,
    crearProducto,
    disminuirStock,
    eliminarImagenProducto,
    eliminarProducto,
    eliminarTodasImagenesProducto,
    marcarImagenPrincipal,
    obtenerImagenesProducto,
    obtenerProductoPorId,
    obtenerProductos,
    obtenerProductosPorMarca,
    obtenerProductosPorNombre,
    obtenerProductosPorPrecio,
    setearStock,
    subirImagenProducto
} from "../../services/productoService"

describe("productoService", () => {
    beforeEach(() => {
        // Limpia llamadas e implementaciones entre tests para que cada caso
        // parta de un estado conocido y no dependa del orden de ejecución.
        vi.resetAllMocks()
    })

    // GET /productos: entrega el catálogo completo y el servicio debe devolver
    // el arreglo de productos que viene en `response.data`.
    describe("obtenerProductos", () => {
        it("obtiene la lista desde /productos", async () => {
            const productos = [{ idProducto: 1 }, { idProducto: 2 }]
            api.get.mockResolvedValue({ data: productos })

            const resultado = await obtenerProductos()

            expect(api.get).toHaveBeenCalledWith("/productos")
            expect(resultado).toEqual(productos)
        })
    })

    // GET /productos/:id: el backend usa el id numérico del producto (no el sku)
    // y el detalle se devuelve tal como llega en `response.data`.
    describe("obtenerProductoPorId", () => {
        it("obtiene un producto por su id numérico", async () => {
            const producto = { idProducto: 7, nombre: "Zapatilla" }
            api.get.mockResolvedValue({ data: producto })

            const resultado = await obtenerProductoPorId(7)

            expect(api.get).toHaveBeenCalledWith("/productos/7")
            expect(resultado).toEqual(producto)
        })
    })

    // GET /productos/marca/:marca: la marca viaja en la ruta, por lo que debe
    // ir codificada para soportar espacios y caracteres especiales.
    describe("obtenerProductosPorMarca", () => {
        it("codifica la marca en la ruta", async () => {
            api.get.mockResolvedValue({ data: [] })

            await obtenerProductosPorMarca("Nike Pro")

            expect(api.get).toHaveBeenCalledWith("/productos/marca/Nike%20Pro")
        })
    })

    // GET /productos/precio: el rango se envía como query params (`min` y `max`)
    // en lugar de formar parte de la ruta.
    describe("obtenerProductosPorPrecio", () => {
        it("envía el rango de precio como parámetros", async () => {
            api.get.mockResolvedValue({ data: [] })

            await obtenerProductosPorPrecio(1000, 5000)

            expect(api.get).toHaveBeenCalledWith("/productos/precio", {
                params: { min: 1000, max: 5000 }
            })
        })
    })

    // GET /productos/nombre: la búsqueda por texto también usa query params para
    // que el backend filtre por coincidencia de nombre.
    describe("obtenerProductosPorNombre", () => {
        it("envía el nombre como parámetro", async () => {
            api.get.mockResolvedValue({ data: [] })

            await obtenerProductosPorNombre("zapatilla")

            expect(api.get).toHaveBeenCalledWith("/productos/nombre", {
                params: { nombre: "zapatilla" }
            })
        })
    })

    // POST /productos: crea un producto enviando el DTO en el cuerpo y devuelve
    // el producto persistido (el que incluye el id asignado por el backend).
    describe("crearProducto", () => {
        it("envía el producto por POST a /productos", async () => {
            const producto = { nombre: "Polera", precio: 9990 }
            api.post.mockResolvedValue({ data: { idProducto: 1, ...producto } })

            const resultado = await crearProducto(producto)

            expect(api.post).toHaveBeenCalledWith("/productos", producto)
            expect(resultado).toEqual({ idProducto: 1, ...producto })
        })
    })

    // POST /productos/:id: el backend actualiza con POST (no con PUT) y recibe
    // el id numérico en la ruta junto con los campos modificados en el cuerpo.
    describe("actualizarProducto", () => {
        it("actualiza con POST e id numérico en la ruta", async () => {
            const producto = { nombre: "Polera nueva" }
            api.post.mockResolvedValue({ data: producto })

            await actualizarProducto(3, producto)

            expect(api.post).toHaveBeenCalledWith("/productos/3", producto)
        })
    })

    // DELETE /productos/:id: elimina el producto indicado por su id. El backend
    // responde sin cuerpo útil (`data: null`), por lo que solo se valida la ruta.
    describe("eliminarProducto", () => {
        it("elimina por DELETE con el id en la ruta", async () => {
            api.delete.mockResolvedValue({ data: null })

            await eliminarProducto(9)

            expect(api.delete).toHaveBeenCalledWith("/productos/9")
        })
    })

    // GET /productos/:id/imagenes: lista las imágenes asociadas al producto y
    // devuelve el arreglo recibido en `response.data`.
    describe("obtenerImagenesProducto", () => {
        it("lista las imágenes del producto", async () => {
            const imagenes = [{ idImagenProducto: 1, url: "a.png" }]
            api.get.mockResolvedValue({ data: imagenes })

            const resultado = await obtenerImagenesProducto(2)

            expect(api.get).toHaveBeenCalledWith("/productos/2/imagenes")
            expect(resultado).toEqual(imagenes)
        })
    })

    // POST /productos/:id/imagenes: sube un archivo como multipart/form-data.
    // El test inspecciona los argumentos reales de la llamada para comprobar
    // que se construyó un FormData y que el archivo va en el campo "file".
    describe("subirImagenProducto", () => {
        it("envía multipart/form-data con el campo file", async () => {
            const archivo = new File(["contenido"], "foto.png", { type: "image/png" })
            api.post.mockResolvedValue({ data: { idImagenProducto: 1 } })

            await subirImagenProducto(4, archivo)

            const [ruta, formData] = api.post.mock.calls[0]

            expect(ruta).toBe("/productos/4/imagenes")
            expect(formData).toBeInstanceOf(FormData)
            expect(formData.get("file")).toBe(archivo)
        })
    })

    // DELETE /productos/:id/imagenes/:idImagen: elimina una imagen puntual del
    // producto; ambos ids forman parte de la ruta.
    describe("eliminarImagenProducto", () => {
        it("elimina una imagen concreta del producto", async () => {
            api.delete.mockResolvedValue({ data: null })

            await eliminarImagenProducto(4, 8)

            expect(api.delete).toHaveBeenCalledWith("/productos/4/imagenes/8")
        })
    })

    // DELETE /productos/:id/imagenes: elimina todas las imágenes del producto
    // de una sola vez (ruta sin id de imagen).
    describe("eliminarTodasImagenesProducto", () => {
        it("elimina todas las imágenes del producto", async () => {
            api.delete.mockResolvedValue({ data: null })

            await eliminarTodasImagenesProducto(4)

            expect(api.delete).toHaveBeenCalledWith("/productos/4/imagenes")
        })
    })

    // PUT /productos/:id/stock/setear: fija el stock a un valor exacto. El nuevo
    // stock viaja como query param y el cuerpo va vacío (`null`).
    describe("setearStock", () => {
        it("fija el stock exacto como parámetro", async () => {
            api.put.mockResolvedValue({ data: { stock: 20 } })

            await setearStock(5, 20)

            expect(api.put).toHaveBeenCalledWith(
                "/productos/5/stock/setear",
                null,
                { params: { stock: 20 } }
            )
        })
    })

    // PUT /productos/:id/stock/aumentar: incrementa el stock en una cantidad de
    // unidades enviada como query param.
    describe("aumentarStock", () => {
        it("aumenta el stock con las unidades como parámetro", async () => {
            api.put.mockResolvedValue({ data: { stock: 15 } })

            await aumentarStock(5, 5)

            expect(api.put).toHaveBeenCalledWith(
                "/productos/5/stock/aumentar",
                null,
                { params: { unidades: 5 } }
            )
        })
    })

    // PUT /productos/:id/stock/disminuir: reduce el stock en una cantidad de
    // unidades enviada como query param.
    describe("disminuirStock", () => {
        it("disminuye el stock con las unidades como parámetro", async () => {
            api.put.mockResolvedValue({ data: { stock: 3 } })

            await disminuirStock(5, 2)

            expect(api.put).toHaveBeenCalledWith(
                "/productos/5/stock/disminuir",
                null,
                { params: { unidades: 2 } }
            )
        })
    })

    // PUT /productos/:id/imagenes/:idImagen/principal: marca la imagen elegida
    // como principal del producto; no requiere cuerpo ni parámetros extra.
    describe("marcarImagenPrincipal", () => {
        it("marca la imagen como principal", async () => {
            api.put.mockResolvedValue({ data: null })

            await marcarImagenPrincipal(6, 11)

            expect(api.put).toHaveBeenCalledWith("/productos/6/imagenes/11/principal")
        })
    })
})
