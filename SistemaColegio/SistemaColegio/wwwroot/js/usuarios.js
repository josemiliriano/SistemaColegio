
"use strict";

// =====================================================
// SESIÓN
// =====================================================

const token = localStorage.getItem("token");
const usuarioGuardado = localStorage.getItem("usuario");

let usuarioSesion = null;

try {
    usuarioSesion = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;
} catch {
    usuarioSesion = null;
}

// =====================================================
// ELEMENTOS DEL HTML
// =====================================================

const tablaUsuarios = document.getElementById("tablaUsuarios");
const buscarUsuario = document.getElementById("buscarUsuario");
const registrosPorPagina = document.getElementById("registrosPorPagina");

const informacionPaginacion = document.getElementById("informacionPaginacion");
const paginaAnterior = document.getElementById("paginaAnterior");
const paginaSiguiente = document.getElementById("paginaSiguiente");
const paginaActual = document.getElementById("paginaActual");

const btnNuevoUsuario = document.getElementById("btnNuevoUsuario");
const btnGuardarUsuario = document.getElementById("btnGuardarUsuario");
const btnCambiarPassword = document.getElementById("btnCambiarPassword");

const modalElemento = document.getElementById("modalNuevoUsuario");

const formNuevoUsuario = document.getElementById("formNuevoUsuario");
const formCambiarPassword = document.getElementById("formCambiarPassword");

const mensaje = document.getElementById("mensaje");

const idUsuario = document.getElementById("idUsuario");
const nombres = document.getElementById("nombres");
const apellidos = document.getElementById("apellidos");
const fechaNacimiento = document.getElementById("fechaNacimiento");
const telefono = document.getElementById("telefono");
const direccion = document.getElementById("direccion");
const correo = document.getElementById("correo");
const nombreUsuarioNuevo = document.getElementById("nombreUsuarioNuevo");
const idRol = document.getElementById("idRol");
const passwordNuevo = document.getElementById("passwordNuevo");
const activo = document.getElementById("activo");

const nuevaPassword = document.getElementById("nuevaPassword");
const confirmarPassword = document.getElementById("confirmarPassword");

const tituloModalUsuario = document.getElementById("tituloModalUsuario");
const contenedorPassword = document.getElementById("contenedorPassword");


// =====================================================
// VARIABLES
// =====================================================

let modalUsuario = null;

let todosLosUsuarios = [];
let usuariosFiltrados = [];

let pagina = 1;
let cantidadRegistros = 10;


// =====================================================
// CONFIGURACIÓN DE LA API
// =====================================================

const API_URL = "/api/User";


// =====================================================
// INICIO
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    console.log("usuarios.js cargado correctamente");

    if (!token || !usuarioSesion) {
        window.location.href = "/pages/login.html";
        return;
    }

    if (Number(usuarioSesion.idRol) !== 1) {
        alert("No tienes permisos para acceder a este módulo.");
        window.location.href = "/pages/index.html";
        return;
    }

    modalUsuario = new bootstrap.Modal(modalElemento);

    configurarEventos();

    await cargarUsuarios();

});


// =====================================================
// EVENTOS
// =====================================================

function configurarEventos() {

    btnNuevoUsuario.addEventListener("click", abrirNuevoUsuario);

    formNuevoUsuario.addEventListener("submit", guardarUsuario);

    btnCambiarPassword.addEventListener("click", cambiarPassword);

    buscarUsuario.addEventListener("input", aplicarFiltros);

    registrosPorPagina.addEventListener("change", () => {

        cantidadRegistros = Number(registrosPorPagina.value);
        pagina = 1;

        mostrarUsuarios();

    });

    paginaAnterior.addEventListener("click", () => {

        if (pagina > 1) {
            pagina--;
            mostrarUsuarios();
        }

    });

    paginaSiguiente.addEventListener("click", () => {

        const totalPaginas = Math.ceil(
            usuariosFiltrados.length / cantidadRegistros
        );

        if (pagina < totalPaginas) {
            pagina++;
            mostrarUsuarios();
        }

    });

    modalElemento.addEventListener("hidden.bs.modal", limpiarFormularios);

}


// =====================================================
// PETICIONES HTTP
// =====================================================

async function realizarPeticion(url, metodo = "GET", datos = null) {

    const opciones = {
        method: metodo,
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    };

    if (datos !== null) {
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(url, opciones);

    const contenido = await respuesta.text();

    let resultado = null;

    if (contenido) {
        try {
            resultado = JSON.parse(contenido);
        } catch {
            resultado = contenido;
        }
    }

    if (respuesta.status === 401) {
        mostrarMensaje("Tu sesión ha expirado. Inicia sesión nuevamente.", "danger");

        setTimeout(() => {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            window.location.href = "/pages/login.html";
        }, 1800);

        throw new Error("Sesión expirada.");
    }

    if (!respuesta.ok) {

        const mensajeError =
            resultado?.mensaje ||
            resultado?.message ||
            resultado?.title ||
            resultado?.detail ||
            (typeof resultado === "string" ? resultado : null) ||
            `Error HTTP ${respuesta.status}`;

        throw new Error(mensajeError);
    }

    return resultado;

}


// =====================================================
// CARGAR USUARIOS
// =====================================================

async function cargarUsuarios() {

    tablaUsuarios.innerHTML = `
        <tr>
            <td colspan="7" class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-primary me-2"></div>
                Cargando usuarios...
            </td>
        </tr>
    `;

    try {

        const respuesta = await realizarPeticion(API_URL);

        // Permite recibir una lista directa o una lista dentro de un objeto.
        if (Array.isArray(respuesta)) {
            todosLosUsuarios = respuesta;
        } else if (Array.isArray(respuesta?.$values)) {
            todosLosUsuarios = respuesta.$values;
        } else if (Array.isArray(respuesta?.data)) {
            todosLosUsuarios = respuesta.data;
        } else if (Array.isArray(respuesta?.usuarios)) {
            todosLosUsuarios = respuesta.usuarios;
        } else {
            throw new Error("La API no devolvió una lista de usuarios válida.");
        }

        aplicarFiltros();

    } catch (error) {

        console.error("Error al cargar usuarios:", error);

        tablaUsuarios.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

        informacionPaginacion.textContent = "No se pudieron cargar los usuarios.";

        paginaAnterior.disabled = true;
        paginaSiguiente.disabled = true;
        paginaActual.textContent = "0";

    }

}


// =====================================================
// BUSCAR USUARIOS
// =====================================================

function aplicarFiltros() {

    const busqueda = buscarUsuario.value.trim().toLowerCase();

    usuariosFiltrados = todosLosUsuarios.filter(usuario => {

        const nombreCompleto = `
            ${usuario.nombres || ""}
            ${usuario.apellidos || ""}
        `.toLowerCase();

        return nombreCompleto.includes(busqueda);

    });

    pagina = 1;

    mostrarUsuarios();

}


// =====================================================
// MOSTRAR USUARIOS
// =====================================================

function mostrarUsuarios() {

    tablaUsuarios.innerHTML = "";

    const totalUsuarios = usuariosFiltrados.length;

    const totalPaginas = Math.ceil(totalUsuarios / cantidadRegistros);

    if (pagina > totalPaginas && totalPaginas > 0) {
        pagina = totalPaginas;
    }

    if (totalUsuarios === 0) {

        tablaUsuarios.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    No se encontraron usuarios.
                </td>
            </tr>
        `;

        informacionPaginacion.textContent = "Mostrando 0 - 0 de 0 usuarios";

        paginaAnterior.disabled = true;
        paginaSiguiente.disabled = true;
        paginaActual.textContent = "0";

        return;
    }

    const inicio = (pagina - 1) * cantidadRegistros;

    const fin = Math.min(inicio + cantidadRegistros, totalUsuarios);

    const usuariosPagina = usuariosFiltrados.slice(inicio, fin);

    usuariosPagina.forEach(usuario => {

        const id = obtenerIdUsuario(usuario);

        const estadoActivo =
            String(usuario.activo ?? "1") === "1";

        const nombreRol = obtenerNombreRol(usuario);

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${escaparHTML(id)}</td>

            <td>${escaparHTML(usuario.nombres || "")}</td>

            <td>${escaparHTML(usuario.apellidos || "")}</td>

            <td>${escaparHTML(usuario.nombreUsuario || "")}</td>

            <td>${escaparHTML(nombreRol)}</td>

            <td>
                <span class="badge ${estadoActivo ? "bg-success" : "bg-secondary"}">
                    ${estadoActivo ? "Activo" : "Inactivo"}
                </span>
            </td>

            <td class="text-center">

                <button type="button"
                        class="btn btn-sm btn-warning me-1"
                        title="Editar usuario"
                        data-accion="editar"
                        data-id="${escaparHTML(id)}">

                    <i class="bi bi-pencil-square"></i>

                </button>

                <button type="button"
                        class="btn btn-sm btn-danger"
                        title="Eliminar usuario"
                        data-accion="eliminar"
                        data-id="${escaparHTML(id)}">

                    <i class="bi bi-trash"></i>

                </button>

            </td>
        `;

        tablaUsuarios.appendChild(fila);

    });

    informacionPaginacion.textContent =
        `Mostrando ${inicio + 1} - ${fin} de ${totalUsuarios} usuarios`;

    paginaActual.textContent = `${pagina} / ${totalPaginas}`;

    paginaAnterior.disabled = pagina === 1;
    paginaSiguiente.disabled = pagina === totalPaginas;

    // Eventos de los botones de la tabla.
    tablaUsuarios.querySelectorAll("[data-accion]").forEach(boton => {

        boton.addEventListener("click", () => {

            const id = boton.dataset.id;
            const accion = boton.dataset.accion;

            if (accion === "editar") {
                editarUsuario(id);
            }

            if (accion === "eliminar") {
                eliminarUsuario(id);
            }

        });

    });

}


// =====================================================
// OBTENER ID DEL USUARIO
// =====================================================

function obtenerIdUsuario(usuario) {

    return usuario.idUsuario ??
        usuario.IdUsuario ??
        usuario.id ??
        usuario.Id ??
        "";

}


// =====================================================
// OBTENER NOMBRE DEL ROL
// =====================================================

function obtenerNombreRol(usuario) {

    if (usuario.nombreRol) {
        return usuario.nombreRol;
    }

    if (usuario.rol?.nombre) {
        return usuario.rol.nombre;
    }

    switch (Number(usuario.idRol)) {

        case 1:
            return "Administrador";

        case 2:
            return "Profesor";

        case 3:
            return "Estudiante";

        default:
            return "Sin rol";

    }

}


// =====================================================
// ABRIR NUEVO USUARIO
// =====================================================

function abrirNuevoUsuario() {

    limpiarFormularios();

    tituloModalUsuario.innerHTML = `
        <i class="bi bi-person-plus-fill me-2"></i>
        Nuevo usuario
    `;

    contenedorPassword.style.display = "block";
    passwordNuevo.required = true;

    btnGuardarUsuario.style.display = "inline-block";
    btnCambiarPassword.style.display = "none";

    document.getElementById("panelDatosUsuario")
        .classList.add("show", "active");

    document.getElementById("panelPassword")
        .classList.remove("show", "active");

    document.querySelector('[data-bs-target="#panelDatosUsuario"]').classList.add("active");
    document.querySelector('[data-bs-target="#panelPassword"]').classList.remove("active");

    modalUsuario.show();

}


// =====================================================
// LIMPIAR FORMULARIOS
// =====================================================

function limpiarFormularios() {

    formNuevoUsuario.reset();
    formCambiarPassword.reset();

    idUsuario.value = "";
    activo.value = "1";

    passwordNuevo.required = false;

    contenedorPassword.style.display = "block";

    btnGuardarUsuario.style.display = "inline-block";
    btnCambiarPassword.style.display = "none";

    nuevaPassword.value = "";
    confirmarPassword.value = "";

}


// =====================================================
// GUARDAR USUARIO
// =====================================================

async function guardarUsuario(evento) {

    evento.preventDefault();

    const id = idUsuario.value;

    const esEdicion = id !== "";

    const datosUsuario = {

        nombres: nombres.value.trim(),
        apellidos: apellidos.value.trim(),
        fechaNacimiento: fechaNacimiento.value || null,
        telefono: telefono.value.trim(),
        direccion: direccion.value.trim(),
        correo: correo.value.trim(),
        nombreUsuario: nombreUsuarioNuevo.value.trim(),
        idRol: Number(idRol.value),
        activo: activo.value

    };

    if (!esEdicion) {
        datosUsuario.password = passwordNuevo.value;
    }

    if (!datosUsuario.nombres ||
        !datosUsuario.apellidos ||
        !datosUsuario.nombreUsuario ||
        !datosUsuario.idRol) {

        mostrarMensaje("Complete los campos obligatorios.", "warning");
        return;
    }

    if (!esEdicion && !datosUsuario.password) {

        mostrarMensaje("Debe introducir una contraseña inicial.", "warning");
        return;
    }

    const url = esEdicion
        ? `${API_URL}/${id}`
        : API_URL;

    const metodo = esEdicion ? "PUT" : "POST";

    btnGuardarUsuario.disabled = true;
    btnGuardarUsuario.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Guardando...
    `;

    try {

        await realizarPeticion(url, metodo, datosUsuario);

        modalUsuario.hide();

        mostrarMensaje(
            esEdicion
                ? "Usuario actualizado correctamente."
                : "Usuario creado correctamente.",
            "success"
        );

        await cargarUsuarios();

    } catch (error) {

        console.error("Error al guardar usuario:", error);
        mostrarMensaje(error.message, "danger");

    } finally {

        btnGuardarUsuario.disabled = false;
        btnGuardarUsuario.innerHTML = `
            <i class="bi bi-save me-1"></i>
            Guardar
        `;

    }

}


// =====================================================
// EDITAR USUARIO
// =====================================================

async function editarUsuario(id) {

    try {

        const usuario = await realizarPeticion(`${API_URL}/${id}`);

        limpiarFormularios();

        idUsuario.value = obtenerIdUsuario(usuario) || id;

        nombres.value = usuario.nombres || "";
        apellidos.value = usuario.apellidos || "";
        fechaNacimiento.value = usuario.fechaNacimiento
            ? usuario.fechaNacimiento.substring(0, 10)
            : "";

        telefono.value = usuario.telefono || "";
        direccion.value = usuario.direccion || "";
        correo.value = usuario.correo || "";
        nombreUsuarioNuevo.value = usuario.nombreUsuario || "";

        idRol.value = usuario.idRol ?? "";
        activo.value = String(usuario.activo ?? "1");

        passwordNuevo.value = "";
        passwordNuevo.required = false;

        contenedorPassword.style.display = "none";

        tituloModalUsuario.innerHTML = `
            <i class="bi bi-pencil-square me-2"></i>
            Editar usuario
        `;

        btnGuardarUsuario.style.display = "inline-block";
        btnCambiarPassword.style.display = "inline-block";

        document.getElementById("panelDatosUsuario")
            .classList.add("show", "active");

        document.getElementById("panelPassword")
            .classList.remove("show", "active");

        document.querySelector('[data-bs-target="#panelDatosUsuario"]').classList.add("active");
        document.querySelector('[data-bs-target="#panelPassword"]').classList.remove("active");

        modalUsuario.show();

    } catch (error) {

        console.error("Error al consultar usuario:", error);
        mostrarMensaje(error.message, "danger");

    }

}


// =====================================================
// ELIMINAR USUARIO
// =====================================================

async function eliminarUsuario(id) {

    const confirmar = confirm(
        "¿Está seguro de que desea eliminar este usuario?"
    );

    if (!confirmar) {
        return;
    }

    try {

        await realizarPeticion(`${API_URL}/${id}`, "DELETE");

        mostrarMensaje("Usuario eliminado correctamente.", "success");

        await cargarUsuarios();

    } catch (error) {

        console.error("Error al eliminar usuario:", error);
        mostrarMensaje(error.message, "danger");

    }

}


// =====================================================
// CAMBIAR CONTRASEÑA
// =====================================================

async function cambiarPassword() {

    const id = idUsuario.value;

    const password = nuevaPassword.value;
    const confirmar = confirmarPassword.value;

    if (!id) {
        mostrarMensaje("Primero debe seleccionar un usuario.", "warning");
        return;
    }

    if (!password || !confirmar) {
        mostrarMensaje("Complete los campos de contraseña.", "warning");
        return;
    }

    if (password !== confirmar) {
        mostrarMensaje("Las contraseñas no coinciden.", "warning");
        return;
    }

    btnCambiarPassword.disabled = true;

    try {

        await realizarPeticion(
            `${API_URL}/${id}/password`,
            "PUT",
            {
                nuevaPassword: password
            }
        );

        mostrarMensaje("Contraseña actualizada correctamente.", "success");

        modalUsuario.hide();

    } catch (error) {

        console.error("Error al cambiar contraseña:", error);
        mostrarMensaje(error.message, "danger");

    } finally {

        btnCambiarPassword.disabled = false;

    }

}


// =====================================================
// MOSTRAR MENSAJES
// =====================================================

function mostrarMensaje(texto, tipo = "info") {

    mensaje.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show"
             role="alert">

            ${escaparHTML(texto)}

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert"
                    aria-label="Cerrar">
            </button>

        </div>
    `;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// =====================================================
// PROTEGER TEXTO INSERTADO EN HTML
// =====================================================

function escaparHTML(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caracter => {

        const equivalencias = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return equivalencias[caracter];

    });

}
