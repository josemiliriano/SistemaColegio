
"use strict";

// =============================================
// SESIÓN Y ELEMENTOS DEL DOM
// =============================================

const token = localStorage.getItem("token");

const tablaSubPeriodos = document.getElementById("tablaSubPeriodos");
const mensajeAlerta = document.getElementById("mensajeAlerta");

const formSubPeriodo = document.getElementById("formSubPeriodo");

const modalElemento = document.getElementById("modalSubPeriodo");
const modalSubPeriodo = new bootstrap.Modal(modalElemento);

const btnNuevoSubPeriodo = document.getElementById("btnNuevoSubPeriodo");
const btnGuardar = document.getElementById("btnGuardar");

const tituloModal = document.getElementById("tituloModal");

const idSubPeriodo = document.getElementById("idSubPeriodo");
const nombre = document.getElementById("nombre");
const orden = document.getElementById("orden");
const activo = document.getElementById("activo");

const contenedorEstado = document.getElementById("contenedorEstado");

// Buscador y paginación
const buscarSubPeriodo = document.getElementById("buscarSubPeriodo");
const cantidadPorPagina = document.getElementById("cantidadPorPagina");

const btnPaginaAnterior = document.getElementById("btnPaginaAnterior");
const btnPaginaSiguiente = document.getElementById("btnPaginaSiguiente");

const itemPaginaAnterior = document.getElementById("itemPaginaAnterior");
const itemPaginaSiguiente = document.getElementById("itemPaginaSiguiente");

const paginaActualElemento = document.getElementById("paginaActual");
const informacionPaginacion = document.getElementById("informacionPaginacion");


// =============================================
// VARIABLES
// =============================================

let subPeriodos = [];

let paginaActual = 1;
let registrosPorPagina = 10;


// =============================================
// VALIDAR SESIÓN
// =============================================

if (!token) {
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
            "Accept": "application/json"
        }
    };

    if (datos !== null) {

        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(datos);

    }

    const respuesta = await fetch(url, opciones);

    if (respuesta.status === 401 || respuesta.status === 403) {

        window.location.href = "/pages/login.html";

        throw new Error(
            "No tienes autorización para realizar esta operación."
        );

    }

    const contenido = await respuesta.text();

    let resultado = null;

    if (contenido) {

        try {
            resultado = JSON.parse(contenido);
        }
        catch {
            resultado = contenido;
        }

    }

    if (!respuesta.ok) {

        const mensaje =
            resultado?.mensaje ||
            resultado?.title ||
            resultado?.message ||
            "Ocurrió un error al comunicarse con el servidor.";

        throw new Error(mensaje);

    }

    return resultado;
}


// =============================================
// MENSAJES
// =============================================

function mostrarMensaje(mensaje, tipo = "success") {

    mensajeAlerta.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show"
             role="alert">

            ${escaparHTML(mensaje)}

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert">
            </button>

        </div>
    `;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// =============================================
// ESCAPAR HTML
// =============================================

function escaparHTML(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caracter => {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];

    });

}


// =============================================
// CARGAR SUBPERÍODOS
// =============================================

async function cargarSubPeriodos() {

    tablaSubPeriodos.innerHTML = `
        <tr>
            <td colspan="4" class="text-center py-4">

                <div class="spinner-border text-primary"></div>

                <p class="mt-2 mb-0">
                    Cargando subperíodos...
                </p>

            </td>
        </tr>
    `;

    try {

        const resultado = await solicitarAPI(
            "/api/SubPeriod/not-deleted"
        );

        subPeriodos = Array.isArray(resultado)
            ? resultado
            : [];

        // Ordenar por el campo Orden
        subPeriodos.sort(
            (a, b) => a.orden - b.orden
        );

        paginaActual = 1;

        mostrarSubPeriodos();

    }
    catch (error) {

        tablaSubPeriodos.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger py-4">
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

    }

}


// =============================================
// FILTRAR SUBPERÍODOS POR NOMBRE
// =============================================

function obtenerSubPeriodosFiltrados() {

    const textoBusqueda = buscarSubPeriodo.value
        .trim()
        .toLowerCase();

    return subPeriodos.filter(subPeriodo => {

        return String(subPeriodo.nombre ?? "")
            .toLowerCase()
            .includes(textoBusqueda);

    });

}


// =============================================
// MOSTRAR SUBPERÍODOS Y PAGINACIÓN
// =============================================

function mostrarSubPeriodos() {

    const subPeriodosFiltrados = obtenerSubPeriodosFiltrados();

    const totalRegistros = subPeriodosFiltrados.length;

    const totalPaginas = Math.max(
        1,
        Math.ceil(totalRegistros / registrosPorPagina)
    );

    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    const indiceInicial = (paginaActual - 1) * registrosPorPagina;

    const indiceFinal = indiceInicial + registrosPorPagina;

    const subPeriodosPagina = subPeriodosFiltrados.slice(
        indiceInicial,
        indiceFinal
    );

    tablaSubPeriodos.innerHTML = "";


    // =========================================
    // SI NO HAY REGISTROS
    // =========================================

    if (totalRegistros === 0) {

        tablaSubPeriodos.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted py-4">
                    No se encontraron subperíodos.
                </td>
            </tr>
        `;

    }
    else {

        subPeriodosPagina.forEach(subPeriodo => {

            const fila = document.createElement("tr");

            const estadoActivo = subPeriodo.activo === "1";

            fila.innerHTML = `

                <td class="fw-semibold">
                    ${escaparHTML(subPeriodo.nombre)}
                </td>

                <td>
                    ${escaparHTML(subPeriodo.orden)}
                </td>

                <td>

                    <span class="badge ${estadoActivo ? "bg-success" : "bg-secondary"
                }">

                        ${estadoActivo ? "Activo" : "Inactivo"}

                    </span>

                </td>

                <td class="text-center">

                    <button class="btn btn-sm btn-warning me-1"
                            data-accion="editar"
                            data-id="${subPeriodo.idSubPeriodo}"
                            title="Editar">

                        <i class="bi bi-pencil-square"></i>

                    </button>

                    <button class="btn btn-sm btn-danger"
                            data-accion="eliminar"
                            data-id="${subPeriodo.idSubPeriodo}"
                            title="Eliminar">

                        <i class="bi bi-trash"></i>

                    </button>

                </td>

            `;

            tablaSubPeriodos.appendChild(fila);

        });

    }


    // =========================================
    // INFORMACIÓN DE PAGINACIÓN
    // =========================================

    const desde = totalRegistros === 0
        ? 0
        : indiceInicial + 1;

    const hasta = Math.min(
        indiceFinal,
        totalRegistros
    );

    informacionPaginacion.textContent =
        `Mostrando ${desde} a ${hasta} de ${totalRegistros} registros`;

    paginaActualElemento.textContent =
        `Página ${paginaActual} de ${totalPaginas}`;


    // =========================================
    // BOTÓN ANTERIOR
    // =========================================

    btnPaginaAnterior.disabled = paginaActual === 1;

    itemPaginaAnterior.classList.toggle(
        "disabled",
        paginaActual === 1
    );


    // =========================================
    // BOTÓN SIGUIENTE
    // =========================================

    btnPaginaSiguiente.disabled = paginaActual === totalPaginas;

    itemPaginaSiguiente.classList.toggle(
        "disabled",
        paginaActual === totalPaginas
    );

}


// =============================================
// LIMPIAR FORMULARIO
// =============================================

function limpiarFormulario() {

    formSubPeriodo.reset();

    idSubPeriodo.value = "";

    activo.value = "1";

    contenedorEstado.classList.add("d-none");

    tituloModal.textContent = "Nuevo subperíodo";

    btnGuardar.innerHTML = `
        <i class="bi bi-save me-1"></i>
        Guardar
    `;

}


// =============================================
// ABRIR MODAL PARA CREAR
// =============================================

function nuevoSubPeriodo() {

    limpiarFormulario();

    modalSubPeriodo.show();

}


// =============================================
// EDITAR SUBPERÍODO
// =============================================

async function editarSubPeriodo(id) {

    try {

        const subPeriodo = await solicitarAPI(
            `/api/SubPeriod/${id}`
        );

        if (!subPeriodo) {

            mostrarMensaje(
                "No se encontró el subperíodo.",
                "danger"
            );

            return;
        }

        limpiarFormulario();

        idSubPeriodo.value = subPeriodo.idSubPeriodo;

        nombre.value = subPeriodo.nombre ?? "";

        orden.value = subPeriodo.orden ?? "";

        activo.value = subPeriodo.activo ?? "1";

        contenedorEstado.classList.remove("d-none");

        tituloModal.textContent = "Editar subperíodo";

        btnGuardar.innerHTML = `
            <i class="bi bi-pencil-square me-1"></i>
            Actualizar
        `;

        modalSubPeriodo.show();

    }
    catch (error) {

        mostrarMensaje(
            error.message,
            "danger"
        );

    }

}


// =============================================
// GUARDAR SUBPERÍODO
// =============================================

async function guardarSubPeriodo(evento) {

    evento.preventDefault();

    const editando = idSubPeriodo.value !== "";

    const datos = {

        nombre: nombre.value,

        orden: Number(orden.value)

    };


    if (editando) {

        datos.idSubPeriodo = Number(idSubPeriodo.value);

        datos.activo = activo.value;

    }


    btnGuardar.disabled = true;

    btnGuardar.innerHTML = `
        <span class="spinner-border spinner-border-sm me-1"></span>
        Guardando...
    `;


    try {

        if (editando) {

            await solicitarAPI(
                "/api/SubPeriod",
                "PUT",
                datos
            );

            mostrarMensaje(
                "Subperíodo actualizado correctamente."
            );

        }
        else {

            await solicitarAPI(
                "/api/SubPeriod",
                "POST",
                datos
            );

            mostrarMensaje(
                "Subperíodo registrado correctamente."
            );

        }

        modalSubPeriodo.hide();

        limpiarFormulario();

        await cargarSubPeriodos();

    }
    catch (error) {

        mostrarMensaje(
            error.message,
            "danger"
        );

    }
    finally {

        btnGuardar.disabled = false;

        btnGuardar.innerHTML = editando
            ? `<i class="bi bi-pencil-square me-1"></i> Actualizar`
            : `<i class="bi bi-save me-1"></i> Guardar`;

    }

}


// =============================================
// ELIMINAR SUBPERÍODO
// =============================================

async function eliminarSubPeriodo(id) {

    const subPeriodo = subPeriodos.find(
        item => item.idSubPeriodo === Number(id)
    );

    if (!subPeriodo) {
        return;
    }

    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar el subperíodo ${subPeriodo.nombre}?`
    );

    if (!confirmar) {
        return;
    }

    // El controlador recibe el DTO completo por el body.
    const datos = {

        idSubPeriodo: subPeriodo.idSubPeriodo,

        nombre: subPeriodo.nombre,

        orden: subPeriodo.orden,

        activo: subPeriodo.activo

    };

    try {

        await solicitarAPI(
            "/api/SubPeriod",
            "DELETE",
            datos
        );

        mostrarMensaje(
            "Subperíodo eliminado correctamente."
        );

        await cargarSubPeriodos();

    }
    catch (error) {

        mostrarMensaje(
            error.message,
            "danger"
        );

    }

}


// =============================================
// EVENTOS
// =============================================

// Nuevo subperíodo
btnNuevoSubPeriodo.addEventListener(
    "click",
    nuevoSubPeriodo
);


// Guardar formulario
formSubPeriodo.addEventListener(
    "submit",
    guardarSubPeriodo
);


// Buscar por nombre
buscarSubPeriodo.addEventListener("input", () => {

    paginaActual = 1;

    mostrarSubPeriodos();

});


// Cambiar cantidad de registros por página
cantidadPorPagina.addEventListener("change", () => {

    registrosPorPagina = Number(cantidadPorPagina.value);

    paginaActual = 1;

    mostrarSubPeriodos();

});


// Página anterior
btnPaginaAnterior.addEventListener("click", () => {

    if (paginaActual > 1) {

        paginaActual--;

        mostrarSubPeriodos();

    }

});


// Página siguiente
btnPaginaSiguiente.addEventListener("click", () => {

    const totalRegistros = obtenerSubPeriodosFiltrados().length;

    const totalPaginas = Math.max(
        1,
        Math.ceil(totalRegistros / registrosPorPagina)
    );

    if (paginaActual < totalPaginas) {

        paginaActual++;

        mostrarSubPeriodos();

    }

});


// Editar y eliminar
tablaSubPeriodos.addEventListener("click", evento => {

    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const id = boton.dataset.id;

    if (boton.dataset.accion === "editar") {

        editarSubPeriodo(id);

    }

    if (boton.dataset.accion === "eliminar") {

        eliminarSubPeriodo(id);

    }

});


// =============================================
// INICIALIZACIÓN
// =============================================

async function inicializarModulo() {

    if (!token) {
        return;
    }

    await cargarSubPeriodos();

}

inicializarModulo();
