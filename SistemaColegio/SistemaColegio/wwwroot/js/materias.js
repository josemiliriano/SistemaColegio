
"use strict";

// =============================================
// CONFIGURACIÓN
// =============================================

const API_MATERIAS = "/api/Subject";

const token = localStorage.getItem("token");

let modalMateria;
let materias = [];

// =============================================
// ELEMENTOS HTML
// =============================================

const tablaMaterias = document.getElementById("tablaMaterias");
const mensaje = document.getElementById("mensaje");

const modalMateriaElemento = document.getElementById("modalMateria");
const formularioMateria = document.getElementById("formMateria");

const tituloModalMateria = document.getElementById("tituloModalMateria");
const idMateriaInput = document.getElementById("idMateria");
const nombreInput = document.getElementById("nombre");
const activoInput = document.getElementById("activo");

const btnNuevaMateria = document.getElementById("btnNuevaMateria");
const btnGuardarMateria = document.getElementById("btnGuardarMateria");

// =============================================
// INICIALIZACIÓN
// =============================================

document.addEventListener("DOMContentLoaded", inicializarModulo);

function inicializarModulo() {
    if (!token) {
        window.location.href = "/pages/login.html";
        return;
    }

    if (
        !tablaMaterias ||
        !mensaje ||
        !modalMateriaElemento ||
        !formularioMateria ||
        !tituloModalMateria ||
        !idMateriaInput ||
        !nombreInput ||
        !activoInput ||
        !btnNuevaMateria ||
        !btnGuardarMateria
    ) {
        console.error(
            "No se encontraron todos los elementos HTML necesarios para el módulo de materias."
        );
        return;
    }

    try {
        modalMateria = new bootstrap.Modal(modalMateriaElemento);
    } catch (error) {
        mostrarMensaje(
            "No se pudo inicializar el formulario. Comprueba que Bootstrap esté cargado.",
            "danger"
        );

        console.error("Error al inicializar Bootstrap:", error);
        return;
    }

    btnNuevaMateria.addEventListener("click", abrirModalNuevaMateria);
    formularioMateria.addEventListener("submit", guardarMateria);

    tablaMaterias.addEventListener("click", manejarAccionesTabla);

    cargarMaterias();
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
// CARGAR MATERIAS
// =============================================

async function cargarMaterias() {
    tablaMaterias.innerHTML = `
        <tr>
            <td colspan="4" class="text-center py-4">
                <div
                    class="spinner-border spinner-border-sm text-primary me-2"
                    role="status">
                </div>
                Cargando materias...
            </td>
        </tr>
    `;

    try {
        const resultado = await solicitarAPI(API_MATERIAS);

        if (!Array.isArray(resultado)) {
            throw new Error(
                "La API no devolvió una lista válida de materias."
            );
        }

        materias = resultado;
        mostrarMaterias(materias);

    } catch (error) {
        console.error("Error al cargar materias:", error);

        tablaMaterias.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger py-4">
                    No fue posible cargar las materias.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// MOSTRAR MATERIAS EN LA TABLA
// =============================================

function mostrarMaterias(listaMaterias) {
    tablaMaterias.innerHTML = "";

    if (listaMaterias.length === 0) {
        tablaMaterias.innerHTML = `
            <tr>
                <td colspan="4" class="text-center py-4">
                    No hay materias registradas.
                </td>
            </tr>
        `;

        return;
    }

    listaMaterias.forEach(materia => {
        const fila = document.createElement("tr");

        const id = materia.idMateria;
        const nombre = materia.nombre ?? "";

        // La API devuelve Activo como carácter "1" o "0".
        const activo = String(materia.activo) === "1";

        fila.innerHTML = `
            <td>${id}</td>

            <td class="nombre-materia"></td>

            <td class="text-center">
                <span class="badge ${activo
                ? "bg-success text-white"
                : "bg-secondary text-white"}">
                    ${activo ? "Activa" : "Inactiva"}
                </span>
            </td>

            <td class="columna-acciones">
                <button
                    type="button"
                    class="btn btn-sm btn-outline-primary me-1"
                    data-accion="editar"
                    data-id="${id}"
                    title="Editar materia"
                    aria-label="Editar materia">

                    <i class="bi bi-pencil-square"></i>
                </button>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-accion="eliminar"
                    data-id="${id}"
                    title="Eliminar materia"
                    aria-label="Eliminar materia">

                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;

        // Mostrar el nombre como texto y no como HTML.
        fila.querySelector(".nombre-materia").textContent = nombre;

        tablaMaterias.appendChild(fila);
    });
}

// =============================================
// ABRIR MODAL PARA NUEVA MATERIA
// =============================================

function abrirModalNuevaMateria() {
    formularioMateria.reset();

    idMateriaInput.value = "";
    nombreInput.value = "";

    // El estado se maneja como un select con valores "1" y "0".
    activoInput.value = "1";

    tituloModalMateria.innerHTML = `
        <i class="bi bi-journal-plus me-2"></i>
        Nueva materia
    `;

    mostrarMensaje("", "success");

    modalMateria.show();
}

// =============================================
// ABRIR MODAL PARA EDITAR
// =============================================

async function abrirModalEditarMateria(id) {
    try {
        const materia = await solicitarAPI(`${API_MATERIAS}/${id}`);

        idMateriaInput.value = materia.idMateria;
        nombreInput.value = materia.nombre ?? "";

        // Compatible con el select de estado del HTML.
        activoInput.value = String(materia.activo);

        tituloModalMateria.innerHTML = `
            <i class="bi bi-pencil-square me-2"></i>
            Editar materia
        `;

        mostrarMensaje("", "success");

        modalMateria.show();

    } catch (error) {
        console.error("Error al consultar la materia:", error);
        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// CREAR O ACTUALIZAR MATERIA
// =============================================

async function guardarMateria(evento) {
    evento.preventDefault();

    const id = idMateriaInput.value.trim();
    const nombre = nombreInput.value.trim();

    if (!nombre) {
        mostrarMensaje(
            "Debes escribir el nombre de la materia.",
            "warning"
        );

        nombreInput.focus();
        return;
    }

    const materia = {
        nombre: nombre
    };

    if (id) {
        materia.idMateria = Number(id);
        materia.activo = activoInput.value;
    }

    btnGuardarMateria.disabled = true;

    const textoOriginal = btnGuardarMateria.innerHTML;

    btnGuardarMateria.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-1"
            role="status">
        </span>
        Guardando...
    `;

    try {
        if (id) {
            await solicitarAPI(`${API_MATERIAS}/${id}`, {
                method: "PUT",
                body: JSON.stringify(materia)
            });

            modalMateria.hide();

            mostrarMensaje(
                "La materia se actualizó correctamente.",
                "success"
            );

        } else {
            await solicitarAPI(API_MATERIAS, {
                method: "POST",
                body: JSON.stringify(materia)
            });

            modalMateria.hide();

            mostrarMensaje(
                "La materia se registró correctamente.",
                "success"
            );
        }

        await cargarMaterias();

    } catch (error) {
        console.error("Error al guardar la materia:", error);
        mostrarMensaje(error.message, "danger");

    } finally {
        btnGuardarMateria.disabled = false;
        btnGuardarMateria.innerHTML = textoOriginal;
    }
}

// =============================================
// ELIMINAR MATERIA
// =============================================

async function eliminarMateria(id) {
    const materia = materias.find(
        x => Number(x.idMateria) === Number(id)
    );

    if (!materia) {
        mostrarMensaje(
            "No se encontró la materia seleccionada.",
            "warning"
        );

        return;
    }

    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar la materia "${materia.nombre}"?`
    );

    if (!confirmar) {
        return;
    }

    try {
        await solicitarAPI(`${API_MATERIAS}/${id}`, {
            method: "DELETE"
        });

        mostrarMensaje(
            "La materia se eliminó correctamente.",
            "success"
        );

        await cargarMaterias();

    } catch (error) {
        console.error("Error al eliminar la materia:", error);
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
        await abrirModalEditarMateria(id);
    }

    if (accion === "eliminar") {
        await eliminarMateria(id);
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
