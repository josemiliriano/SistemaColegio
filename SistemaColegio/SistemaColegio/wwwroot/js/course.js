
"use strict";

// =============================================
// CONFIGURACIÓN Y ELEMENTOS DEL DOM
// =============================================

const API_URL = "/api/Course";

const token = localStorage.getItem("token");
const usuarioGuardado = localStorage.getItem("usuario");

const nombreUsuario = document.getElementById("nombreUsuario");
const tablaCursos = document.getElementById("tablaCursos");
const mensaje = document.getElementById("mensaje");

const btnNuevoCurso = document.getElementById("btnNuevoCurso");

const formCurso = document.getElementById("formCurso");
const modalElemento = document.getElementById("modalCurso");
const modalCurso = new bootstrap.Modal(modalElemento);

const tituloModal = document.getElementById("tituloModal");

const idCurso = document.getElementById("idCurso");
const nombre = document.getElementById("nombre");
const activo = document.getElementById("activo");

const contenedorActivo = document.getElementById("contenedorActivo");

let cursos = [];


// =============================================
// VALIDAR SESIÓN
// =============================================

let usuario = null;

try {
    usuario = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;

} catch {
    usuario = null;
}

if (!token || !usuario || usuario.idRol == null) {
    cerrarSesion();
} else if (Number(usuario.idRol) !== 1) {
    alert("No tienes permiso para acceder a este módulo.");
    window.location.href = "/pages/index.html";
} else {
    inicializarPagina();
}


function inicializarPagina() {

    nombreUsuario.textContent =
        `${usuario.nombres || ""} ${usuario.apellidos || ""} - ${usuario.nombreRol || ""}`
            .trim();

    cargarCursos();

}


// =============================================
// CERRAR SESIÓN
// =============================================

function cerrarSesion() {

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    window.location.href = "/pages/login.html";

}


// =============================================
// SOLICITUDES A LA API
// =============================================

async function solicitarAPI(url, metodo = "GET", datos = null) {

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

    if (!respuesta.ok) {

        let error = "Ocurrió un error al procesar la solicitud.";

        try {

            const resultado = await respuesta.json();

            error =
                resultado.mensaje ||
                resultado.title ||
                resultado.message ||
                error;

        } catch {
            // Se conserva el mensaje predeterminado.
        }

        throw new Error(error);

    }

    if (respuesta.status === 204) {
        return null;
    }

    const texto = await respuesta.text();

    return texto ? JSON.parse(texto) : null;

}


// =============================================
// MOSTRAR MENSAJES
// =============================================

function mostrarMensaje(texto, tipo = "success") {

    mensaje.textContent = texto;

    mensaje.className = `alert alert-${tipo}`;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


function ocultarMensaje() {

    mensaje.className = "alert d-none";
    mensaje.textContent = "";

}


// =============================================
// CARGAR CURSOS
// =============================================

async function cargarCursos() {

    try {

        ocultarMensaje();

        tablaCursos.innerHTML = `
            <tr>
                <td colspan="3" class="text-center">
                    Cargando cursos...
                </td>
            </tr>
        `;

        cursos = await solicitarAPI(`${API_URL}/not-deleted`);

        mostrarCursos();

    } catch (error) {

        tablaCursos.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-danger">
                    No fue posible cargar los cursos.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, "danger");

    }

}


// =============================================
// MOSTRAR CURSOS EN LA TABLA
// =============================================

function mostrarCursos() {

    tablaCursos.innerHTML = "";

    if (!cursos || cursos.length === 0) {

        tablaCursos.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-muted">
                    No hay cursos registrados.
                </td>
            </tr>
        `;

        return;

    }

    cursos.forEach(curso => {

        const fila = document.createElement("tr");

        const celdaNombre = document.createElement("td");
        celdaNombre.textContent = curso.nombre;

        const celdaEstado = document.createElement("td");

        const estadoActivo = String(curso.activo) === "1";

        const badge = document.createElement("span");

        badge.className = estadoActivo
            ? "badge bg-success"
            : "badge bg-secondary";

        badge.textContent = estadoActivo
            ? "Activo"
            : "Inactivo";

        celdaEstado.appendChild(badge);


        const celdaAcciones = document.createElement("td");
        celdaAcciones.className = "text-center";


        const btnEditar = document.createElement("button");

        btnEditar.className = "btn btn-warning btn-sm me-2";
        btnEditar.innerHTML = '<i class="bi bi-pencil-fill"></i>';
        btnEditar.title = "Editar curso";

        btnEditar.addEventListener("click", () => {
            editarCurso(curso.idCurso);
        });


        const btnEliminar = document.createElement("button");

        btnEliminar.className = "btn btn-danger btn-sm";
        btnEliminar.innerHTML = '<i class="bi bi-trash-fill"></i>';
        btnEliminar.title = "Eliminar curso";

        btnEliminar.addEventListener("click", () => {
            eliminarCurso(curso.idCurso);
        });


        celdaAcciones.appendChild(btnEditar);
        celdaAcciones.appendChild(btnEliminar);

        fila.appendChild(celdaNombre);
        fila.appendChild(celdaEstado);
        fila.appendChild(celdaAcciones);

        tablaCursos.appendChild(fila);

    });

}


// =============================================
// ABRIR MODAL PARA CREAR
// =============================================

btnNuevoCurso.addEventListener("click", () => {

    formCurso.reset();

    idCurso.value = "";

    tituloModal.textContent = "Nuevo Curso";

    contenedorActivo.classList.add("d-none");

    ocultarMensaje();

    modalCurso.show();

});


// =============================================
// ABRIR MODAL PARA EDITAR
// =============================================

function editarCurso(id) {

    const curso = cursos.find(c => c.idCurso === id);

    if (!curso) {

        mostrarMensaje("No se encontró el curso seleccionado.", "danger");

        return;

    }

    formCurso.reset();

    idCurso.value = curso.idCurso;
    nombre.value = curso.nombre;

    activo.value = String(curso.activo);

    tituloModal.textContent = "Editar Curso";

    contenedorActivo.classList.remove("d-none");

    ocultarMensaje();

    modalCurso.show();

}


// =============================================
// CREAR / ACTUALIZAR CURSO
// =============================================

formCurso.addEventListener("submit", async (e) => {

    e.preventDefault();

    try {

        const id = idCurso.value;

        const datos = {

            nombre: nombre.value.trim()

        };


        if (!datos.nombre) {

            mostrarMensaje("Debes introducir el nombre del curso.", "warning");

            return;

        }


        let resultado;

        if (id) {

            datos.idCurso = Number(id);
            datos.activo = activo.value;

            resultado = await solicitarAPI(
                `${API_URL}/${id}`,
                "PUT",
                datos
            );

        } else {

            resultado = await solicitarAPI(
                API_URL,
                "POST",
                datos
            );

        }


        modalCurso.hide();

        formCurso.reset();

        await cargarCursos();

        mostrarMensaje(
            id
                ? "Curso actualizado correctamente."
                : "Curso creado correctamente.",
            "success"
        );

    } catch (error) {

        mostrarMensaje(error.message, "danger");

    }

});


// =============================================
// ELIMINAR CURSO
// =============================================

async function eliminarCurso(id) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar este curso?"
    );

    if (!confirmar) {
        return;
    }

    try {

        await solicitarAPI(
            `${API_URL}/${id}`,
            "DELETE"
        );

        await cargarCursos();

        mostrarMensaje(
            "Curso eliminado correctamente.",
            "success"
        );

    } catch (error) {

        mostrarMensaje(error.message, "danger");

    }

}
