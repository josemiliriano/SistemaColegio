
"use strict";

// =============================================
// SESIÓN Y ELEMENTOS DEL DOM
// =============================================

const token = localStorage.getItem("token");

const tablaEstudiantes = document.getElementById("tablaEstudiantes");
const mensajeAlerta = document.getElementById("mensajeAlerta");

const formEstudiante = document.getElementById("formEstudiante");

const modalElemento = document.getElementById("modalEstudiante");
const modalEstudiante = new bootstrap.Modal(modalElemento);

const btnNuevoEstudiante = document.getElementById("btnNuevoEstudiante");
const btnGuardar = document.getElementById("btnGuardar");

const tituloModal = document.getElementById("tituloModal");

const idEstudiante = document.getElementById("idEstudiante");
const idPersona = document.getElementById("idPersona");

const nombres = document.getElementById("nombres");
const apellidos = document.getElementById("apellidos");
const fechaNacimiento = document.getElementById("fechaNacimiento");
const telefono = document.getElementById("telefono");
const direccion = document.getElementById("direccion");

const codigoEstudiante = document.getElementById("codigoEstudiante");
const idSessionPeriod = document.getElementById("idSessionPeriod");
const activo = document.getElementById("activo");

const contenedorEstado = document.getElementById("contenedorEstado");

// Buscador y paginación
const buscarEstudiante = document.getElementById("buscarEstudiante");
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

let estudiantes = [];
let sessionPeriods = [];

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

        throw new Error("No tienes autorización para realizar esta operación.");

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
// CARGAR SECCIONES Y PERÍODOS
// =============================================

async function cargarSessionPeriods() {

    try {

        const resultado = await solicitarAPI(
            "/api/SessionPeriod/not-deleted"
        );

        sessionPeriods = Array.isArray(resultado)
            ? resultado.filter(item => item.activo === "1")
            : [];

        idSessionPeriod.innerHTML = `
            <option value="">Seleccione una opción</option>
        `;

        sessionPeriods.forEach(item => {

            const opcion = document.createElement("option");

            opcion.value = item.idSessionPeriod;

            opcion.textContent =
                `Sección ${item.idSeccion} | ` +
                `Período ${item.idPeriodo} | ` +
                `Aula ${item.idAula}`;

            idSessionPeriod.appendChild(opcion);

        });

    }
    catch (error) {

        mostrarMensaje(
            "No fue posible cargar las relaciones sección-período: " +
            error.message,
            "danger"
        );

    }

}


// =============================================
// OBTENER DESCRIPCIÓN DE SECCIÓN / PERÍODO
// =============================================

function obtenerDescripcionSessionPeriod(id) {

    const relacion = sessionPeriods.find(
        item => item.idSessionPeriod === Number(id)
    );

    if (!relacion) {
        return `Relación ${id ?? ""}`;
    }

    return (
        `Sección ${relacion.idSeccion} | ` +
        `Período ${relacion.idPeriodo} | ` +
        `Aula ${relacion.idAula}`
    );

}


// =============================================
// CARGAR ESTUDIANTES
// =============================================

async function cargarEstudiantes() {

    tablaEstudiantes.innerHTML = `
        <tr>
            <td colspan="8" class="text-center py-4">

                <div class="spinner-border text-primary"></div>

                <p class="mt-2 mb-0">
                    Cargando estudiantes...
                </p>

            </td>
        </tr>
    `;

    try {

        const resultado = await solicitarAPI(
            "/api/Estudent/not-deleted"
        );

        estudiantes = Array.isArray(resultado)
            ? resultado
            : [];

        paginaActual = 1;

        mostrarEstudiantes();

    }
    catch (error) {

        tablaEstudiantes.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger py-4">
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

    }

}


// =============================================
// FILTRAR ESTUDIANTES POR NOMBRE
// =============================================

function obtenerEstudiantesFiltrados() {

    const textoBusqueda = buscarEstudiante.value
        .trim()
        .toLowerCase();

    return estudiantes.filter(estudiante => {

        const nombreCompleto =
            `${estudiante.nombres ?? ""} ${estudiante.apellidos ?? ""}`
                .toLowerCase();

        return nombreCompleto.includes(textoBusqueda);

    });

}


// =============================================
// MOSTRAR ESTUDIANTES Y PAGINACIÓN
// =============================================

function mostrarEstudiantes() {

    const estudiantesFiltrados = obtenerEstudiantesFiltrados();

    const totalRegistros = estudiantesFiltrados.length;

    const totalPaginas = Math.max(
        1,
        Math.ceil(totalRegistros / registrosPorPagina)
    );

    // Asegurar que la página actual sea válida
    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    const indiceInicial = (paginaActual - 1) * registrosPorPagina;

    const indiceFinal = indiceInicial + registrosPorPagina;

    const estudiantesPagina = estudiantesFiltrados.slice(
        indiceInicial,
        indiceFinal
    );

    tablaEstudiantes.innerHTML = "";


    // =========================================
    // SI NO HAY REGISTROS
    // =========================================

    if (totalRegistros === 0) {

        tablaEstudiantes.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted py-4">
                    No se encontraron estudiantes.
                </td>
            </tr>
        `;

    }
    else {

        estudiantesPagina.forEach(estudiante => {

            const fila = document.createElement("tr");

            const estadoActivo = estudiante.activo === "1";

            const fecha = estudiante.fechaNacimiento
                ? estudiante.fechaNacimiento.substring(0, 10)
                : "";

            fila.innerHTML = `

                <td>${escaparHTML(estudiante.codigoEstudiante)}</td>

                <td>${escaparHTML(estudiante.nombres)}</td>

                <td>${escaparHTML(estudiante.apellidos)}</td>

                <td>${escaparHTML(fecha)}</td>

                <td>${escaparHTML(estudiante.telefono)}</td>

                <td>
                    ${escaparHTML(
                obtenerDescripcionSessionPeriod(
                    estudiante.idSessionPeriod
                )
            )}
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
                            data-id="${estudiante.idEstudiante}"
                            title="Editar">

                        <i class="bi bi-pencil-square"></i>

                    </button>

                    <button class="btn btn-sm btn-danger"
                            data-accion="eliminar"
                            data-id="${estudiante.idEstudiante}"
                            title="Eliminar">

                        <i class="bi bi-trash"></i>

                    </button>

                </td>

            `;

            tablaEstudiantes.appendChild(fila);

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

    formEstudiante.reset();

    idEstudiante.value = "";
    idPersona.value = "";

    activo.value = "1";

    contenedorEstado.classList.add("d-none");

    tituloModal.textContent = "Nuevo estudiante";

    btnGuardar.innerHTML = `
        <i class="bi bi-save me-1"></i>
        Guardar
    `;

}


// =============================================
// ABRIR MODAL PARA CREAR
// =============================================

function nuevoEstudiante() {

    limpiarFormulario();

    modalEstudiante.show();

}


// =============================================
// EDITAR ESTUDIANTE
// =============================================

async function editarEstudiante(id) {

    try {

        const estudiante = await solicitarAPI(
            `/api/Estudent/${id}`
        );

        if (!estudiante) {

            mostrarMensaje(
                "No se encontró el estudiante.",
                "danger"
            );

            return;
        }

        limpiarFormulario();

        idEstudiante.value = estudiante.idEstudiante;
        idPersona.value = estudiante.idPersona;

        nombres.value = estudiante.nombres ?? "";
        apellidos.value = estudiante.apellidos ?? "";

        fechaNacimiento.value = estudiante.fechaNacimiento
            ? estudiante.fechaNacimiento.substring(0, 10)
            : "";

        telefono.value = estudiante.telefono ?? "";
        direccion.value = estudiante.direccion ?? "";

        codigoEstudiante.value = estudiante.codigoEstudiante ?? "";

        idSessionPeriod.value = estudiante.idSessionPeriod ?? "";

        activo.value = estudiante.activo ?? "1";

        contenedorEstado.classList.remove("d-none");

        tituloModal.textContent = "Editar estudiante";

        btnGuardar.innerHTML = `
            <i class="bi bi-pencil-square me-1"></i>
            Actualizar
        `;

        modalEstudiante.show();

    }
    catch (error) {

        mostrarMensaje(
            error.message,
            "danger"
        );

    }

}


// =============================================
// GUARDAR ESTUDIANTE
// =============================================

async function guardarEstudiante(evento) {

    evento.preventDefault();

    const editando = idEstudiante.value !== "";

    const datos = {

        nombres: nombres.value.trim(),

        apellidos: apellidos.value.trim(),

        fechaNacimiento: fechaNacimiento.value,

        telefono: telefono.value.trim(),

        direccion: direccion.value.trim(),

        codigoEstudiante: Number(codigoEstudiante.value),

        idSessionPeriod: Number(idSessionPeriod.value)

    };


    if (editando) {

        datos.idEstudiante = Number(idEstudiante.value);

        datos.idPersona = Number(idPersona.value);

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
                `/api/Estudent/${idEstudiante.value}`,
                "PUT",
                datos
            );

            mostrarMensaje(
                "Estudiante actualizado correctamente."
            );

        }
        else {

            await solicitarAPI(
                "/api/Estudent",
                "POST",
                datos
            );

            mostrarMensaje(
                "Estudiante registrado correctamente."
            );

        }

        modalEstudiante.hide();

        limpiarFormulario();

        await cargarEstudiantes();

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
// ELIMINAR ESTUDIANTE
// =============================================

async function eliminarEstudiante(id) {

    const estudiante = estudiantes.find(
        item => item.idEstudiante === Number(id)
    );

    if (!estudiante) {
        return;
    }

    const confirmar = window.confirm(
        `¿Estás seguro de que deseas eliminar al estudiante ` +
        `${estudiante.nombres} ${estudiante.apellidos}?`
    );

    if (!confirmar) {
        return;
    }

    try {

        await solicitarAPI(
            `/api/Estudent/${id}`,
            "DELETE"
        );

        mostrarMensaje(
            "Estudiante eliminado correctamente."
        );

        await cargarEstudiantes();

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

// Nuevo estudiante
btnNuevoEstudiante.addEventListener(
    "click",
    nuevoEstudiante
);


// Guardar formulario
formEstudiante.addEventListener(
    "submit",
    guardarEstudiante
);


// Buscar por nombre y apellido
buscarEstudiante.addEventListener("input", () => {

    paginaActual = 1;

    mostrarEstudiantes();

});


// Cambiar cantidad de registros por página
cantidadPorPagina.addEventListener("change", () => {

    registrosPorPagina = Number(cantidadPorPagina.value);

    paginaActual = 1;

    mostrarEstudiantes();

});


// Página anterior
btnPaginaAnterior.addEventListener("click", () => {

    if (paginaActual > 1) {

        paginaActual--;

        mostrarEstudiantes();

    }

});


// Página siguiente
btnPaginaSiguiente.addEventListener("click", () => {

    const totalRegistros = obtenerEstudiantesFiltrados().length;

    const totalPaginas = Math.max(
        1,
        Math.ceil(totalRegistros / registrosPorPagina)
    );

    if (paginaActual < totalPaginas) {

        paginaActual++;

        mostrarEstudiantes();

    }

});


// Editar y eliminar
tablaEstudiantes.addEventListener("click", evento => {

    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const id = boton.dataset.id;

    if (boton.dataset.accion === "editar") {

        editarEstudiante(id);

    }

    if (boton.dataset.accion === "eliminar") {

        eliminarEstudiante(id);

    }

});


// =============================================
// INICIALIZACIÓN
// =============================================

async function inicializarModulo() {

    if (!token) {
        return;
    }

    await cargarSessionPeriods();

    await cargarEstudiantes();

}

inicializarModulo();
