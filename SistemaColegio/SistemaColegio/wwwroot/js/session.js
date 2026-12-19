
"use strict";


// =============================================
// CONFIGURACIÓN
// =============================================

const API_SECCIONES = "/api/Session";
const API_CURSOS = "/api/Course/not-deleted";

const token = localStorage.getItem("token");

let modalSeccion;
let secciones = [];
let cursos = [];


// =============================================
// ELEMENTOS HTML
// =============================================

const tablaSecciones = document.getElementById("tablaSecciones");
const mensaje = document.getElementById("mensaje");

const modalSeccionElemento = document.getElementById("modalSeccion");
const formularioSeccion = document.getElementById("formSeccion");

const tituloModalSeccion = document.getElementById("tituloModalSeccion");

const idSeccionInput = document.getElementById("idSeccion");
const idCursoInput = document.getElementById("idCurso");
const nombreInput = document.getElementById("nombre");
const cupoInput = document.getElementById("cupoCapacidadMaximo");
const activoInput = document.getElementById("activo");

const contenedorActivo = document.getElementById("contenedorActivo");

const btnNuevaSeccion = document.getElementById("btnNuevaSeccion");
const btnGuardarSeccion = document.getElementById("btnGuardarSeccion");


// =============================================
// INICIALIZACIÓN
// =============================================

document.addEventListener("DOMContentLoaded", inicializarModulo);


async function inicializarModulo() {

    if (!token) {

        window.location.href = "/pages/login.html";
        return;

    }


    if (
        !tablaSecciones ||
        !mensaje ||
        !modalSeccionElemento ||
        !formularioSeccion ||
        !tituloModalSeccion ||
        !idSeccionInput ||
        !idCursoInput ||
        !nombreInput ||
        !cupoInput ||
        !activoInput ||
        !btnNuevaSeccion ||
        !btnGuardarSeccion
    ) {

        console.error(
            "No se encontraron todos los elementos HTML necesarios para el módulo de secciones."
        );

        return;

    }


    try {

        modalSeccion = new bootstrap.Modal(modalSeccionElemento);

    } catch (error) {

        mostrarMensaje(
            "No se pudo inicializar el formulario. Comprueba que Bootstrap esté cargado.",
            "danger"
        );

        console.error("Error al inicializar Bootstrap:", error);
        return;

    }


    btnNuevaSeccion.addEventListener("click", abrirModalNuevaSeccion);

    formularioSeccion.addEventListener("submit", guardarSeccion);

    tablaSecciones.addEventListener("click", manejarAccionesTabla);


    await cargarCursos();

    await cargarSecciones();

}


// =============================================
// SOLICITUDES A LA API
// =============================================

async function solicitarAPI(url, opciones = {}) {

    const configuracion = {

        ...opciones,

        headers: {

            "Authorization": `Bearer ${token}`,

            ...(opciones.body
                ? { "Content-Type": "application/json" }
                : {}),

            ...opciones.headers

        }

    };


    const respuesta = await fetch(url, configuracion);

    const texto = await respuesta.text();

    let datos = null;


    if (texto) {

        try {

            datos = JSON.parse(texto);

        } catch {

            datos = texto;

        }

    }


    if (!respuesta.ok) {

        const mensajeError =
            datos?.mensaje ||
            datos?.title ||
            datos?.message ||
            (typeof datos === "string" ? datos : null) ||
            `Error HTTP ${respuesta.status}`;

        throw new Error(mensajeError);

    }


    return datos;

}


// =============================================
// CARGAR CURSOS
// =============================================

async function cargarCursos() {

    try {

        const resultado = await solicitarAPI(API_CURSOS);


        if (!Array.isArray(resultado)) {

            throw new Error(
                "La API no devolvió una lista válida de cursos."
            );

        }


        // Solo permitir seleccionar cursos activos.

        cursos = resultado.filter(
            curso => String(curso.activo) === "1"
        );


        mostrarCursos();


    } catch (error) {

        console.error("Error al cargar cursos:", error);

        mostrarMensaje(
            "No fue posible cargar los cursos: " + error.message,
            "danger"
        );

    }

}


// =============================================
// MOSTRAR CURSOS EN EL SELECT
// =============================================

function mostrarCursos() {

    idCursoInput.innerHTML = `
        <option value="">
            Seleccione un curso
        </option>
    `;


    if (cursos.length === 0) {

        idCursoInput.disabled = true;

        btnNuevaSeccion.disabled = true;

        return;

    }


    idCursoInput.disabled = false;

    btnNuevaSeccion.disabled = false;


    cursos.forEach(curso => {

        const opcion = document.createElement("option");

        opcion.value = curso.idCurso;
        opcion.textContent = curso.nombre;

        idCursoInput.appendChild(opcion);

    });

}


// =============================================
// CARGAR SECCIONES
// =============================================

async function cargarSecciones() {

    tablaSecciones.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-4">

                <div
                    class="spinner-border spinner-border-sm text-primary me-2"
                    role="status">
                </div>

                Cargando secciones...

            </td>
        </tr>
    `;


    try {

        const resultado = await solicitarAPI(
            `${API_SECCIONES}/not-deleted`
        );


        if (!Array.isArray(resultado)) {

            throw new Error(
                "La API no devolvió una lista válida de secciones."
            );

        }


        secciones = resultado;

        mostrarSecciones(secciones);


    } catch (error) {

        console.error("Error al cargar secciones:", error);


        tablaSecciones.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    No fue posible cargar las secciones.
                </td>
            </tr>
        `;


        mostrarMensaje(error.message, "danger");

    }

}


// =============================================
// MOSTRAR SECCIONES EN LA TABLA
// =============================================

function mostrarSecciones(listaSecciones) {

    tablaSecciones.innerHTML = "";


    if (listaSecciones.length === 0) {

        tablaSecciones.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No hay secciones registradas.
                </td>
            </tr>
        `;

        return;

    }


    listaSecciones.forEach(seccion => {

        const fila = document.createElement("tr");

        const id = seccion.idSeccion;

        const curso = cursos.find(
            x => Number(x.idCurso) === Number(seccion.idCurso)
        );

        const nombreCurso = curso
            ? curso.nombre
            : `Curso ${seccion.idCurso}`;

        const nombre = seccion.nombre ?? "";

        const cupo = seccion.cupoCapacidadMaximo;

        const activo = String(seccion.activo) === "1";


        fila.innerHTML = `

            <td>${id}</td>

            <td class="nombre-curso"></td>

            <td class="nombre-seccion"></td>

            <td>${cupo}</td>

            <td class="text-center">

                <span class="badge ${activo
                ? "bg-success text-white"
                : "bg-secondary text-white"
            }">

                    ${activo ? "Activa" : "Inactiva"}

                </span>

            </td>

            <td class="columna-acciones">

                <button
                    type="button"
                    class="btn btn-sm btn-outline-primary me-1"
                    data-accion="editar"
                    data-id="${id}"
                    title="Editar sección"
                    aria-label="Editar sección">

                    <i class="bi bi-pencil-square"></i>

                </button>


                <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-accion="eliminar"
                    data-id="${id}"
                    title="Eliminar sección"
                    aria-label="Eliminar sección">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        `;


        fila.querySelector(".nombre-curso").textContent = nombreCurso;

        fila.querySelector(".nombre-seccion").textContent = nombre;


        tablaSecciones.appendChild(fila);

    });

}


// =============================================
// ABRIR MODAL PARA NUEVA SECCIÓN
// =============================================

function abrirModalNuevaSeccion() {

    formularioSeccion.reset();

    idSeccionInput.value = "";

    idCursoInput.value = "";

    nombreInput.value = "";

    cupoInput.value = "";


    contenedorActivo.hidden = true;


    tituloModalSeccion.innerHTML = `
        <i class="bi bi-collection-fill me-2"></i>
        Nueva Sección
    `;


    mostrarMensaje("", "success");

    modalSeccion.show();

}


// =============================================
// ABRIR MODAL PARA EDITAR SECCIÓN
// =============================================

async function abrirModalEditarSeccion(id) {

    try {

        const seccion = await solicitarAPI(
            `${API_SECCIONES}/${id}`
        );


        idSeccionInput.value = seccion.idSeccion;

        idCursoInput.value = seccion.idCurso;

        nombreInput.value = seccion.nombre ?? "";

        cupoInput.value = seccion.cupoCapacidadMaximo;

        activoInput.value = String(seccion.activo);


        contenedorActivo.hidden = false;


        tituloModalSeccion.innerHTML = `
            <i class="bi bi-pencil-square me-2"></i>
            Editar Sección
        `;


        mostrarMensaje("", "success");

        modalSeccion.show();


    } catch (error) {

        console.error("Error al consultar la sección:", error);

        mostrarMensaje(error.message, "danger");

    }

}


// =============================================
// CREAR O ACTUALIZAR SECCIÓN
// =============================================

async function guardarSeccion(evento) {

    evento.preventDefault();


    const id = idSeccionInput.value.trim();

    const idCurso = idCursoInput.value;

    const nombre = nombreInput.value.trim();

    const cupo = Number(cupoInput.value);


    if (!idCurso) {

        mostrarMensaje(
            "Debes seleccionar un curso.",
            "warning"
        );

        idCursoInput.focus();

        return;

    }


    if (!nombre) {

        mostrarMensaje(
            "Debes escribir el nombre de la sección.",
            "warning"
        );

        nombreInput.focus();

        return;

    }


    if (!Number.isInteger(cupo) || cupo <= 0) {

        mostrarMensaje(
            "El cupo máximo debe ser un número entero mayor que cero.",
            "warning"
        );

        cupoInput.focus();

        return;

    }


    const seccion = {

        idCurso: Number(idCurso),

        nombre: nombre,

        cupoCapacidadMaximo: cupo

    };


    if (id) {

        seccion.idSeccion = Number(id);

        seccion.activo = activoInput.value;

    }


    btnGuardarSeccion.disabled = true;

    const textoOriginal = btnGuardarSeccion.innerHTML;


    btnGuardarSeccion.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-1"
            role="status">
        </span>

        Guardando...
    `;


    try {

        if (id) {

            await solicitarAPI(`${API_SECCIONES}/${id}`, {

                method: "PUT",

                body: JSON.stringify(seccion)

            });


            modalSeccion.hide();


            mostrarMensaje(
                "La sección se actualizó correctamente.",
                "success"
            );

        } else {

            await solicitarAPI(API_SECCIONES, {

                method: "POST",

                body: JSON.stringify(seccion)

            });


            modalSeccion.hide();


            mostrarMensaje(
                "La sección se registró correctamente.",
                "success"
            );

        }


        await cargarSecciones();


    } catch (error) {

        console.error("Error al guardar la sección:", error);

        mostrarMensaje(error.message, "danger");


    } finally {

        btnGuardarSeccion.disabled = false;

        btnGuardarSeccion.innerHTML = textoOriginal;

    }

}


// =============================================
// ELIMINAR SECCIÓN
// =============================================

async function eliminarSeccion(id) {

    const seccion = secciones.find(
        x => Number(x.idSeccion) === Number(id)
    );


    if (!seccion) {

        mostrarMensaje(
            "No se encontró la sección seleccionada.",
            "warning"
        );

        return;

    }


    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar la sección "${seccion.nombre}"?`
    );


    if (!confirmar) {

        return;

    }


    try {

        await solicitarAPI(`${API_SECCIONES}/${id}`, {

            method: "DELETE"

        });


        mostrarMensaje(
            "La sección se eliminó correctamente.",
            "success"
        );


        await cargarSecciones();


    } catch (error) {

        console.error("Error al eliminar la sección:", error);

        mostrarMensaje(error.message, "danger");

    }

}


// =============================================
// EVENTOS DE LOS BOTONES DE LA TABLA
// =============================================

async function manejarAccionesTabla(evento) {

    const boton = evento.target.closest("button[data-accion]");


    if (!boton) {

        return;

    }


    const id = Number(boton.dataset.id);

    const accion = boton.dataset.accion;


    if (accion === "editar") {

        await abrirModalEditarSeccion(id);

    }


    if (accion === "eliminar") {

        await eliminarSeccion(id);

    }

}


// =============================================
// MOSTRAR MENSAJES
// =============================================

function mostrarMensaje(texto, tipo) {

    mensaje.textContent = texto;

    mensaje.className = "alert";


    if (!texto) {

        mensaje.classList.add("d-none");

        return;

    }


    mensaje.classList.add(`alert-${tipo}`);

}
