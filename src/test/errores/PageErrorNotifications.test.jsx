import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ErrorState } from "../../components/ErrorState"
import {
    PageErrorNotificationsProvider,
    PageErrorToast
} from "../../components/PageErrorNotifications"

describe("PageErrorNotifications", () => {
    it("consolida los fallos de lectura en un solo toast con los detalles de cada error", async () => {
        render(
            <PageErrorNotificationsProvider>
                <PageErrorToast />
                <ErrorState
                    error={new Error("falló productos")}
                    contexto="cargar-productos"
                    operacion="leer"
                />
                <ErrorState
                    error={new Error("falló categorías")}
                    contexto="cargar-categorias"
                    operacion="leer"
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

})
