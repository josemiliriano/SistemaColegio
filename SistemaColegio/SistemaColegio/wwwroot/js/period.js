
"use strict";

// =============================================
// CONFIGURACIÓN
// =============================================

const API_PERIODOS = "/api/Period";

const token = localStorage.getItem("token");

let modalPeriodo;
let periodos = [];

// =============================================
// ELEMENTOS HTML
// =============================================

const tablaPeriodos = document.getElementById("tablaPeriodos");
const mensaje = document.getElementById("mensaje");

const modalPeriodoElemento = document.getElementById("modalPeriodo");
const formularioPeriodo = document.getElementById("formPeriodo");

const tituloModalPeriodo = document.getElementById("tituloModalPeriodo");

const idPeriodoInput = document.getElementById("idPeriodo");
const nombreInput = document.getElementById("nombre");
const fechaInicioInput = document.getElementById("fechaInicio");
const fechaFinInput = document.getElementById("fechaFin");
const activoInput = document.getElementById("activo");

const btnNuevoPeriodo = document.getElementById("btnNuevoPeriodo");
const btnGuardarPeriodo = document.getElementById("btnGuardarPeriodo");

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
        !tablaPeriodos ||
        !mensaje ||
        !modalPeriodoElemento ||
        !formularioPeriodo ||
        !tituloModalPeriodo ||
        !idPeriodoInput ||
        !nombreInput ||
        !fechaInicioInput ||
        !fechaFinInput ||
        !activoInput ||
        !btnNuevoPeriodo ||
        !btnGuardarPeriodo
    ) {
        console.error(
            "No se encontraron todos los elementos HTML necesarios para el módulo de períodos."
        );

        return;
    }

    try {

        modalPeriodo = new bootstrap.Modal(modalPeriodoElemento);

    } catch (error) {

        mostrarMensaje(
            "No se pudo inicializar el formulario. Comprueba que Bootstrap esté cargado.",
            "danger"
        );

        console.error("Error al inicializar Bootstrap:", error);
        return;
    }

    btnNuevoPeriodo.addEventListener("click", abrirModalNuevoPeriodo);

    formularioPeriodo.addEventListener("submit", guardarPeriodo);

    tablaPeriodos.addEventListener("click", manejarAccionesTabla);

    cargarPeriodos();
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
// CARGAR PERÍODOS
// =============================================

async function cargarPeriodos() {

    tablaPeriodos.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-4">

                <div
                    class="spinner-border spinner-border-sm text-primary me-2"
                    role="status">
                </div>

                Cargando períodos...

            </td>
        </tr>
    `;

    try {

        const resultado = await solicitarAPI(API_PERIODOS);

        if (!Array.isArray(resultado)) {
            throw new Error(
                "La API no devolvió una lista válida de períodos."
            );
        }

        periodos = resultado;

        mostrarPeriodos(periodos);

    } catch (error) {

        console.error("Error al cargar períodos:", error);

        tablaPeriodos.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    No fue posible cargar los períodos.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// MOSTRAR PERÍODOS EN LA TABLA
// =============================================

function mostrarPeriodos(listaPeriodos) {

    tablaPeriodos.innerHTML = "";

    if (listaPeriodos.length === 0) {

        tablaPeriodos.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No hay períodos registrados.
                </td>
            </tr>
        `;

        return;
    }

    listaPeriodos.forEach(periodo => {

        const fila = document.createElement("tr");

        const id = periodo.idPeriodo;

        const activo = String(periodo.activo) === "1";

        fila.innerHTML = `
            <td>${id}</td>

            <td class="nombre-periodo"></td>

            <td>${formatearFecha(periodo.fechaInicio)}</td>

            <td>${formatearFecha(periodo.fechaFin)}</td>

            <td class="text-center">

                <span class="badge ${activo
                ? "bg-success text-white"
                : "bg-secondary text-white"}">

                    ${activo ? "Activo" : "Inactivo"}

                </span>

            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-primary me-1"
                    data-accion="editar"
                    data-id="${id}"
                    title="Editar período"
                    aria-label="Editar período">

                    <i class="bi bi-pencil-square"></i>

                </button>

                <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-accion="eliminar"
                    data-id="${id}"
                    title="Eliminar período"
                    aria-label="Eliminar período">

                    <i class="bi bi-trash"></i>

                </button>

            </td>
        `;

        fila.querySelector(".nombre-periodo").textContent =
            periodo.nombre ?? "";

        tablaPeriodos.appendChild(fila);
    });
}

// =============================================
// FORMATEAR FECHAS
// =============================================

function formatearFecha(fecha) {

    if (!fecha) {
        return "";
    }

    const fechaTexto = String(fecha).substring(0, 10);

    const partes = fechaTexto.split("-");

    if (partes.length !== 3) {
        return fechaTexto;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// =============================================
// ABRIR MODAL PARA NUEVO PERÍODO
// =============================================

function abrirModalNuevoPeriodo() {

    formularioPeriodo.reset();

    idPeriodoInput.value = "";

    nombreInput.value = "";
    fechaInicioInput.value = "";
    fechaFinInput.value = "";

    activoInput.value = "1";

    // El estado solamente se utiliza al editar.
    document.getElementById("contenedorActivo").classList.add("d-none");

    tituloModalPeriodo.innerHTML = `
        <i class="bi bi-calendar-plus me-2"></i>
        Nuevo período
    `;

    mostrarMensaje("", "success");

    modalPeriodo.show();
}

// =============================================
// ABRIR MODAL PARA EDITAR PERÍODO
// =============================================

async function abrirModalEditarPeriodo(id) {

    try {

        const periodo = await solicitarAPI(`${API_PERIODOS}/${id}`);

        idPeriodoInput.value = periodo.idPeriodo;

        nombreInput.value = periodo.nombre ?? "";

        fechaInicioInput.value =
            String(periodo.fechaInicio).substring(0, 10);

        fechaFinInput.value =
            String(periodo.fechaFin).substring(0, 10);

        activoInput.value = String(periodo.activo);

        document.getElementById("contenedorActivo").classList.remove("d-none");

        tituloModalPeriodo.innerHTML = `
            <i class="bi bi-pencil-square me-2"></i>
            Editar período
        `;

        mostrarMensaje("", "success");

        modalPeriodo.show();

    } catch (error) {

        console.error("Error al consultar el período:", error);

        mostrarMensaje(error.message, "danger");
    }
}

// =============================================
// CREAR O ACTUALIZAR PERÍODO
// =============================================

async function guardarPeriodo(evento) {

    evento.preventDefault();

    const id = idPeriodoInput.value.trim();

    const nombre = nombreInput.value.trim();

    const fechaInicio = fechaInicioInput.value;

    const fechaFin = fechaFinInput.value;

    if (!nombre) {

        mostrarMensaje(
            "Debes escribir el nombre del período.",
            "warning"
        );

        nombreInput.focus();
        return;
    }

    if (!fechaInicio || !fechaFin) {

        mostrarMensaje(
            "Debes seleccionar la fecha de inicio y la fecha de fin.",
            "warning"
        );

        return;
    }

    if (fechaInicio > fechaFin) {

        mostrarMensaje(
            "La fecha de inicio no puede ser posterior a la fecha de fin.",
            "warning"
        );

        fechaInicioInput.focus();
        return;
    }

    const periodo = {
        nombre: nombre,
        fechaInicio: fechaInicio,
        fechaFin: fechaFin
    };

    if (id) {

        periodo.idPeriodo = Number(id);

        periodo.activo = activoInput.value;
    }

    btnGuardarPeriodo.disabled = true;

    const textoOriginal = btnGuardarPeriodo.innerHTML;

    btnGuardarPeriodo.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-1"
            role="status">
        </span>

        Guardando...
    `;

    try {

        if (id) {

            await solicitarAPI(`${API_PERIODOS}/${id}`, {
                method: "PUT",
                body: JSON.stringify(periodo)
            });

            modalPeriodo.hide();

            mostrarMensaje(
                "El período se actualizó correctamente.",
                "success"
            );

        } else {

            await solicitarAPI(API_PERIODOS, {
                method: "POST",
                body: JSON.stringify(periodo)
            });

            modalPeriodo.hide();

            mostrarMensaje(
                "El período se registró correctamente.",
                "success"
            );
        }

        await cargarPeriodos();

    } catch (error) {

        console.error("Error al guardar el período:", error);

        mostrarMensaje(error.message, "danger");

    } finally {

        btnGuardarPeriodo.disabled = false;

        btnGuardarPeriodo.innerHTML = textoOriginal;
    }
}

// =============================================
// ELIMINAR PERÍODO
// =============================================

async function eliminarPeriodo(id) {

    const periodo = periodos.find(
        x => Number(x.idPeriodo) === Number(id)
    );

    if (!periodo) {

        mostrarMensaje(
            "No se encontró el período seleccionado.",
            "warning"
        );

        return;
    }

    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar el período "${periodo.nombre}"?`
    );

    if (!confirmar) {
        return;
    }

    try {

        await solicitarAPI(`${API_PERIODOS}/${id}`, {
            method: "DELETE"
        });

        mostrarMensaje(
            "El período se eliminó correctamente.",
            "success"
        );

        await cargarPeriodos();

    } catch (error) {

        console.error("Error al eliminar el período:", error);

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

        await abrirModalEditarPeriodo(id);
    }

    if (accion === "eliminar") {

        await eliminarPeriodo(id);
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
