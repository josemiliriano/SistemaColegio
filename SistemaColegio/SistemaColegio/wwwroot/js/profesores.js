
"use strict";

// ============================================================
// VARIABLES DE SESIÓN
// ============================================================

const usuarioGuardado = localStorage.getItem("usuario");
const token = localStorage.getItem("token");

const nombreUsuarioElemento =
    document.getElementById("nombreUsuario");

const tablaProfesores =
    document.getElementById("tablaProfesores");

const mensaje =
    document.getElementById("mensaje");

const mensajeFormulario =
    document.getElementById("mensajeFormulario");

const btnNuevoProfesor =
    document.getElementById("btnNuevoProfesor");

const btnGuardarProfesor =
    document.getElementById("btnGuardarProfesor");

const formProfesor =
    document.getElementById("formProfesor");

const tituloModalProfesor =
    document.getElementById("tituloModalProfesor");

const nombreUsuarioNuevo =
    document.getElementById("nombreUsuarioNuevo");

const ayudaNombreUsuario =
    document.getElementById("ayudaNombreUsuario");

const password =
    document.getElementById("password");

const contenedorPassword =
    document.getElementById("contenedorPassword");

const buscarProfesor =
    document.getElementById("buscarProfesor");

const cantidadPorPagina =
    document.getElementById("cantidadPorPagina");

const btnPaginaAnterior =
    document.getElementById("btnPaginaAnterior");

const btnPaginaSiguiente =
    document.getElementById("btnPaginaSiguiente");

const paginaActualElemento =
    document.getElementById("paginaActual");

const informacionPaginacion =
    document.getElementById("informacionPaginacion");

const modalProfesor =
    new bootstrap.Modal(
        document.getElementById("modalProfesor")
    );


// ============================================================
// VARIABLES DEL MÓDULO
// ============================================================

let idProfesorEditar = null;

let listaProfesores = [];

let paginaActual = 1;

let registrosPorPagina = 10;


// ============================================================
// VALIDAR SESIÓN Y ROL
// ============================================================

if (!usuarioGuardado || !token) {

    cerrarSesion();

}
else {

    try {

        const usuario = JSON.parse(usuarioGuardado);

        nombreUsuarioElemento.textContent =
            `${usuario.nombres} ${usuario.apellidos} - ${usuario.nombreRol}`;

        if (Number(usuario.idRol) !== 1) {

            alert(
                "No tiene permisos para acceder a esta sección."
            );

            window.location.href = "/pages/index.html";

        }
        else {

            cargarProfesores();

        }

    }
    catch (error) {

        console.error(
            "Error al validar la sesión:",
            error
        );

        cerrarSesion();

    }

}


// ============================================================
// CARGAR PROFESORES
// ============================================================

async function cargarProfesores() {

    try {

        const response = await fetch(
            "/api/Professor",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            const profesores = await response.json();

            if (!Array.isArray(profesores)) {

                mostrarMensaje(
                    "La respuesta del servidor no tiene el formato esperado.",
                    "danger"
                );

                return;

            }

            listaProfesores = profesores;

            mostrarProfesores();

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para consultar los profesores.",
                "danger"
            );

        }
        else {

            mostrarMensaje(
                await obtenerMensajeError(
                    response,
                    "No se pudieron consultar los profesores."
                ),
                "danger"
            );

        }

    }
    catch (error) {

        console.error(
            "Error al cargar profesores:",
            error
        );

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            "danger"
        );

    }

}


// ============================================================
// FILTRAR PROFESORES
// ============================================================

function obtenerProfesoresFiltrados() {

    const busqueda =
        buscarProfesor.value.trim().toLowerCase();

    return listaProfesores.filter(function (profesor) {

        const nombres =
            String(profesor.nombres ?? "").toLowerCase();

        const apellidos =
            String(profesor.apellidos ?? "").toLowerCase();

        const nombreCompleto =
            `${nombres} ${apellidos}`;

        return nombreCompleto.includes(busqueda);

    });

}


// ============================================================
// MOSTRAR PROFESORES CON BÚSQUEDA Y PAGINACIÓN
// ============================================================

function mostrarProfesores() {

    tablaProfesores.innerHTML = "";

    const profesoresFiltrados =
        obtenerProfesoresFiltrados();

    const totalRegistros =
        profesoresFiltrados.length;

    const totalPaginas =
        Math.max(
            1,
            Math.ceil(totalRegistros / registrosPorPagina)
        );


    // Evitar permanecer en una página que ya no existe.

    if (paginaActual > totalPaginas) {

        paginaActual = totalPaginas;

    }


    const indiceInicial =
        (paginaActual - 1) * registrosPorPagina;

    const indiceFinal =
        indiceInicial + registrosPorPagina;

    const profesoresPagina =
        profesoresFiltrados.slice(
            indiceInicial,
            indiceFinal
        );


    // ========================================================
    // MOSTRAR MENSAJE CUANDO NO HAY RESULTADOS
    // ========================================================

    if (totalRegistros === 0) {

        const texto =
            buscarProfesor.value.trim()
                ? "No se encontraron profesores con ese nombre o apellido."
                : "No hay profesores registrados.";

        tablaProfesores.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    ${escaparHTML(texto)}
                </td>
            </tr>
        `;

    }
    else {

        profesoresPagina.forEach(function (profesor) {

            const fila = document.createElement("tr");

            const estadoActivo =
                String(profesor.activo) === "1";

            const estadoHTML = estadoActivo
                ? `<span class="badge text-bg-success">Activo</span>`
                : `<span class="badge text-bg-secondary">Inactivo</span>`;

            fila.innerHTML = `
                <td>${escaparHTML(profesor.idProfesor)}</td>

                <td>
                    ${escaparHTML(profesor.nombres)}
                    ${escaparHTML(profesor.apellidos)}
                </td>

                <td>${escaparHTML(profesor.cedula)}</td>

                <td>${escaparHTML(profesor.especialidad)}</td>

                <td>${escaparHTML(profesor.nombreUsuario)}</td>

                <td>${estadoHTML}</td>

                <td class="text-nowrap">

                    <button
                        type="button"
                        class="btn btn-sm btn-primary btn-editar"
                        data-id="${Number(profesor.idProfesor)}"
                        title="Editar profesor">

                        <i class="bi bi-pencil-square"></i>
                        Editar

                    </button>

                    <button
                        type="button"
                        class="btn btn-sm btn-danger btn-eliminar"
                        data-id="${Number(profesor.idProfesor)}"
                        title="Eliminar profesor">

                        <i class="bi bi-trash"></i>
                        Eliminar

                    </button>

                </td>
            `;

            tablaProfesores.appendChild(fila);

        });

    }


    // ========================================================
    // ACTUALIZAR INFORMACIÓN DE PAGINACIÓN
    // ========================================================

    const desde =
        totalRegistros === 0
            ? 0
            : indiceInicial + 1;

    const hasta =
        Math.min(
            indiceFinal,
            totalRegistros
        );

    informacionPaginacion.textContent =
        `Mostrando ${desde} a ${hasta} de ${totalRegistros} registros`;

    paginaActualElemento.textContent =
        `Página ${paginaActual} de ${totalPaginas}`;


    // ========================================================
    // HABILITAR / DESHABILITAR BOTONES
    // ========================================================

    btnPaginaAnterior.disabled =
        paginaActual <= 1;

    btnPaginaSiguiente.disabled =
        paginaActual >= totalPaginas;


    btnPaginaAnterior.parentElement.classList.toggle(
        "disabled",
        paginaActual <= 1
    );

    btnPaginaSiguiente.parentElement.classList.toggle(
        "disabled",
        paginaActual >= totalPaginas
    );


    // ========================================================
    // EVENTOS DE LOS BOTONES DE LA TABLA
    // ========================================================

    document.querySelectorAll(".btn-editar").forEach(
        function (boton) {

            boton.addEventListener(
                "click",
                function () {

                    const idProfesor =
                        Number(this.dataset.id);

                    editarProfesor(idProfesor);

                }
            );

        }
    );


    document.querySelectorAll(".btn-eliminar").forEach(
        function (boton) {

            boton.addEventListener(
                "click",
                function () {

                    const idProfesor =
                        Number(this.dataset.id);

                    eliminarProfesor(idProfesor);

                }
            );

        }
    );

}


// ============================================================
// EVENTO DEL BUSCADOR
// ============================================================

buscarProfesor.addEventListener(
    "input",
    function () {

        paginaActual = 1;

        mostrarProfesores();

    }
);


// ============================================================
// EVENTO DEL TAMAÑO DE PÁGINA
// ============================================================

cantidadPorPagina.addEventListener(
    "change",
    function () {

        registrosPorPagina =
            Number(this.value);

        paginaActual = 1;

        mostrarProfesores();

    }
);


// ============================================================
// BOTÓN PÁGINA ANTERIOR
// ============================================================

btnPaginaAnterior.addEventListener(
    "click",
    function () {

        if (paginaActual > 1) {

            paginaActual--;

            mostrarProfesores();

        }

    }
);


// ============================================================
// BOTÓN PÁGINA SIGUIENTE
// ============================================================

btnPaginaSiguiente.addEventListener(
    "click",
    function () {

        const profesoresFiltrados =
            obtenerProfesoresFiltrados();

        const totalPaginas =
            Math.max(
                1,
                Math.ceil(
                    profesoresFiltrados.length / registrosPorPagina
                )
            );

        if (paginaActual < totalPaginas) {

            paginaActual++;

            mostrarProfesores();

        }

    }
);


// ============================================================
// ABRIR FORMULARIO PARA NUEVO PROFESOR
// ============================================================

btnNuevoProfesor.addEventListener(
    "click",
    function () {

        idProfesorEditar = null;

        formProfesor.reset();

        tituloModalProfesor.textContent =
            "Nuevo Profesor";

        btnGuardarProfesor.innerHTML = `
            <i class="bi bi-save"></i>
            Guardar Profesor
        `;

        btnGuardarProfesor.disabled = false;

        document.getElementById("activo").value = "1";

        // En la creación, usuario y contraseña son obligatorios.

        nombreUsuarioNuevo.readOnly = false;
        nombreUsuarioNuevo.required = true;

        ayudaNombreUsuario.textContent =
            "Se utilizará para iniciar sesión.";

        password.value = "";
        password.required = true;

        contenedorPassword.style.display = "block";

        limpiarMensajeFormulario();

        modalProfesor.show();

    }
);


// ============================================================
// EDITAR PROFESOR
// ============================================================

async function editarProfesor(idProfesor) {

    try {

        const response = await fetch(
            `/api/Professor/${idProfesor}`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            const profesor = await response.json();

            idProfesorEditar = idProfesor;

            cargarDatosFormulario(profesor);

            tituloModalProfesor.textContent =
                "Editar Profesor";

            btnGuardarProfesor.innerHTML = `
                <i class="bi bi-pencil-square"></i>
                Actualizar Profesor
            `;

            btnGuardarProfesor.disabled = false;

            // El usuario existente se muestra, pero no se modifica
            // desde el módulo de Profesores.

            nombreUsuarioNuevo.readOnly = true;
            nombreUsuarioNuevo.required = false;

            ayudaNombreUsuario.textContent =
                "Para cambiar el usuario, utilice el módulo de Usuarios.";

            // La contraseña solo se solicita al crear.

            password.value = "";
            password.required = false;

            contenedorPassword.style.display = "none";

            limpiarMensajeFormulario();

            modalProfesor.show();

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para consultar este profesor.",
                "danger"
            );

        }
        else if (response.status === 404) {

            mostrarMensaje(
                "El profesor no existe.",
                "danger"
            );

        }
        else {

            mostrarMensaje(
                await obtenerMensajeError(
                    response,
                    "No se pudo consultar el profesor."
                ),
                "danger"
            );

        }

    }
    catch (error) {

        console.error(
            "Error al consultar el profesor:",
            error
        );

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            "danger"
        );

    }

}


// ============================================================
// CARGAR DATOS EN EL FORMULARIO
// ============================================================

function cargarDatosFormulario(profesor) {

    document.getElementById("nombres").value =
        profesor.nombres || "";

    document.getElementById("apellidos").value =
        profesor.apellidos || "";

    document.getElementById("fechaNacimiento").value =
        profesor.fechaNacimiento
            ? profesor.fechaNacimiento.substring(0, 10)
            : "";

    document.getElementById("telefono").value =
        profesor.telefono || "";

    document.getElementById("direccion").value =
        profesor.direccion || "";

    document.getElementById("correo").value =
        profesor.correo || "";

    document.getElementById("cedula").value =
        profesor.cedula || "";

    document.getElementById("especialidad").value =
        profesor.especialidad || "";

    nombreUsuarioNuevo.value =
        profesor.nombreUsuario || "";

    document.getElementById("activo").value =
        String(profesor.activo ?? "1");

}


// ============================================================
// GUARDAR / ACTUALIZAR PROFESOR
// ============================================================

formProfesor.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        limpiarMensajeFormulario();

        const esNuevo = idProfesorEditar === null;

        const nombreUsuarioValor =
            nombreUsuarioNuevo.value.trim();

        const passwordValor =
            password.value;

        // ====================================================
        // VALIDACIONES ADICIONALES
        // ====================================================

        if (!nombreUsuarioValor) {

            mostrarMensajeFormulario(
                "Debe ingresar el nombre de usuario.",
                "danger"
            );

            return;

        }

        if (esNuevo && !passwordValor.trim()) {

            mostrarMensajeFormulario(
                "Debe ingresar la contraseña inicial.",
                "danger"
            );

            return;

        }

        if (esNuevo && passwordValor.length < 6) {

            mostrarMensajeFormulario(
                "La contraseña inicial debe tener al menos 6 caracteres.",
                "danger"
            );

            return;

        }


        // ====================================================
        // CONSTRUIR DTO
        // ====================================================

        const profesor = {

            nombres:
                document.getElementById("nombres").value.trim(),

            apellidos:
                document.getElementById("apellidos").value.trim(),

            fechaNacimiento:
                document.getElementById("fechaNacimiento").value,

            telefono:
                document.getElementById("telefono").value.trim(),

            direccion:
                document.getElementById("direccion").value.trim(),

            correo:
                document.getElementById("correo").value.trim(),

            cedula:
                document.getElementById("cedula").value.trim(),

            especialidad:
                document.getElementById("especialidad").value.trim(),

            activo:
                document.getElementById("activo").value,

            nombreUsuario:
                nombreUsuarioValor

        };


        // La creación utiliza CreateProfesorDto.
        // La actualización utiliza ProfesorDto.

        let url;
        let metodo;

        if (esNuevo) {

            url = "/api/Professor";
            metodo = "POST";

            profesor.password = passwordValor;

        }
        else {

            url = `/api/Professor/${idProfesorEditar}`;
            metodo = "PUT";

            profesor.idProfesor = idProfesorEditar;

        }


        // ====================================================
        // ENVIAR SOLICITUD
        // ====================================================

        btnGuardarProfesor.disabled = true;

        try {

            const response = await fetch(
                url,
                {
                    method: metodo,

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(profesor)
                }
            );

            if (response.ok) {

                modalProfesor.hide();

                formProfesor.reset();

                idProfesorEditar = null;

                mostrarMensaje(
                    esNuevo
                        ? "Profesor creado correctamente."
                        : "Profesor actualizado correctamente.",
                    "success"
                );

                // Después de guardar, volver a la primera página
                // para que el usuario vea el listado actualizado.

                paginaActual = 1;

                await cargarProfesores();

            }
            else if (response.status === 401) {

                cerrarSesion();

            }
            else if (response.status === 403) {

                mostrarMensajeFormulario(
                    esNuevo
                        ? "No tiene permisos para crear profesores."
                        : "No tiene permisos para actualizar profesores.",
                    "danger"
                );

            }
            else if (response.status === 404) {

                mostrarMensajeFormulario(
                    "No se encontró el profesor que desea actualizar.",
                    "danger"
                );

            }
            else {

                mostrarMensajeFormulario(
                    await obtenerMensajeError(
                        response,
                        esNuevo
                            ? "No se pudo crear el profesor. Verifique los datos."
                            : "No se pudo actualizar el profesor. Verifique los datos."
                    ),
                    "danger"
                );

            }

        }
        catch (error) {

            console.error(
                "Error al guardar profesor:",
                error
            );

            mostrarMensajeFormulario(
                "No se pudo conectar con el servidor.",
                "danger"
            );

        }
        finally {

            btnGuardarProfesor.disabled = false;

        }

    }
);


// ============================================================
// ELIMINAR PROFESOR
// ============================================================

async function eliminarProfesor(idProfesor) {

    const confirmar = confirm(
        "¿Está seguro de que desea eliminar este profesor?\n\n" +
        "También se eliminarán lógicamente su usuario de acceso " +
        "y sus datos personales asociados."
    );

    if (!confirmar) {

        return;

    }

    try {

        const response = await fetch(
            `/api/Professor/${idProfesor}`,
            {
                method: "DELETE",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            mostrarMensaje(
                "Profesor eliminado correctamente.",
                "success"
            );

            // La función mostrarProfesores ajustará la página
            // si el último registro de esa página fue eliminado.

            await cargarProfesores();

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para eliminar profesores.",
                "danger"
            );

        }
        else if (response.status === 404) {

            mostrarMensaje(
                "El profesor no existe.",
                "danger"
            );

        }
        else {

            mostrarMensaje(
                await obtenerMensajeError(
                    response,
                    "No se pudo eliminar el profesor."
                ),
                "danger"
            );

        }

    }
    catch (error) {

        console.error(
            "Error al eliminar profesor:",
            error
        );

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            "danger"
        );

    }

}


// ============================================================
// MOSTRAR MENSAJE GENERAL
// ============================================================

function mostrarMensaje(texto, tipo) {

    mensaje.textContent = texto;

    mensaje.className = `alert alert-${tipo}`;

}


// ============================================================
// MOSTRAR MENSAJE DEL FORMULARIO
// ============================================================

function mostrarMensajeFormulario(texto, tipo) {

    mensajeFormulario.textContent = texto;

    mensajeFormulario.className = `alert alert-${tipo}`;

}


// ============================================================
// LIMPIAR MENSAJE DEL FORMULARIO
// ============================================================

function limpiarMensajeFormulario() {

    mensajeFormulario.textContent = "";

    mensajeFormulario.className = "alert d-none";

}


// ============================================================
// LEER MENSAJES DE ERROR DEL BACKEND
// ============================================================

async function obtenerMensajeError(response, mensajePredeterminado) {

    try {

        const texto = await response.text();

        if (!texto) {

            return mensajePredeterminado;

        }

        try {

            const error = JSON.parse(texto);

            return error.mensaje ||
                error.message ||
                error.title ||
                mensajePredeterminado;

        }
        catch {

            return texto;

        }

    }
    catch {

        return mensajePredeterminado;

    }

}


// ============================================================
// ESCAPAR TEXTO PARA MOSTRAR DATOS EN LA TABLA
// ============================================================

function escaparHTML(valor) {

    return String(valor ?? "").replace(
        /[&<>"']/g,
        function (caracter) {

            const caracteres = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return caracteres[caracter];

        }
    );

}


// ============================================================
// CERRAR SESIÓN
// ============================================================

function cerrarSesion() {

    localStorage.removeItem("token");

    localStorage.removeItem("usuario");

    window.location.href = "/pages/login.html";

}
