const usuarioGuardado = localStorage.getItem("usuario");

const token = localStorage.getItem("token");

const nombreUsuario =
    document.getElementById("nombreUsuario");

const tablaUsuarios =
    document.getElementById("tablaUsuarios");

const mensaje =
    document.getElementById("mensaje");

const btnNuevoUsuario =
    document.getElementById("btnNuevoUsuario");

const formNuevoUsuario =
    document.getElementById("formNuevoUsuario");

const mensajeNuevoUsuario =
    document.getElementById("mensajeNuevoUsuario");

const tituloModalUsuario =
    document.getElementById("tituloModalUsuario");

const btnGuardarUsuario =
    document.getElementById("btnGuardarUsuario");

const tabDatosUsuario =
    document.getElementById("tabDatosUsuario");

const tabCambiarPassword =
    document.getElementById("tabCambiarPassword");

const tabCambiarPasswordContainer =
    document.getElementById("tabCambiarPasswordContainer");

const contenidoDatosUsuario =
    document.getElementById("contenidoDatosUsuario");

const contenidoCambiarPassword =
    document.getElementById("contenidoCambiarPassword");

const passwordAdminNuevo =
    document.getElementById("passwordAdminNuevo");

const passwordAdminConfirmar =
    document.getElementById("passwordAdminConfirmar");

const btnCambiarPasswordAdmin =
    document.getElementById("btnCambiarPasswordAdmin");

const mensajeCambiarPassword =
    document.getElementById("mensajeCambiarPassword");

const contenedorPasswordNuevo =
    document.getElementById("contenedorPasswordNuevo");

const modalNuevoUsuario =
    new bootstrap.Modal(
        document.getElementById("modalNuevoUsuario")
    );

let idUsuarioEditar = null;


// ============================================================
// VALIDAR SESIÓN
// ============================================================

if (!usuarioGuardado || !token) {

    window.location.href = "/pages/login.html";

}
else {

    const usuario = JSON.parse(usuarioGuardado);

    nombreUsuario.textContent =
        `${usuario.nombres} ${usuario.apellidos} - ${usuario.nombreRol}`;

    if (usuario.idRol !== 1) {

        alert("No tiene permisos para acceder a esta sección.");

        window.location.href = "/pages/index.html";

    }
    else {

        cargarUsuarios();

    }

}


// ============================================================
// CARGAR USUARIOS
// ============================================================

async function cargarUsuarios() {

    try {

        const response = await fetch(
            "/api/User",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            const usuarios = await response.json();

            mostrarUsuarios(usuarios);

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para consultar los usuarios.",
                "danger"
            );

        }
        else {

            mostrarMensaje(
                "Ocurrió un error al consultar los usuarios.",
                "danger"
            );

        }

    }
    catch (error) {

        console.error("Error:", error);

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            "danger"
        );

    }

}


// ============================================================
// MOSTRAR USUARIOS
// ============================================================

function mostrarUsuarios(usuarios) {

    tablaUsuarios.innerHTML = "";

    if (usuarios.length === 0) {

        tablaUsuarios.innerHTML = `
            <tr>
                <td colspan="6"
                    class="text-center">

                    No hay usuarios registrados.

                </td>
            </tr>
        `;

        return;

    }

    usuarios.forEach(function (usuario) {

        const fila =
            document.createElement("tr");

        const estado =
            usuario.activo === "1"
                ? "Activo"
                : "Inactivo";

        fila.innerHTML = `
            <td>
                ${usuario.idUsuario}
            </td>

            <td>
                ${usuario.nombres}
                ${usuario.apellidos}
            </td>

            <td>
                ${usuario.nombreUsuario}
            </td>

            <td>
                ${usuario.nombreRol}
            </td>

            <td>
                ${estado}
            </td>

            <td>

                <button
                    class="btn btn-sm btn-primary btn-editar"
                    data-id="${usuario.idUsuario}">

                    <i class="bi bi-pencil-square"></i>
                    Editar

                </button>

                <button
                    class="btn btn-sm btn-danger btn-eliminar"
                    data-id="${usuario.idUsuario}">

                    <i class="bi bi-trash"></i>
                    Eliminar

                </button>

            </td>
        `;

        tablaUsuarios.appendChild(fila);

    });


    // ========================================================
    // BOTONES EDITAR
    // ========================================================

    const botonesEditar =
        document.querySelectorAll(".btn-editar");

    botonesEditar.forEach(function (boton) {

        boton.addEventListener(
            "click",
            function () {

                const idUsuario =
                    parseInt(this.dataset.id);

                editarUsuario(idUsuario);

            }
        );

    });


    // ========================================================
    // BOTONES ELIMINAR
    // ========================================================

    const botonesEliminar =
        document.querySelectorAll(".btn-eliminar");

    botonesEliminar.forEach(function (boton) {

        boton.addEventListener(
            "click",
            function () {

                const idUsuario =
                    parseInt(this.dataset.id);

                eliminarUsuario(idUsuario);

            }
        );

    });

}


// ============================================================
// NUEVO USUARIO
// ============================================================

btnNuevoUsuario.addEventListener(
    "click",
    function () {

        idUsuarioEditar = null;

        formNuevoUsuario.reset();

        tituloModalUsuario.textContent =
            "Nuevo Usuario";

        btnGuardarUsuario.innerHTML = `
            <i class="bi bi-save"></i>
            Guardar Usuario
        `;

        btnGuardarUsuario.style.display =
            "inline-block";

        mensajeNuevoUsuario.className =
            "alert d-none";

        mensajeNuevoUsuario.textContent = "";

        mensajeCambiarPassword.className =
            "alert d-none";

        mensajeCambiarPassword.textContent = "";

        document.getElementById("activo").value =
            "1";

        document.getElementById("passwordNuevo").required =
            true;

        document.getElementById("passwordNuevo").value =
            "";

        // En nuevo usuario no se utiliza la pestaña
        // de cambio de contraseña.

        tabCambiarPasswordContainer.style.display =
            "none";

        contenidoDatosUsuario.classList.remove(
            "d-none"
        );

        contenidoCambiarPassword.classList.add(
            "d-none"
        );

        tabDatosUsuario.classList.add(
            "active"
        );

        tabCambiarPassword.classList.remove(
            "active"
        );

        contenedorPasswordNuevo.style.display =
            "block";

        modalNuevoUsuario.show();

    }
);


// ============================================================
// EDITAR USUARIO
// ============================================================

async function editarUsuario(idUsuario) {

    try {

        const response = await fetch(
            `/api/User/${idUsuario}`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            const usuario =
                await response.json();

            idUsuarioEditar =
                idUsuario;

            cargarDatosFormulario(usuario);

            tituloModalUsuario.textContent =
                "Editar Usuario";

            btnGuardarUsuario.innerHTML = `
                <i class="bi bi-pencil-square"></i>
                Actualizar Usuario
            `;

            btnGuardarUsuario.style.display =
                "inline-block";

            // La contraseña inicial no se modifica
            // desde la pestaña de datos.

            document.getElementById(
                "passwordNuevo"
            ).required = false;

            document.getElementById(
                "passwordNuevo"
            ).value = "";

            contenedorPasswordNuevo.style.display =
                "none";

            // Mostrar pestaña de cambio de contraseña.

            tabCambiarPasswordContainer.style.display =
                "block";

            // Mostrar datos inicialmente.

            mostrarPestanaDatos();

            // Limpiar campos de cambio de contraseña.

            limpiarCambioPassword();

            mensajeNuevoUsuario.className =
                "alert d-none";

            mensajeNuevoUsuario.textContent = "";

            modalNuevoUsuario.show();

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para consultar este usuario.",
                "danger"
            );

        }
        else if (response.status === 404) {

            mostrarMensaje(
                "El usuario no existe.",
                "danger"
            );

        }
        else {

            mostrarMensaje(
                "No se pudo consultar el usuario.",
                "danger"
            );

        }

    }
    catch (error) {

        console.error("Error:", error);

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            "danger"
        );

    }

}


// ============================================================
// CARGAR DATOS EN FORMULARIO
// ============================================================

function cargarDatosFormulario(usuario) {

    document.getElementById("nombres").value =
        usuario.nombres || "";

    document.getElementById("apellidos").value =
        usuario.apellidos || "";

    document.getElementById("fechaNacimiento").value =
        usuario.fechaNacimiento
            ? usuario.fechaNacimiento.substring(0, 10)
            : "";

    document.getElementById("telefono").value =
        usuario.telefono || "";

    document.getElementById("direccion").value =
        usuario.direccion || "";

    document.getElementById("correo").value =
        usuario.correo || "";

    document.getElementById("nombreUsuarioNuevo").value =
        usuario.nombreUsuario || "";

    document.getElementById("idRol").value =
        usuario.idRol || "";

    document.getElementById("activo").value =
        usuario.activo || "1";

}


// ============================================================
// CAMBIAR ENTRE PESTAÑAS
// ============================================================

tabDatosUsuario.addEventListener(
    "click",
    function () {

        mostrarPestanaDatos();

    }
);


tabCambiarPassword.addEventListener(
    "click",
    function () {

        mostrarPestanaPassword();

    }
);


// ============================================================
// MOSTRAR PESTAÑA DATOS
// ============================================================

function mostrarPestanaDatos() {

    tabDatosUsuario.classList.add(
        "active"
    );

    tabCambiarPassword.classList.remove(
        "active"
    );

    contenidoDatosUsuario.classList.remove(
        "d-none"
    );

    contenidoCambiarPassword.classList.add(
        "d-none"
    );

    btnGuardarUsuario.style.display =
        "inline-block";

}


// ============================================================
// MOSTRAR PESTAÑA CONTRASEÑA
// ============================================================

function mostrarPestanaPassword() {

    tabDatosUsuario.classList.remove(
        "active"
    );

    tabCambiarPassword.classList.add(
        "active"
    );

    contenidoDatosUsuario.classList.add(
        "d-none"
    );

    contenidoCambiarPassword.classList.remove(
        "d-none"
    );

    // No mostrar Guardar Usuario en esta pestaña.

    btnGuardarUsuario.style.display =
        "none";

}


// ============================================================
// GUARDAR / ACTUALIZAR USUARIO
// ============================================================

formNuevoUsuario.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const selectRol =
            document.getElementById("idRol");

        const usuario = {

            nombres:
                document.getElementById(
                    "nombres"
                ).value.trim(),

            apellidos:
                document.getElementById(
                    "apellidos"
                ).value.trim(),

            fechaNacimiento:
                document.getElementById(
                    "fechaNacimiento"
                ).value,

            telefono:
                document.getElementById(
                    "telefono"
                ).value.trim(),

            direccion:
                document.getElementById(
                    "direccion"
                ).value.trim(),

            correo:
                document.getElementById(
                    "correo"
                ).value.trim(),

            nombreUsuario:
                document.getElementById(
                    "nombreUsuarioNuevo"
                ).value.trim(),

            idRol:
                parseInt(selectRol.value),

            nombreRol:
                selectRol.options[
                    selectRol.selectedIndex
                ].text,

            activo:
                document.getElementById(
                    "activo"
                ).value

        };


        mensajeNuevoUsuario.className =
            "alert d-none";

        mensajeNuevoUsuario.textContent = "";


        try {

            // =================================================
            // CREAR USUARIO
            // =================================================

            if (idUsuarioEditar === null) {

                usuario.password =
                    document.getElementById(
                        "passwordNuevo"
                    ).value;


                const response =
                    await fetch(
                        "/api/User",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    `Bearer ${token}`
                            },

                            body:
                                JSON.stringify(
                                    usuario
                                )
                        }
                    );


                if (response.ok) {

                    modalNuevoUsuario.hide();

                    formNuevoUsuario.reset();

                    mostrarMensaje(
                        "Usuario creado correctamente.",
                        "success"
                    );

                    await cargarUsuarios();

                }
                else if (response.status === 401) {

                    cerrarSesion();

                }
                else if (response.status === 403) {

                    mostrarMensajeNuevoUsuario(
                        "No tiene permisos para crear usuarios.",
                        "danger"
                    );

                }
                else {

                    const error =
                        await response.json();

                    mostrarMensajeNuevoUsuario(
                        error.mensaje ||
                        "No se pudo crear el usuario. Verifique los datos.",
                        "danger"
                    );

                }

            }


            // =================================================
            // ACTUALIZAR USUARIO
            // =================================================

            else {

                const response =
                    await fetch(
                        `/api/User/${idUsuarioEditar}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    `Bearer ${token}`
                            },

                            body:
                                JSON.stringify(
                                    usuario
                                )
                        }
                    );


                if (response.ok) {

                    modalNuevoUsuario.hide();

                    formNuevoUsuario.reset();

                    idUsuarioEditar = null;

                    mostrarMensaje(
                        "Usuario actualizado correctamente.",
                        "success"
                    );

                    await cargarUsuarios();

                }
                else if (response.status === 401) {

                    cerrarSesion();

                }
                else if (response.status === 403) {

                    mostrarMensajeNuevoUsuario(
                        "No tiene permisos para actualizar usuarios.",
                        "danger"
                    );

                }
                else if (response.status === 404) {

                    mostrarMensajeNuevoUsuario(
                        "El usuario no existe.",
                        "danger"
                    );

                }
                else {

                    const error =
                        await response.json();

                    mostrarMensajeNuevoUsuario(
                        error.mensaje ||
                        "No se pudo actualizar el usuario. Verifique los datos.",
                        "danger"
                    );

                }

            }

        }
        catch (error) {

            console.error(
                "Error:",
                error
            );

            mostrarMensajeNuevoUsuario(
                "No se pudo conectar con el servidor.",
                "danger"
            );

        }

    }
);


// ============================================================
// CAMBIAR CONTRASEÑA DEL USUARIO DESDE ADMINISTRACIÓN
// ============================================================

btnCambiarPasswordAdmin.addEventListener(
    "click",
    async function () {

        const nuevaPassword =
            passwordAdminNuevo.value.trim();

        const confirmarPassword =
            passwordAdminConfirmar.value.trim();


        mensajeCambiarPassword.className =
            "alert d-none";

        mensajeCambiarPassword.textContent = "";


        // ====================================================
        // VALIDAR USUARIO
        // ====================================================

        if (idUsuarioEditar === null) {

            mostrarMensajeCambiarPassword(
                "Debe seleccionar un usuario para cambiar su contraseña.",
                "danger"
            );

            return;

        }


        // ====================================================
        // VALIDAR CONTRASEÑA VACÍA
        // ====================================================

        if (!nuevaPassword) {

            mostrarMensajeCambiarPassword(
                "Debe ingresar una nueva contraseña.",
                "danger"
            );

            return;

        }


        // ====================================================
        // VALIDAR LONGITUD
        // ====================================================

        if (nuevaPassword.length < 6) {

            mostrarMensajeCambiarPassword(
                "La nueva contraseña debe tener al menos 6 caracteres.",
                "danger"
            );

            return;

        }


        // ====================================================
        // VALIDAR CONFIRMACIÓN
        // ====================================================

        if (!confirmarPassword) {

            mostrarMensajeCambiarPassword(
                "Debe confirmar la nueva contraseña.",
                "danger"
            );

            return;

        }


        if (nuevaPassword !== confirmarPassword) {

            mostrarMensajeCambiarPassword(
                "Las contraseñas no coinciden.",
                "danger"
            );

            return;

        }


        try {

            const response =
                await fetch(
                    `/api/User/${idUsuarioEditar}/password`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`
                        },

                        body:
                            JSON.stringify({
                                nuevaPassword:
                                    nuevaPassword
                            })
                    }
                );


            if (response.ok) {

                mostrarMensajeCambiarPassword(
                    "La contraseña fue cambiada correctamente.",
                    "success"
                );

                passwordAdminNuevo.value =
                    "";

                passwordAdminConfirmar.value =
                    "";

            }
            else if (response.status === 401) {

                cerrarSesion();

            }
            else if (response.status === 403) {

                mostrarMensajeCambiarPassword(
                    "No tiene permisos para cambiar la contraseña.",
                    "danger"
                );

            }
            else {

                const error =
                    await response.json();

                mostrarMensajeCambiarPassword(
                    error.mensaje ||
                    "No se pudo cambiar la contraseña.",
                    "danger"
                );

            }

        }
        catch (error) {

            console.error(
                "Error:",
                error
            );

            mostrarMensajeCambiarPassword(
                "No se pudo conectar con el servidor.",
                "danger"
            );

        }

    }
);


// ============================================================
// LIMPIAR CAMBIO DE CONTRASEÑA
// ============================================================

function limpiarCambioPassword() {

    passwordAdminNuevo.value =
        "";

    passwordAdminConfirmar.value =
        "";

    mensajeCambiarPassword.className =
        "alert d-none";

    mensajeCambiarPassword.textContent =
        "";

}


// ============================================================
// ELIMINAR USUARIO
// ============================================================

async function eliminarUsuario(idUsuario) {

    const confirmar =
        confirm(
            "¿Está seguro de que desea eliminar este usuario?"
        );


    if (!confirmar) {

        return;

    }


    try {

        const response =
            await fetch(
                `/api/User/${idUsuario}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        if (response.ok) {

            mostrarMensaje(
                "Usuario eliminado correctamente.",
                "success"
            );

            await cargarUsuarios();

        }
        else if (response.status === 401) {

            cerrarSesion();

        }
        else if (response.status === 403) {

            mostrarMensaje(
                "No tiene permisos para eliminar usuarios.",
                "danger"
            );

        }
        else if (response.status === 404) {

            mostrarMensaje(
                "El usuario no existe.",
                "danger"
            );

        }
        else {

            const error =
                await response.json();

            mostrarMensaje(
                error.mensaje ||
                "No se pudo eliminar el usuario.",
                "danger"
            );

        }

    }
    catch (error) {

        console.error(
            "Error:",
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

function mostrarMensaje(
    texto,
    tipo
) {

    mensaje.textContent =
        texto;

    mensaje.className =
        `alert alert-${tipo}`;

}


// ============================================================
// MOSTRAR MENSAJE FORMULARIO
// ============================================================

function mostrarMensajeNuevoUsuario(
    texto,
    tipo
) {

    mensajeNuevoUsuario.textContent =
        texto;

    mensajeNuevoUsuario.className =
        `alert alert-${tipo}`;

}


// ============================================================
// MOSTRAR MENSAJE CAMBIO PASSWORD
// ============================================================

function mostrarMensajeCambiarPassword(
    texto,
    tipo
) {

    mensajeCambiarPassword.textContent =
        texto;

    mensajeCambiarPassword.className =
        `alert alert-${tipo}`;

}


// ============================================================
// CERRAR SESIÓN
// ============================================================

function cerrarSesion() {

    localStorage.removeItem(
        "token"
    );

    localStorage.removeItem(
        "usuario"
    );

    window.location.href =
        "/pages/login.html";

}


// ============================================================
// BOTÓN CERRAR SESIÓN
// ============================================================

document.getElementById(
    "btnCerrarSesion"
)
    .addEventListener(
        "click",
        function () {

            cerrarSesion();

        }
    );