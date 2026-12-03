const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "/pages/login.html";
}

const form = document.getElementById("formCambiarPassword");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const passwordActual =
        document.getElementById("passwordActual").value;

    const nuevaPassword =
        document.getElementById("nuevaPassword").value;

    const confirmarPassword =
        document.getElementById("confirmarPassword").value;

    mensaje.innerHTML = "";

    if (nuevaPassword !== confirmarPassword) {

        mensaje.innerHTML = `
            <div class="alert alert-danger">
                Las nuevas contraseñas no coinciden.
            </div>
        `;

        return;
    }

    if (nuevaPassword.length < 6) {

        mensaje.innerHTML = `
            <div class="alert alert-danger">
                La nueva contraseña debe tener al menos 6 caracteres.
            </div>
        `;

        return;
    }

    try {

        const response = await fetch(
            "/api/Auth/change-password",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    passwordActual: passwordActual,
                    nuevaPassword: nuevaPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            mensaje.innerHTML = `
                <div class="alert alert-danger">
                    ${data.mensaje || "No se pudo cambiar la contraseña."}
                </div>
            `;

            return;
        }

        mensaje.innerHTML = `
            <div class="alert alert-success">
                ${data.mensaje}
            </div>
        `;

        form.reset();

    }
    catch (error) {

        console.error(error);

        mensaje.innerHTML = `
            <div class="alert alert-danger">
                Ocurrió un error al comunicarse con el servidor.
            </div>
        `;
    }
});