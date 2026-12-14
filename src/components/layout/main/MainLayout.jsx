import { Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { NavBar } from "./NavBar";
import { Footer } from "./Footer";
import { PageErrorToast } from "../../PageErrorNotifications";

export function MainLayout(){
    const { pathname } = useLocation()
    const esAdministracion = pathname.startsWith("/admin")

    if (esAdministracion) {
        return (
            <>
                <Outlet />
                <PageErrorToast />
            </>
        )
    }

    return(
        <>
        <NavBar/>
        <main style={{minHeight:"90vh"}}>
            <Outlet/>
        </main>
        <Footer/>
        <PageErrorToast />
        </>
    )
}