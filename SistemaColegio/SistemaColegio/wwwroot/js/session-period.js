
const API_URL = "/api/SessionPeriod";

const token = localStorage.getItem("token");

const tablaSessionPeriod = document.getElementById("tablaSessionPeriod");
const formSessionPeriod = document.getElementById("formSessionPeriod");
const modalElemento = document.getElementById("modalSessionPeriod");
const modalSessionPeriod = new bootstrap.Modal(modalElemento);

const mensaje = document.getElementById("mensaje");

let sessionPeriods = [];
let secciones = [];
let periodos = [];
let aulas = [];

document.addEventListener("DOMContentLoaded", async () => {

    if (!token) {
        window.location.href = "/pages/login.html";
        return;
    }

    document.getElementById("nombreUsuario").textContent =
        localStorage.getItem("nombreUsuario") || "";

    await cargarCatalogos();
    await cargarSessionPeriods();
});


// ==========================================
// PETICIONES A LA API
// ==========================================

async function solicitarAPI(url, opciones = {}) {

    const configuracion = {
        ...opciones,
        headers: {
            "Authorization": `Bearer ${token}`,
            ...(opciones.headers || {})
        }
    };

    const respuesta = await fetch(url, configuracion);

    if (respuesta.status === 204) {
        return null;
    }

    const contenido = await respuesta.text();

    let datos = null;

    if (contenido) {
        try {
            datos = JSON.parse(contenido);
        } catch {
            datos = contenido;
        }
    }

    if (!respuesta.ok) {

        const error =
            datos?.mensaje ||
            datos?.title ||
            datos?.message ||
            datos?.detail ||
            (typeof datos === "string" ? datos : null) ||
            "Ocurrió un error al procesar la solicitud.";

        throw new Error(error);
    }

    return datos;
}


// ==========================================
// MENSAJES
// ==========================================

function mostrarMensaje(texto, tipo = "success") {

    mensaje.textContent = texto;
    mensaje.className = `alert alert-${tipo}`;

    setTimeout(() => {
        mensaje.classList.add("d-none");
    }, 4000);
}


// ==========================================
// CARGAR CATÁLOGOS
// ==========================================

async function cargarCatalogos() {

    try {

        const [datosSecciones, datosPeriodos, datosAulas] =
            await Promise.all([
                solicitarAPI("/api/Session/not-deleted"),
                solicitarAPI("/api/Period/not-deleted"),
                solicitarAPI("/api/Classroom/not-deleted")
            ]);

        secciones = datosSecciones || [];
        periodos = datosPeriodos || [];
        aulas = datosAulas || [];

        cargarOpcionesSecciones();
        cargarOpcionesPeriodos();
        cargarOpcionesAulas();

    } catch (error) {

        mostrarMensaje(
            `No fue posible cargar los catálogos: ${error.message}`,
            "danger"
        );
    }
}


// ==========================================
// SELECTOR DE SECCIONES
// ==========================================

function cargarOpcionesSecciones() {

    const selector = document.getElementById("idSeccion");

    selector.innerHTML = '<option value="">Seleccione una sección</option>';

    secciones
        .filter(seccion => String(seccion.activo) === "1")
        .forEach(seccion => {

            const opcion = document.createElement("option");

            opcion.value = seccion.idSeccion;
            opcion.textContent = seccion.nombre;

            selector.appendChild(opcion);
        });
}


// ==========================================
// SELECTOR DE PERÍODOS
// ==========================================

function cargarOpcionesPeriodos() {

    const selector = document.getElementById("idPeriodo");

    selector.innerHTML = '<option value="">Seleccione un período</option>';

    periodos
        .filter(periodo => String(periodo.activo) === "1")
        .forEach(periodo => {

            const opcion = document.createElement("option");

            opcion.value = periodo.idPeriodo;
            opcion.textContent = periodo.nombre;

            selector.appendChild(opcion);
        });
}


// ==========================================
// SELECTOR DE AULAS
// ==========================================

function cargarOpcionesAulas() {

    const selector = document.getElementById("idAula");

    selector.innerHTML = '<option value="">Seleccione un aula</option>';

    aulas
        .filter(aula => String(aula.activo) === "1")
        .forEach(aula => {

            const opcion = document.createElement("option");

            opcion.value = aula.idAula;
            opcion.textContent =
                `${aula.nombre} - ${aula.ubicacion} (Capacidad: ${aula.capacidad})`;

            selector.appendChild(opcion);
        });
}


// ==========================================
// LISTAR SESIONES POR PERÍODO
// ==========================================

async function cargarSessionPeriods() {

    try {

        tablaSessionPeriod.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    Cargando asignaciones...
                </td>
            </tr>
        `;

        sessionPeriods = await solicitarAPI(`${API_URL}/not-deleted`);

        mostrarSessionPeriods();

    } catch (error) {

        tablaSessionPeriod.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Error al cargar las asignaciones.
                </td>
            </tr>
        `;

        mostrarMensaje(error.message, "danger");
    }
}


// ==========================================
// MOSTRAR ASIGNACIONES EN LA TABLA
// ==========================================

function mostrarSessionPeriods() {

    tablaSessionPeriod.innerHTML = "";

    if (!sessionPeriods || sessionPeriods.length === 0) {

        tablaSessionPeriod.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No hay asignaciones registradas.
                </td>
            </tr>
        `;

        return;
    }

    sessionPeriods.forEach(registro => {

        const fila = document.createElement("tr");

        const seccion = secciones.find(
            item => item.idSeccion === registro.idSeccion
        );

        const periodo = periodos.find(
            item => item.idPeriodo === registro.idPeriodo
        );

        const aula = aulas.find(
            item => item.idAula === registro.idAula
        );

        const celdaId = document.createElement("td");
        celdaId.textContent = registro.idSessionPeriod;

        const celdaSeccion = document.createElement("td");
        celdaSeccion.textContent = seccion?.nombre || `ID: ${registro.idSeccion}`;

        const celdaPeriodo = document.createElement("td");
        celdaPeriodo.textContent = periodo?.nombre || `ID: ${registro.idPeriodo}`;

        const celdaAula = document.createElement("td");
        celdaAula.textContent = aula?.nombre || `ID: ${registro.idAula}`;

        const celdaEstado = document.createElement("td");

        const badge = document.createElement("span");

        if (String(registro.activo) === "1") {
            badge.className = "badge bg-success";
            badge.textContent = "Activo";
        } else {
            badge.className = "badge bg-danger";
            badge.textContent = "Inactivo";
        }

        celdaEstado.appendChild(badge);

        const celdaAcciones = document.createElement("td");
        celdaAcciones.className = "text-center";

        const btnEditar = document.createElement("button");
        btnEditar.className = "btn btn-warning btn-sm me-2";
        btnEditar.innerHTML = '<i class="bi bi-pencil-square"></i> Editar';

        btnEditar.addEventListener("click", () => {
            editarSessionPeriod(registro.idSessionPeriod);
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.className = "btn btn-danger btn-sm";
        btnEliminar.innerHTML = '<i class="bi bi-trash"></i> Eliminar';

        btnEliminar.addEventListener("click", () => {
            eliminarSessionPeriod(registro.idSessionPeriod);
        });

        celdaAcciones.appendChild(btnEditar);
        celdaAcciones.appendChild(btnEliminar);

        fila.appendChild(celdaId);
        fila.appendChild(celdaSeccion);
        fila.appendChild(celdaPeriodo);
        fila.appendChild(celdaAula);
        fila.appendChild(celdaEstado);
        fila.appendChild(celdaAcciones);

        tablaSessionPeriod.appendChild(fila);
    });
}


// ==========================================
// NUEVA ASIGNACIÓN
// ==========================================

document.getElementById("btnNuevaSesionPeriodo").addEventListener("click", () => {

    formSessionPeriod.reset();

    document.getElementById("idSessionPeriod").value = "";

    document.getElementById("tituloModal").textContent =
        "Nueva Asignación";

    document.getElementById("contenedorActivo").classList.add("d-none");

    modalSessionPeriod.show();
});


// ==========================================
// CREAR / ACTUALIZAR ASIGNACIÓN
// ==========================================

formSessionPeriod.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    const id = document.getElementById("idSessionPeriod").value;

    const idSeccion = document.getElementById("idSeccion").value;
    const idPeriodo = document.getElementById("idPeriodo").value;
    const idAula = document.getElementById("idAula").value;

    if (!idSeccion || !idPeriodo || !idAula) {
        mostrarMensaje("Debes seleccionar una sección, un período y un aula.", "warning");
        return;
    }

    const btnGuardar = document.getElementById("btnGuardar");

    btnGuardar.disabled = true;

    try {

        let datos;
        let url;
        let metodo;

        if (id) {

            datos = {
                idSessionPeriod: Number(id),
                idSeccion: Number(idSeccion),
                idPeriodo: Number(idPeriodo),
                idAula: Number(idAula),
                activo: document.getElementById("activo").value
            };

            url = `${API_URL}/${id}`;
            metodo = "PUT";

        } else {

            datos = {
                idSeccion: Number(idSeccion),
                idPeriodo: Number(idPeriodo),
                idAula: Number(idAula)
            };

            url = API_URL;
            metodo = "POST";
        }

        await solicitarAPI(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        modalSessionPeriod.hide();

        mostrarMensaje(
            id
                ? "Asignación actualizada correctamente."
                : "Asignación creada correctamente."
        );

        await cargarSessionPeriods();

    } catch (error) {

        mostrarMensaje(error.message, "danger");

    } finally {

        btnGuardar.disabled = false;
    }
});


// ==========================================
// EDITAR ASIGNACIÓN
// ==========================================

async function editarSessionPeriod(id) {

    try {

        const registro = await solicitarAPI(`${API_URL}/${id}`);

        document.getElementById("idSessionPeriod").value =
            registro.idSessionPeriod;

        document.getElementById("idSeccion").value =
            registro.idSeccion;

        document.getElementById("idPeriodo").value =
            registro.idPeriodo;

        document.getElementById("idAula").value =
            registro.idAula;

        document.getElementById("activo").value =
            String(registro.activo);

        document.getElementById("contenedorActivo").classList.remove("d-none");

        document.getElementById("tituloModal").textContent =
            "Editar Asignación";

        modalSessionPeriod.show();

    } catch (error) {

        mostrarMensaje(error.message, "danger");
    }
}


// ==========================================
// ELIMINAR ASIGNACIÓN
// ==========================================

async function eliminarSessionPeriod(id) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar esta asignación?"
    );

    if (!confirmar) {
        return;
    }

    try {

        await solicitarAPI(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        mostrarMensaje("Asignación eliminada correctamente.");

        await cargarSessionPeriods();

    } catch (error) {

        mostrarMensaje(error.message, "danger");
    }
}
