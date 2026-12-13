import { useCallback, useEffect, useRef, useState } from "react"
import { obtenerRegionesComunas } from "../services/regionComunaService"
import { obtenerPerfil, obtenerRolesUsuario, obtenerUsuarioId } from "../services/usuarioService"
import { validarRut, descomponerRut } from "../utils/rut"


const formularioVacio = {
    nombres: "",
    aPaterno: "",
    aMaterno: "",
    rut: "",
    correo: "",
    correoConfirm: "",
    password: "",
    passwordConfirm: "",
    telefono: "",
    fechaNacimiento: "",
    direccion: "",
    idRegion: "",
    idComuna: "",
    idRolUsuario: ""
}

export function useUsuarioForm({ idUsuario, esAdmin = false, esPropio = false, esOAuth = false }) {

    const esEdicion = Boolean(idUsuario)

    const [regionesComunas, setRegionesComunas] = useState([])
    const [roles, setRoles] = useState([])
    const [comunas, setComunas] = useState([])
    const [formulario, setFormulario] = useState(formularioVacio)
    const [mensajeAlerta, setMensajeAlerta] = useState(null)
    const [errorCarga, setErrorCarga] = useState(null)
    const [intentoCarga, setIntentoCarga] = useState(0)

    // Última lista de regiones disponible para derivar la región de una comuna
    // sin volver a disparar la carga del usuario cada vez que cambia.
    const regionesRef = useRef([])

    useEffect(() => {
        regionesRef.current = regionesComunas
    }, [regionesComunas])

    const reintentarCarga = () => setIntentoCarga((valor) => valor + 1)

    const registrarErrorCarga = (error, contexto) => {
        const etiquetas = {
            "cargar-regiones": "regiones y comunas",
            "cargar-roles": "roles",
            "cargar-perfil": "usuario"
        }

        console.error(`Error al cargar ${etiquetas[contexto] ?? contexto}`, error)
        setErrorCarga({ error, contexto })
    }

    const cargarRegiones = useCallback(async () => {
        try{
            const data = await obtenerRegionesComunas()
            setRegionesComunas(data)
            setErrorCarga((actual) => actual?.contexto === "cargar-regiones" ? null : actual)
        }catch(error){
            registrarErrorCarga(error, "cargar-regiones")
        }
    }, [])

    const cargarRoles = useCallback(async () => {
        try{
            const data = await obtenerRolesUsuario()
            setRoles(data)
            setErrorCarga((actual) => actual?.contexto === "cargar-roles" ? null : actual)
        }catch(error){
            registrarErrorCarga(error, "cargar-roles")
        }
    }, [])

    // Carga los datos del usuario para edición. No depende de que las regiones
    // hayan cargado: un fallo en esa consulta no debe dejar el formulario vacío.
    const cargarUsuario = useCallback(async () => {
        try{
            const data = esPropio
                ? await obtenerPerfil()
                : await obtenerUsuarioId(idUsuario)

            const idComuna = data.comuna?.idComuna ?? data.idComuna ?? null
            const idRegion = data.region?.idRegion ?? data.comuna?.idRegion ?? null

            const idRolUsuario = data.rolDetalle?.idRolUsuario ?? data.rol?.idRolUsuario ?? null

            setFormulario({
                nombres: data.nombres || "",
                aPaterno: data.aPaterno || "",
                aMaterno: data.aMaterno || "",
                rut: data.rut != null ? `${data.rut}${data.dv ?? ""}` : "",
                correo: data.correo || "",
                correoConfirm: data.correo || "",
                password: "",
                passwordConfirm: "",
                telefono: data.telefono != null ? String(data.telefono) : "",
                fechaNacimiento: data.fechaNacimiento || "",
                direccion: data.direccion || "",
                idRegion: idRegion != null ? String(idRegion) : "",
                idComuna: idComuna != null ? String(idComuna) : "",
                idRolUsuario: idRolUsuario != null ? String(idRolUsuario) : ""
            })

            const region = regionesRef.current.find((r) => r.idRegion == idRegion)
            setComunas(region?.comunas ?? [])
            setErrorCarga((actual) => actual?.contexto === "cargar-perfil" ? null : actual)
        }catch(error){
            registrarErrorCarga(error, "cargar-perfil")
        }
    }, [esPropio, idUsuario])

    useEffect(() => {
        cargarRegiones()
    }, [cargarRegiones, intentoCarga])

    useEffect(() => {
        cargarRoles()
    }, [cargarRoles, intentoCarga])

    useEffect(() => {
        if (esEdicion) cargarUsuario()
    }, [esEdicion, cargarUsuario, intentoCarga])

    // Si la respuesta del usuario trajo la comuna pero no la región, se deriva
    // cuando las regiones terminan de cargar (o al reintentar).
    useEffect(() => {
        if (!formulario.idComuna || formulario.idRegion || regionesComunas.length === 0) return

        const region = regionesComunas.find((r) =>
            r.comunas?.some((c) => String(c.idComuna) === String(formulario.idComuna))
        )

        if (region) {
            setFormulario((prev) => ({ ...prev, idRegion: String(region.idRegion) }))
            setComunas(region.comunas ?? [])
        }
    }, [regionesComunas, formulario.idComuna, formulario.idRegion])

    const handleChange = (e)=>{
        const {name, value} = e.target
        const esCorreo = name === "correo" || name === "correoConfirm"
        const valor = esCorreo ? value.toLowerCase() : value

        setFormulario((prev)=>({
            ...prev,
            [name]: valor
        }))

        if(name === "idRegion"){
            setFormulario((prev) => ({...prev, idComuna: ""}))
            const region = regionesComunas.find((item) => item.idRegion == value)
            setComunas(region ? region.comunas : [])
        }
    }

    const handleChangeRut = (e)=>{
        const valor = e.target.value.replace(/[.\-\s]/g, "").replace(/[^0-9kK]/g, "").toUpperCase()

        setFormulario((prev) => ({
            ...prev,
            rut: valor
        }))
    }

    const construirPayload = () => {
        setMensajeAlerta(null)

        // Nombres y apellidos
        const datosPersonales = [
            ["nombres", "El nombre es obligatorio"],
            ["aPaterno", "El apellido paterno es obligatorio"]
        ]

        for(const [campo, mensaje] of datosPersonales){
            if(!formulario[campo].trim()){
                setMensajeAlerta({type: "danger", message: mensaje})
                return null
            }
        }

        if([formulario.nombres, formulario.aPaterno, formulario.aMaterno].some((v) => v.length > 50)){
            setMensajeAlerta({type: "danger", message: "Nombres y apellidos no pueden superar los 50 caracteres."})
            return null
        }

        // RUN (opcional)
        const rutLimpio = formulario.rut ? formulario.rut.trim() : ""

        if(rutLimpio){
            if(rutLimpio.length < 7 || rutLimpio.length > 9){
                setMensajeAlerta({type: "danger", message: "El RUN debe tener entre 7 y 9 caracteres."})
                return null
            }

            if(!validarRut(rutLimpio)){
                setMensajeAlerta({type: "danger", message: "El RUN ingresado no es válido."})
                return null
            }
        }

        // Correo
        if(!formulario.correo.trim()){
            setMensajeAlerta({type: "danger", message: "El correo es obligatorio."})
            return null
        }

        if(formulario.correo !== formulario.correoConfirm){
            setMensajeAlerta({type: "danger", message: "Los correos no coinciden."})
            return null
        }

        // Las cuentas Google pueden completar el perfil sin crear una contraseña.
        const permitePasswordVacio = esEdicion && esPropio && esOAuth
        if(!formulario.password && !permitePasswordVacio){
            setMensajeAlerta({type: "danger", message: "La contraseña es obligatoria."})
            return null
        }

        if(formulario.password && (formulario.password.length < 8 || formulario.password.length > 72)){
            setMensajeAlerta({type: "danger", message: "La contraseña debe tener entre 8 y 72 caracteres."})
            return null
        }

        if(formulario.password && formulario.password !== formulario.passwordConfirm){
            setMensajeAlerta({type: "danger", message: "Las contraseñas no coinciden."})
            return null
        }

        // Teléfono
        if(formulario.telefono && !/^\+?\d{8,9}$/.test(formulario.telefono.trim())){
            setMensajeAlerta({type: "danger", message: "El teléfono no es válido."})
            return null
        }


        // Dirección
        if(!formulario.direccion.trim()){
            setMensajeAlerta({type: "danger", message: "La dirección es obligatoria."})
            return null
        }

        if(formulario.direccion.length > 300){
            setMensajeAlerta({type: "danger", message: "La dirección no puede superar los 300 caracteres."})
            return null
        }

        // Región y comuna
        if(formulario.idRegion === ""){
            setMensajeAlerta({type: "danger", message: "Seleccione una región."})
            return null
        }

        if(formulario.idComuna === ""){
            setMensajeAlerta({type: "danger", message: "Seleccione una comuna."})
            return null
        }

        // Rol (solo admin)
        if(esAdmin && formulario.idRolUsuario === ""){
            setMensajeAlerta({type: "danger", message: "Seleccione un tipo de usuario."})
            return null
        }

        const {rut, dv} = rutLimpio ? descomponerRut(rutLimpio) : { rut: null, dv: null }
        const correo = formulario.correo.trim()

        // UsuarioDTORequest exige nombre, apellido y email por validación, y el
        // servicio persiste nombres, aPaterno, aMaterno y correo.
        const payload = {
            nombre: formulario.nombres.trim(),
            apellido: formulario.aPaterno.trim(),
            email: correo,
            nombres: formulario.nombres.trim(),
            aPaterno: formulario.aPaterno.trim(),
            aMaterno: formulario.aMaterno.trim(),
            rut,
            dv,
            fechaNacimiento: formulario.fechaNacimiento || null,
            direccion: formulario.direccion.trim(),
            correo,
            telefono: formulario.telefono ? formulario.telefono.trim() : null,
            idRegion: Number(formulario.idRegion),
            idComuna: Number(formulario.idComuna)
        }

        if(formulario.password){
            payload.password = formulario.password
        }

        // El registro público no permite elegir rol y el servicio tampoco lo
        // cambia al actualizar el perfil, así que sólo admin lo envía.
        if(esAdmin){
            payload.idRolUsuario = Number(formulario.idRolUsuario)
        }

        return payload
    }

    const limpiarFormulario = () => {
        setFormulario(formularioVacio)
        setComunas([])
    }

    return {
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
        construirPayload,
        limpiarFormulario
    }
}