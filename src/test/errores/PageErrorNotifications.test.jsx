import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ErrorState } from "../../components/ErrorState"
import {
    PageErrorNotificationsProvider,
    PageErrorToast
} from "../../components/PageErrorNotifications"

const errorApi = (status) => Object.assign(new Error("detalle interno"), { status })

describe("PageErrorNotifications", () => {
    it("consolida los fallos de lectura en un solo toast con los detalles de cada error", async () => {
        render(
            <PageErrorNotificationsProvider>
                <PageErrorToast />
                <ErrorState
                    error={new Error("falló productos")}
                    contexto="cargar-productos"
                    operacion="leer"
                    onRetry={vi.fn()}
                />
                <ErrorState
                    error={new Error("falló categorías")}
                    contexto="cargar-categorias"
                    operacion="leer"
                    onRetry={vi.fn()}
                />
            </PageErrorNotificationsProvider>
        )

        const toast = await screen.findByRole("alert")
        expect(screen.getAllByRole("alert")).toHaveLength(1)
        expect(toast).toHaveTextContent("No pudimos cargar los productos")
        expect(toast).toHaveTextContent("No pudimos cargar las categorías")
        expect(toast).toHaveTextContent("Recarga la página")
        expect(screen.queryAllByRole("button")).toHaveLength(0)
    })

    it("muestra cuando un producto no existe sin sugerir recargar", async () => {
        render(
            <PageErrorNotificationsProvider>
                <PageErrorToast />
                <ErrorState
                    error={errorApi(404)}
                    contexto="cargar-producto"
                    operacion="leer"
                />
            </PageErrorNotificationsProvider>
        )

        const toast = await screen.findByRole("alert")
        expect(toast).toHaveTextContent("No encontramos este producto")
        expect(toast).toHaveTextContent("Puede que ya no esté disponible")
        expect(toast).not.toHaveTextContent("Recarga la página")
    })

    it("muestra cuando la persona no tiene permisos", async () => {
        render(
            <PageErrorNotificationsProvider>
                <PageErrorToast />
                <ErrorState error={errorApi(403)} contexto="cargar-producto" operacion="leer" />
            </PageErrorNotificationsProvider>
        )

        const toast = await screen.findByRole("alert")
        expect(toast).toHaveTextContent("No tienes acceso")
        expect(toast).toHaveTextContent("No tienes permisos para ver esta sección")
    })

    it("mantiene los errores de escritura en el componente", () => {
        render(
            <PageErrorNotificationsProvider>
                <PageErrorToast />
                <ErrorState
                    error={new Error("falló guardar")}
                    contexto="guardar-producto"
                    operacion="escribir"
                    onRetry={vi.fn()}
                />
            </PageErrorNotificationsProvider>
        )

        expect(screen.getByRole("alert")).toHaveTextContent("No pudimos guardar")
    })
})
