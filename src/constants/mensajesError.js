// Catálogo central de mensajes visibles para la persona usuaria.
// Ninguna página debe construir sus propios textos técnicos: pide la categoría
// al clasificador y muestra el resultado de este catálogo.

export const MENSAJES_ERROR = {
    sin_conexion: {
        titulo: "Sin conexión",
        mensaje: "Revisa tu conexión a internet e inténtalo de nuevo.",
        accion: "Reintentar",
        reintentable: true
    },
    servidor_no_disponible: {
        titulo: "La tienda no está disponible",
        mensaje: "No pudimos conectar con la tienda. Inténtalo de nuevo en unos minutos.",
        accion: "Reintentar",
        reintentable: true
    },
    sesion_vencida: {
        titulo: "Tu sesión venció",
        mensaje: "Inicia sesión nuevamente para continuar donde estabas.",
        accion: "Iniciar sesión",
        reintentable: false
    },
    sin_permisos: {
        titulo: "No tienes acceso",
        mensaje: "No tienes permisos para ver esta sección. Si crees que es un error, contacta a soporte.",
        accion: "Volver",
        reintentable: false
    },
    no_encontrado: {
        titulo: "No encontramos esto",
        mensaje: "Puede que ya no esté disponible o que el enlace sea incorrecto.",
        accion: "Volver",
        reintentable: false
    },
    no_se_pudo_cargar: {
        titulo: "No pudimos cargar la información",
        mensaje: "Inténtalo de nuevo. Si el problema continúa, vuelve más tarde.",
        accion: "Reintentar",
        reintentable: true
    },
    no_se_pudo_guardar: {
        titulo: "No pudimos guardar los cambios",
        mensaje: "Tus datos siguen aquí. Revisa tu conexión e inténtalo de nuevo.",
        accion: "Reintentar",
        reintentable: true
    },
    sin_sincronizar: {
        titulo: "Cambios sin guardar",
        mensaje: "Tus productos están en este dispositivo, pero no pudimos guardarlos en tu cuenta.",
        accion: "Reintentar",
        reintentable: true
    },
    datos_invalidos: {
        titulo: "Revisa los datos",
        mensaje: "Hay campos que necesitan corrección. Revisa la información e inténtalo de nuevo.",
        accion: "Corregir",
        reintentable: false
    },
    conflicto_stock: {
        titulo: "Stock insuficiente",
        mensaje: "Algunos productos ya no tienen unidades suficientes. Ajusta las cantidades e inténtalo de nuevo.",
        accion: "Revisar carrito",
        reintentable: false
    },
    demasiados_intentos: {
        titulo: "Espera un momento",
        mensaje: "Hiciste demasiados intentos. Espera unos minutos y vuelve a probar.",
        accion: "Reintentar",
        reintentable: true
    },
    error_inesperado: {
        titulo: "Algo salió mal",
        mensaje: "No pudimos completar la acción. Inténtalo de nuevo.",
        accion: "Reintentar",
        reintentable: true
    },
    credenciales_invalidas: {
        titulo: "No pudimos iniciar tu sesión",
        mensaje: "Correo o contraseña incorrectos.",
        accion: null,
        reintentable: false
    },
    perfil_incompleto: {
        titulo: "Completa tu perfil",
        mensaje: "Necesitamos algunos datos más antes de continuar con tu compra.",
        accion: "Completar perfil",
        reintentable: false
    },
    google_no_disponible: {
        titulo: "Google no está disponible",
        mensaje: "El inicio de sesión con Google no está disponible. Puedes iniciar sesión con correo y contraseña.",
        accion: null,
        reintentable: false
    },
    transicion_pedido_no_permitida: {
        titulo: "No se puede cambiar el estado",
        mensaje: "La transición de estado no está permitida para este pedido.",
        accion: null,
        reintentable: false
    }
}

// Textos de estados neutrales. No son errores: solo indican que todavía no hay
// información para mostrar.
export const MENSAJES_SIN_DATOS = {
    carrito: "No hay productos en el carrito.",
    pedidos: "Aún no tienes pedidos registrados.",
    pedidosRecientes: "Aún no tienes pedidos.",
    direcciones: "No tienes direcciones guardadas.",
    productosFiltro: "No se encontraron productos con esos filtros.",
    productos: "No hay productos para mostrar.",
    categorias: "Todavía no hay categorías publicadas.",
    categoriasSinProductos: "Todavía no hay productos publicados en las categorías.",
    usuarios: "No hay usuarios para mostrar.",
    marcas: "No hay marcas para mostrar.",
    ordenes: "Todavía no hay órdenes registradas.",
    relacionados: "No hay otros productos relacionados por ahora.",
    busqueda: "No encontramos resultados para tu búsqueda."
}

// Los textos por contexto permiten que el mensaje sea específico sin que la
// página conozca códigos ni detalles técnicos. Solo se sobreescriben los casos
// de lectura/escritura y los errores inesperados; las situaciones de red,
// sesión o permisos conservan el texto general.
export const MENSAJES_CONTEXTO = {
    "cargar-productos": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar los productos",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        },
        error_inesperado: {
            titulo: "No pudimos cargar los productos",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-categorias": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar las categorías",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-producto": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar este producto",
            mensaje: "Puede que ya no esté disponible. Inténtalo de nuevo."
        },
        no_encontrado: {
            titulo: "No encontramos este producto",
            mensaje: "Puede que ya no esté disponible o que el enlace sea incorrecto.",
            accion: "Volver",
            reintentable: false
        }
    },
    "cargar-relacionados": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar los productos relacionados",
            mensaje: "El producto sigue disponible; inténtalo de nuevo más tarde."
        }
    },
    "cargar-pedidos": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar tus pedidos",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-pedido": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar este pedido",
            mensaje: "Inténtalo de nuevo en unos segundos."
        },
        no_encontrado: {
            titulo: "No encontramos este pedido",
            mensaje: "No encontramos este pedido, o no pertenece a tu cuenta.",
            accion: "Volver",
            reintentable: false
        }
    },
    "cargar-direcciones": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar tus direcciones",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-regiones": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar las regiones y comunas",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "cargar-perfil": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar tu perfil",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-usuarios": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar los usuarios",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-marcas": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar las marcas",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-ordenes": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar las órdenes",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-resumen": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar el resumen del panel",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "cargar-imagenes": {
        no_se_pudo_cargar: {
            titulo: "No pudimos cargar las imágenes",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "guardar-producto": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar el producto",
            mensaje: "Los datos que escribiste siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        },
        error_inesperado: {
            titulo: "No pudimos guardar el producto",
            mensaje: "Los datos que escribiste siguen aquí. Inténtalo de nuevo."
        }
    },
    "guardar-categoria": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar la categoría",
            mensaje: "Los datos que escribiste siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "guardar-marca": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar la marca",
            mensaje: "Los datos que escribiste siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "guardar-usuario": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar el usuario",
            mensaje: "Los datos que escribiste siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "guardar-perfil": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar tu perfil",
            mensaje: "Tus datos siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "guardar-direccion": {
        no_se_pudo_guardar: {
            titulo: "No pudimos guardar la dirección",
            mensaje: "Los datos que escribiste siguen aquí. Revisa tu conexión e inténtalo de nuevo."
        }
    },
    "eliminar-direccion": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar la dirección",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "eliminar-producto": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar el producto",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "eliminar-categoria": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar la categoría",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "eliminar-marca": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar la marca",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "eliminar-usuario": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar el usuario",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "crear-pedido": {
        no_se_pudo_guardar: {
            titulo: "No pudimos crear tu pedido",
            mensaje: "Tu carrito sigue aquí. Revisa tu conexión e inténtalo de nuevo."
        },
        error_inesperado: {
            titulo: "No pudimos crear tu pedido",
            mensaje: "Tu carrito sigue aquí. Inténtalo de nuevo."
        }
    },
    "subir-imagen": {
        no_se_pudo_guardar: {
            titulo: "No pudimos subir la imagen",
            mensaje: "Revisa el archivo e inténtalo de nuevo."
        }
    },
    "eliminar-imagen": {
        no_se_pudo_guardar: {
            titulo: "No pudimos eliminar la imagen",
            mensaje: "Inténtalo de nuevo en unos segundos."
        }
    },
    "sincronizar-carrito": {
        sin_sincronizar: {
            titulo: "Cambios sin guardar",
            mensaje: "Tus productos están en este dispositivo, pero no pudimos guardarlos en tu cuenta."
        }
    },
    login: {
        credenciales_invalidas: MENSAJES_ERROR.credenciales_invalidas,
        no_se_pudo_guardar: {
            titulo: "No pudimos iniciar tu sesión",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        },
        error_inesperado: {
            titulo: "No pudimos iniciar tu sesión",
            mensaje: "Revisa tu conexión e inténtalo de nuevo."
        },
        servidor_no_disponible: {
            titulo: "No pudimos iniciar tu sesión",
            mensaje: "La tienda no está disponible. Inténtalo de nuevo en unos minutos."
        }
    },
    "login-google": {
        no_se_pudo_guardar: {
            titulo: "No pudimos iniciar sesión con Google",
            mensaje: "Vuelve a intentarlo en unos segundos."
        },
        error_inesperado: {
            titulo: "No pudimos iniciar sesión con Google",
            mensaje: "Vuelve a intentarlo en unos segundos."
        },
        servidor_no_disponible: {
            titulo: "No pudimos iniciar sesión con Google",
            mensaje: "La tienda no está disponible. Inténtalo de nuevo en unos minutos."
        }
    }
}
