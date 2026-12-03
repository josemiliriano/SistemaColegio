using Application.Autenticacion;
using Application.Autenticacion.DTOs;
using Application.Usuario;
using Application.Usuario.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace SistemaColegio.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthAppService _authAppService;
        private readonly IUserAppService _userAppService;

        public AuthController(
            IAuthAppService authAppService,
            IUserAppService userAppService)
        {
            _authAppService = authAppService;
            _userAppService = userAppService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var usuario = await _authAppService.Login(loginDto);

            if (usuario == null)
            {
                return Unauthorized(new
                {
                    mensaje = "Usuario o contraseña incorrectos."
                });
            }

            return Ok(usuario);
        }

        [Authorize]
        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword(
            [FromBody] ChangePasswordDto passwordDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var claimIdUsuario = User.FindFirst(
                ClaimTypes.NameIdentifier);

            if (claimIdUsuario == null)
            {
                return Unauthorized(new
                {
                    mensaje = "No se pudo identificar al usuario autenticado."
                });
            }

            if (!int.TryParse(
                claimIdUsuario.Value,
                out int idUsuario))
            {
                return Unauthorized(new
                {
                    mensaje = "El identificador del usuario no es válido."
                });
            }

            try
            {
                var result = await _userAppService.ChangePassword(
                    idUsuario,
                    passwordDto);

                if (!result)
                {
                    return BadRequest(new
                    {
                        mensaje = "La contraseña actual es incorrecta o el usuario no está activo."
                    });
                }

                return Ok(new
                {
                    mensaje = "La contraseña fue cambiada correctamente."
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    mensaje = ex.Message
                });
            }
        }
    }
}