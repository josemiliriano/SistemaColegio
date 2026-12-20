"use strict";

// =============================================
// SESIÓN Y ELEMENTOS DEL DOM
// =============================================

const token = localStorage.getItem("token");
const usuarioGuardado = localStorage.getItem("usuario");

const nombreUsuario = document.getElementById("nombreUsuario");
const menuAdministrador = document.getElementById("menuAdministrador");
const menuProfesor = document.getElementById("menuProfesor");

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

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
} else {
    inicializarMenu();
}

// =============================================
// MOSTRAR MENÚ SEGÚN EL ROL
// =============================================

function inicializarMenu() {
    const idRol = Number(usuario.idRol);

    nombreUsuario.textContent =
        `${usuario.nombres || ""} ${usuario.apellidos || ""} - ${usuario.nombreRol || ""}`
            .trim();

    // Ocultar los menús inicialmente.
    menuAdministrador.classList.add("d-none");
    menuProfesor.classList.add("d-none");

    // Mostrar el menú correspondiente al rol.
    if (idRol === 1) {
        menuAdministrador.classList.remove("d-none");
    } else if (idRol === 2) {
        menuProfesor.classList.remove("d-none");
    } else {
        alert("Tu usuario no tiene permiso para acceder al menú principal.");
        cerrarSesion();
    }
}

// =============================================
// CERRAR SESIÓN
// =============================================

function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    window.location.href = "/pages/login.html";
}

btnCerrarSesion.addEventListener("click", cerrarSesion);

// =============================================
// NAVEGACIÓN DE LOS MÓDULOS
// =============================================

const rutasModulos = {
    btnUsuarios: "/pages/usuarios.html",
    btnProfesores: "/pages/profesores.html",
    btnMaterias: "/pages/materias.html",
    btnSecciones: "/pages/session.html",
    btnCursos: "/pages/course.html",
    btnSessionPeriod: "/pages/session-period.html",
    btnPeriod: "/pages/period.html",
    btnAulas: "/pages/aula.html",
    btnEstudiantes: "/pages/estudiantes.html",
    btnSubPeriod: "/pages/subperiodos.html"
};

Object.entries(rutasModulos).forEach(([idBoton, ruta]) => {
    const boton = document.getElementById(idBoton);

    if (boton) {
        boton.addEventListener("click", () => {
            window.location.href = ruta;
        });
    }
});
