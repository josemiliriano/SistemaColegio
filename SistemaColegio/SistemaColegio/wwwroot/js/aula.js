
"use strict";

// =============================================
// CONFIGURACIÓN
// =============================================

const API_AULAS = "/api/Classroom";

const token = localStorage.getItem("token");

let modalAula;
let aulas = [];

// =============================================
// ELEMENTOS HTML
// =============================================

const tablaAulas = document.getElementById("tablaAulas");
const mensaje = document.getElementById("mensaje");

const modalAulaElemento = document.getElementById("modalAula");
const formularioAula = document.getElementById("formAula");

const tituloModalAula = document.getElementById("tituloModalAula");

const idAulaInput = document.getElementById("idAula");
const nombreInput = document.getElementById("nombre");
const ubicacionInput = document.getElementById("ubicacion");
const capacidadInput = document.getElementById("capacidad");
const activoInput = document.getElementById("activo");

const btnNuevaAula = document.getElementById("btnNuevaAula");
const btnGuardarAula = document.getElementById("btnGuardarAula");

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
        !tablaAulas ||
        !mensaje ||
        !modalAulaElemento ||
        !formularioAula ||
        !tituloModalAula ||
        !idAulaInput ||
        !nombreInput ||
        !ubicacionInput ||
        !capacidadInput ||
        !activoInput ||
        !btnNuevaAula ||
        !btnGuardarAula
    ) {
        console.error(
            "No se encontraron todos los elementos HTML necesarios para el módulo de aulas."
        );

        return;
    }

    try {

        modalAula = new bootstrap.Modal(modalAulaElemento);

    } catch (error) {

        mostrarMensaje(
            "No se pudo inicializar el formulario. Comprueba que Bootstrap esté cargado.",
            "danger"
        );

        console.error("Error al inicializar Bootstrap:", error);
        return;
    }

    btnNuevaAula.addEventListener("click", abrirModalNuevaAula);

    formularioAula.addEventListener("submit", guardarAula);

    tablaAulas.addEventListener("click", manejarAccionesTabla);

    cargarAulas();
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
// CARGAR AULAS
// =============================================

async function cargarAulas() {

    tablaAulas.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-4">

                <div
                    class="spinner-border spinner-border-sm text-primary me-2"
                    role="status">
                </div>

                Cargando aulas...

            </td>
        </tr>
    `;

    try {

        const resultado = await solicitarAPI(API_AULAS);

        if (!Array.isArray(resultado)) {
            throw new Error(
                "La API no devolvió una lista válida de aulas."
            );
        }

        aulas = resultado;

        mostrarAulas(aulas);

    } catch (error) {

        console.error("Error al cargar aulas:", error);

        tablaAulas.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    No fue posible cargar las aulas.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// MOSTRAR AULAS EN LA TABLA
// =============================================

function mostrarAulas(listaAulas) {

    tablaAulas.innerHTML = "";

    if (listaAulas.length === 0) {

        tablaAulas.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No hay aulas registradas.
                </td>
            </tr>
        `;

        return;
    }

    listaAulas.forEach(aula => {

        const fila = document.createElement("tr");

        const id = aula.idAula;

        const activo = String(aula.activo) === "1";

        fila.innerHTML = `
            <td>${id}</td>

            <td class="nombre-aula"></td>

            <td class="ubicacion-aula"></td>

            <td>${aula.capacidad ?? ""}</td>

            <td class="text-center">

                <span class="badge ${activo
                ? "bg-success text-white"
                : "bg-secondary text-white"}">

                    ${activo ? "Activa" : "Inactiva"}

                </span>

            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-primary me-1"
                    data-accion="editar"
                    data-id="${id}"
                    title="Editar aula"
                    aria-label="Editar aula">

                    <i class="bi bi-pencil-square"></i>

                </button>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-accion="eliminar"
                    data-id="${id}"
                    title="Eliminar aula"
                    aria-label="Eliminar aula">

                    <i class="bi bi-trash"></i>

                </button>

            </td>
        `;

        fila.querySelector(".nombre-aula").textContent =
            aula.nombre ?? "";

        fila.querySelector(".ubicacion-aula").textContent =
            aula.ubicacion ?? "";

        tablaAulas.appendChild(fila);
    });
}

// =============================================
// ABRIR MODAL PARA NUEVA AULA
// =============================================

function abrirModalNuevaAula() {

    formularioAula.reset();

    idAulaInput.value = "";

    nombreInput.value = "";
    ubicacionInput.value = "";
    capacidadInput.value = "";

    activoInput.value = "1";

    // El estado solamente se utiliza al editar.
    document.getElementById("contenedorActivo").classList.add("d-none");

    tituloModalAula.innerHTML = `
        <i class="bi bi-building-add me-2"></i>
        Nueva aula
    `;

    mostrarMensaje("", "success");

    modalAula.show();
}

// =============================================
// ABRIR MODAL PARA EDITAR AULA
// =============================================

async function abrirModalEditarAula(id) {

    try {

        const aula = await solicitarAPI(`${API_AULAS}/${id}`);

        idAulaInput.value = aula.idAula;

        nombreInput.value = aula.nombre ?? "";

        ubicacionInput.value = aula.ubicacion ?? "";

        capacidadInput.value = aula.capacidad ?? "";

        activoInput.value = String(aula.activo);

        document.getElementById("contenedorActivo").classList.remove("d-none");

        tituloModalAula.innerHTML = `
            <i class="bi bi-pencil-square me-2"></i>
            Editar aula
        `;

        mostrarMensaje("", "success");

        modalAula.show();

    } catch (error) {

        console.error("Error al consultar el aula:", error);

        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// CREAR O ACTUALIZAR AULA
// =============================================

async function guardarAula(evento) {

    evento.preventDefault();

    const id = idAulaInput.value.trim();

    const nombre = nombreInput.value.trim();

    const ubicacion = ubicacionInput.value.trim();

    const capacidad = Number(capacidadInput.value);

    if (!nombre) {

        mostrarMensaje(
            "Debes escribir el nombre del aula.",
            "warning"
        );

        nombreInput.focus();
        return;
    }

    if (!ubicacion) {

        mostrarMensaje(
            "Debes escribir la ubicación del aula.",
            "warning"
        );

        ubicacionInput.focus();
        return;
    }

    if (!Number.isInteger(capacidad) || capacidad <= 0) {

        mostrarMensaje(
            "La capacidad debe ser un número entero mayor que cero.",
            "warning"
        );

        capacidadInput.focus();
        return;
    }

    const aula = {
        nombre: nombre,
        ubicacion: ubicacion,
        capacidad: capacidad
    };

    if (id) {

        aula.idAula = Number(id);

        aula.activo = activoInput.value;
    }

    btnGuardarAula.disabled = true;

    const textoOriginal = btnGuardarAula.innerHTML;

    btnGuardarAula.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-1"
            role="status">
        </span>

        Guardando...
    `;

    try {

        if (id) {

            await solicitarAPI(`${API_AULAS}/${id}`, {
                method: "PUT",
                body: JSON.stringify(aula)
            });

            modalAula.hide();

            mostrarMensaje(
                "El aula se actualizó correctamente.",
                "success"
            );

        } else {

            await solicitarAPI(API_AULAS, {
                method: "POST",
                body: JSON.stringify(aula)
            });

            modalAula.hide();

            mostrarMensaje(
                "El aula se registró correctamente.",
                "success"
            );
        }

        await cargarAulas();

    } catch (error) {

        console.error("Error al guardar el aula:", error);

        mostrarMensaje(error.message, "danger");

    } finally {

        btnGuardarAula.disabled = false;

        btnGuardarAula.innerHTML = textoOriginal;
    }
}

// =============================================
// ELIMINAR AULA
// =============================================

async function eliminarAula(id) {

    const aula = aulas.find(
        x => Number(x.idAula) === Number(id)
    );

    if (!aula) {

        mostrarMensaje(
            "No se encontró el aula seleccionada.",
            "warning"
        );

        return;
    }

    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar el aula "${aula.nombre}"?`
    );

    if (!confirmar) {
        return;
    }

    try {

        await solicitarAPI(`${API_AULAS}/${id}`, {
            method: "DELETE"
        });

        mostrarMensaje(
            "El aula se eliminó correctamente.",
            "success"
        );

        await cargarAulas();

    } catch (error) {

        console.error("Error al eliminar el aula:", error);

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

        await abrirModalEditarAula(id);
    }

    if (accion === "eliminar") {

        await eliminarAula(id);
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
