import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CategoryBanner } from "../components/CategoryBanner";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { ProductCarousel } from "../components/ProductCarousel";
import { obtenerCategorias } from "../services/categoriaService";
import { obtenerProductos } from "../services/productoService";
import { idsCategoriaConDescendientes } from "../utils/categoria";
import { productosDeCategoria } from "../utils/producto";

export function Category(){

    const navigate = useNavigate()

    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [errorDatos, setErrorDatos] = useState(null)
    const [cargandoDatos, setCargandoDatos] = useState(true)

    const cargarDatos = useCallback(async () => {
        setErrorDatos(null)
        setCargandoDatos(true)

        try{
            // Ambas consultas se resuelven juntas: la página necesita las
            // categorías para los títulos y los productos para las filas.
            const [categoriasData, productosData] = await Promise.all([
                obtenerCategorias(),
                obtenerProductos()
            ])

            setCategories(categoriasData)
            setProducts(productosData)
        }catch(error){
            console.error("Error al cargar categorias", error)
            setErrorDatos(error)
        }finally{
            setCargandoDatos(false)
        }
    }, [])

    useEffect(() => {
        cargarDatos()
    }, [cargarDatos])

    // Arriba van los accesos rápidos y abajo un bloque por categoría, así que
    // ambas listas parten de las mismas categorías raíz.
    const raices = useMemo(
        () => categories.filter((c) => c.idCategoriaPadre == null),
        [categories]
    )

    // Cada bloque reúne los productos de su categoría y de sus subcategorías. Las
    // categorías sin productos no se muestran para no dejar un título solo.
    const secciones = useMemo(
        () => raices
            .map((categoria) => {
                const ids = idsCategoriaConDescendientes(categories, categoria.idCategoria)

                return {
                    categoria,
                    products: productosDeCategoria(products, [...ids])
                }
            })
            .filter((s) => s.products.length > 0),
        [raices, categories, products]
    )

    return (
        <>
            <div className="container esam-page">
                <h2 className="esam-page-title mb-4">Categorías</h2>

                {errorDatos ? (
                    <ErrorState
                        error={errorDatos}
                        contexto="cargar-categorias"
                        operacion="leer"
                        onRetry={cargarDatos}
                    />
                ) : (
                    <>
                        {cargandoDatos ? (
                            <p role="status" aria-live="polite">Cargando categorías...</p>
                        ) : (
                            <>
                                <CategoryBanner categories={raices}/>

                                {
                                    secciones.map((s) => {
                                        return (
                                            <section className="mb-5" key={s.categoria.idCategoria}>
                                                <div className="d-flex align-items-center justify-content-between mb-3">
                                                    <h3 className="mb-0 text-capitalize">{s.categoria.nombre}</h3>
                                                    <button
                                                        type="button"
                                                        className="btn btn-link btn-sm p-0"
                                                        onClick={() => navigate(`/productos?categoria=${s.categoria.idCategoria}`)}
                                                    >
                                                        Ver todo
                                                    </button>
                                                </div>
                                                <ProductCarousel products={s.products}/>
                                            </section>
                                        )
                                    })
                                }

                                {
                                    categories.length > 0 && secciones.length === 0 &&
                                    <EmptyState
                                        icono="bi-box-seam"
                                        titulo="Sin productos por ahora"
                                        mensaje="Todavía no hay productos publicados en las categorías."
                                    />
                                }

                                {
                                    categories.length === 0 &&
                                    <EmptyState
                                        icono="bi-tags"
                                        titulo="Todavía no hay categorías"
                                        mensaje="Vuelve pronto para explorar el catálogo."
                                    />
                                }
                            </>
                        )}
                    </>
                )}
            </div> 
        </>
    )
}
